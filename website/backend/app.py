from flask import Flask, request, jsonify
from flask_cors import CORS
from pymongo import MongoClient
from datetime import datetime
from bson.objectid import ObjectId
from functools import wraps
import os
import re

# Initialize Flask app
app = Flask(__name__)

# Enable CORS for the frontend
# Allowed browser origins, comma-separated (set to the live site's URL in production)
ALLOWED_ORIGINS = [o.strip() for o in os.getenv(
    'ALLOWED_ORIGINS', 'http://localhost:5174,http://127.0.0.1:5174,http://localhost:5173'
).split(',') if o.strip()]
CORS(app, resources={
    r"/api/*": {
        "origins": ALLOWED_ORIGINS,
        "methods": ["GET", "POST", "DELETE", "OPTIONS"],
        "allow_headers": ["Content-Type", "X-Admin-Token"]
    }
})

# Reading/deleting inquiries exposes customers' personal data: require a shared secret.
ADMIN_TOKEN = os.getenv('ADMIN_TOKEN', '')
EMAIL_RE = re.compile(r'^[^\s@]+@[^\s@]+\.[^\s@]{2,}$')
DATE_RE = re.compile(r'^\d{4}-\d{2}-\d{2}$')
LIMITS = {'fullName': 100, 'email': 150, 'phone': 20, 'serviceInterestedIn': 50, 'projectDetail': 2000}
SERVICES = {'Building Construction', 'Renovation', 'Architectural Design', 'Consultation'}


def require_admin(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        if not ADMIN_TOKEN or request.headers.get('X-Admin-Token') != ADMIN_TOKEN:
            return jsonify({'success': False, 'message': 'Unauthorized'}), 401
        return fn(*args, **kwargs)
    return wrapper

# MongoDB connection
MONGO_URI = os.getenv('MONGO_URI', 'mongodb://localhost:27017/')
DB_NAME = os.getenv('DB_NAME', 'tristone_construction')
COLLECTION_NAME = 'contacts'

try:
    client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=5000)
    # Test connection
    client.admin.command('ping')
    db = client[DB_NAME]
    contacts_collection = db[COLLECTION_NAME]
    print(f"✓ Connected to MongoDB: {MONGO_URI}{DB_NAME}")
except Exception as e:
    print(f"✗ MongoDB connection error: {e}")
    print("Make sure MongoDB is running: mongosh mongodb://localhost:27017/")
    db = None
    contacts_collection = None


# ============================================
# API ENDPOINTS
# ============================================

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    try:
        if db is not None:
            client.admin.command('ping')
            return jsonify({
                'status': 'healthy',
                'message': 'Backend is running',
                'database': 'connected'
            }), 200
        else:
            return jsonify({
                'status': 'degraded',
                'message': 'Backend is running but database not connected'
            }), 503
    except Exception as e:
        return jsonify({
            'status': 'unhealthy',
            'message': str(e)
        }), 503


@app.route('/api/contacts', methods=['POST'])
def create_contact():
    """Create a new contact from form submission"""
    
    if db is None:
        return jsonify({
            'success': False,
            'message': 'Database connection error'
        }), 503

    try:
        data = request.get_json(silent=True)
        if not isinstance(data, dict):
            return jsonify({'success': False, 'message': 'Invalid request body'}), 400
        data = {k: (v.strip() if isinstance(v, str) else '') for k, v in data.items()}

        # Validate required fields
        required_fields = ['fullName', 'email', 'date', 'serviceInterestedIn', 'projectDetail']
        missing_fields = [field for field in required_fields if not data.get(field)]

        if missing_fields:
            return jsonify({
                'success': False,
                'message': f'Missing required fields: {", ".join(missing_fields)}'
            }), 400

        too_long = [k for k, n in LIMITS.items() if len(data.get(k, '')) > n]
        if too_long:
            return jsonify({'success': False, 'message': f'Too long: {", ".join(too_long)}'}), 400
        if not EMAIL_RE.match(data['email']):
            return jsonify({'success': False, 'message': 'Please enter a valid email address.'}), 400
        if not DATE_RE.match(data['date']):
            return jsonify({'success': False, 'message': 'Date must be YYYY-MM-DD.'}), 400
        if data['serviceInterestedIn'] not in SERVICES:
            return jsonify({'success': False, 'message': 'Unknown service.'}), 400

        # Create contact document
        contact_data = {
            'fullName': data.get('fullName', '').strip(),
            'email': data.get('email', '').strip(),
            'date': data.get('date'),
            'serviceInterestedIn': data.get('serviceInterestedIn', '').strip(),
            'projectDetail': data.get('projectDetail', '').strip(),
            'phone': data.get('phone', '').strip(),
            'status': 'new',  # never trust a client-supplied status
            'createdAt': datetime.utcnow(),
            'updatedAt': datetime.utcnow()
        }

        # Insert into MongoDB
        result = contacts_collection.insert_one(contact_data)
        contact_id = str(result.inserted_id)

        return jsonify({
            'success': True,
            'message': 'Contact created successfully',
            'contact_id': contact_id,
            'contact': {
                '_id': contact_id,
                **contact_data,
                'createdAt': contact_data['createdAt'].isoformat(),
                'updatedAt': contact_data['updatedAt'].isoformat()
            }
        }), 201

    except Exception as e:
        print(f"Error creating contact: {e}")
        return jsonify({
            'success': False,
            'message': 'Could not save your inquiry. Please try again.'
        }), 500


@app.route('/api/contacts', methods=['GET'])
@require_admin
def get_contacts():
    """Get all contacts with optional filtering"""
    
    if db is None:
        return jsonify({
            'success': False,
            'message': 'Database connection error'
        }), 503

    try:
        # Optional filters
        search = request.args.get('search', '').strip()
        service = request.args.get('service', '').strip()
        status = request.args.get('status', '').strip()

        # Build filter
        filters = {}
        if search:
            filters['$or'] = [
                {'fullName': {'$regex': re.escape(search), '$options': 'i'}},
                {'email': {'$regex': re.escape(search), '$options': 'i'}},
                {'projectDetail': {'$regex': re.escape(search), '$options': 'i'}}
            ]
        if service:
            filters['serviceInterestedIn'] = {'$regex': re.escape(service), '$options': 'i'}
        if status:
            filters['status'] = status

        # Pagination
        page = max(int(request.args.get('page', 1)), 1)
        limit = min(max(int(request.args.get('limit', 50)), 1), 200)
        skip = (page - 1) * limit

        # Get contacts
        contacts = list(contacts_collection.find(filters).skip(skip).limit(limit))
        total = contacts_collection.count_documents(filters)

        # Convert ObjectId to string
        for contact in contacts:
            contact['_id'] = str(contact['_id'])
            if 'createdAt' in contact:
                contact['createdAt'] = contact['createdAt'].isoformat()
            if 'updatedAt' in contact:
                contact['updatedAt'] = contact['updatedAt'].isoformat()

        return jsonify({
            'success': True,
            'contacts': contacts,
            'total': total,
            'page': page,
            'limit': limit,
            'pages': (total + limit - 1) // limit
        }), 200

    except Exception as e:
        print(f"Error retrieving contacts: {e}")
        return jsonify({
            'success': False,
            'message': f'Error retrieving contacts: {str(e)}'
        }), 500


@app.route('/api/contacts/<contact_id>', methods=['GET'])
@require_admin
def get_contact(contact_id):
    """Get a specific contact by ID"""
    
    if db is None:
        return jsonify({
            'success': False,
            'message': 'Database connection error'
        }), 503

    try:
        contact = contacts_collection.find_one({'_id': ObjectId(contact_id)})

        if not contact:
            return jsonify({
                'success': False,
                'message': 'Contact not found'
            }), 404

        contact['_id'] = str(contact['_id'])
        if 'createdAt' in contact:
            contact['createdAt'] = contact['createdAt'].isoformat()
        if 'updatedAt' in contact:
            contact['updatedAt'] = contact['updatedAt'].isoformat()

        return jsonify({
            'success': True,
            'contact': contact
        }), 200

    except Exception as e:
        print(f"Error retrieving contact: {e}")
        return jsonify({
            'success': False,
            'message': f'Error retrieving contact: {str(e)}'
        }), 500


@app.route('/api/contacts/<contact_id>', methods=['DELETE'])
@require_admin
def delete_contact(contact_id):
    """Delete a contact"""
    
    if db is None:
        return jsonify({
            'success': False,
            'message': 'Database connection error'
        }), 503

    try:
        result = contacts_collection.delete_one({'_id': ObjectId(contact_id)})

        if result.deleted_count == 0:
            return jsonify({
                'success': False,
                'message': 'Contact not found'
            }), 404

        return jsonify({
            'success': True,
            'message': 'Contact deleted successfully'
        }), 200

    except Exception as e:
        print(f"Error deleting contact: {e}")
        return jsonify({
            'success': False,
            'message': f'Error deleting contact: {str(e)}'
        }), 500


@app.route('/api/contacts/stats/summary', methods=['GET'])
@require_admin
def get_stats():
    """Get contact statistics"""
    
    if db is None:
        return jsonify({
            'success': False,
            'message': 'Database connection error'
        }), 503

    try:
        total_contacts = contacts_collection.count_documents({})
        
        # Count by status
        status_counts = {}
        for status in ['new', 'pending', 'contacted', 'closed']:
            status_counts[status] = contacts_collection.count_documents({'status': status})

        # Count by service
        services = contacts_collection.distinct('serviceInterestedIn')
        service_counts = {}
        for service in services:
            service_counts[service] = contacts_collection.count_documents({'serviceInterestedIn': service})

        return jsonify({
            'success': True,
            'totalContacts': total_contacts,
            'byStatus': status_counts,
            'byService': service_counts
        }), 200

    except Exception as e:
        print(f"Error retrieving stats: {e}")
        return jsonify({
            'success': False,
            'message': f'Error retrieving stats: {str(e)}'
        }), 500


# ============================================
# ERROR HANDLERS
# ============================================

@app.errorhandler(404)
def not_found(error):
    return jsonify({
        'success': False,
        'message': 'Endpoint not found'
    }), 404


@app.errorhandler(500)
def internal_error(error):
    return jsonify({
        'success': False,
        'message': 'Internal server error'
    }), 500


# ============================================
# RUN APP
# ============================================

if __name__ == '__main__':
    port = int(os.getenv('PORT', 5000))
    # Never default to debug: with host 0.0.0.0 the Werkzeug debugger allows remote code execution
    debug = os.getenv('DEBUG', 'False').lower() == 'true'
    
    print("\n" + "="*50)
    print("🚀 Flask Contact API Server")
    print("="*50)
    print(f"Server: http://localhost:{port}")
    print(f"Health: http://localhost:{port}/api/health")
    print(f"Database: {DB_NAME}")
    print("="*50 + "\n")
    
    app.run(host=os.getenv('HOST', '127.0.0.1'), port=port, debug=debug)
