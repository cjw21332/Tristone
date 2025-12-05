from flask import Blueprint, request, jsonify, current_app
from pymongo import MongoClient
from bson import ObjectId
from datetime import datetime
from email_service import send_reply_email

contacts_bp = Blueprint('contacts_bp', __name__)

MONGO_URI = "mongodb://localhost:27017/"
DB_NAME = "tristone_construction"

def get_db_connection():
    """Create and return a MongoDB database connection"""
    client = MongoClient(MONGO_URI)
    db = client[DB_NAME]
    return db

def validate_object_id(id_string):
    """Validate if string is a valid ObjectId"""
    try:
        return ObjectId.is_valid(id_string)
    except:
        return False

@contacts_bp.route('/contacts', methods=['GET'])
def get_contacts():
    """
    Get all contacts with optional filtering
    Query Parameters:
        - service: Filter by service interested in
        - search: Search by name or email
    """
    try:
        db = get_db_connection()
        contacts_collection = db['contacts']

        # Build query
        query = {}

        # Filter by service if provided
        service = request.args.get('service')
        if service and service != 'All Services':
            query['serviceInterestedIn'] = service

        # Search by name or email if provided
        search = request.args.get('search')
        if search:
            query['$or'] = [
                {'fullName': {'$regex': search, '$options': 'i'}},
                {'email': {'$regex': search, '$options': 'i'}},
                {'phone': {'$regex': search, '$options': 'i'}}
            ]

        # Fetch contacts sorted by date (newest first)
        contacts = list(contacts_collection.find(query).sort('date', -1))

        # Convert ObjectId to string
        for contact in contacts:
            contact['_id'] = str(contact['_id'])

        return jsonify({
            'success': True,
            'contacts': contacts,
            'count': len(contacts)
        }), 200

    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'An error occurred while fetching contacts: {str(e)}'
        }), 500

@contacts_bp.route('/contacts/<contact_id>', methods=['GET'])
def get_contact(contact_id):
    """
    Get a specific contact by ID
    """
    try:
        if not validate_object_id(contact_id):
            return jsonify({
                'success': False,
                'message': 'Invalid contact ID'
            }), 400

        db = get_db_connection()
        contacts_collection = db['contacts']

        contact = contacts_collection.find_one({'_id': ObjectId(contact_id)})

        if not contact:
            return jsonify({
                'success': False,
                'message': 'Contact not found'
            }), 404

        contact['_id'] = str(contact['_id'])

        return jsonify({
            'success': True,
            'contact': contact
        }), 200

    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'An error occurred while fetching contact: {str(e)}'
        }), 500

@contacts_bp.route('/contacts', methods=['POST'])
def create_contact():
    """
    Create a new contact from the contact form
    Expected JSON: {
        "fullName": string,
        "email": string,
        "date": string (ISO format),
        "serviceInterestedIn": string,
        "projectDetail": string,
        "phone": string (optional)
    }
    """
    try:
        data = request.get_json()
        if not data:
            return jsonify({
                'success': False,
                'message': 'No data provided'
            }), 400

        # Validate required fields
        required_fields = ['fullName', 'email', 'date', 'serviceInterestedIn', 'projectDetail']
        missing_fields = [field for field in required_fields if field not in data or data[field] == '']

        if missing_fields:
            return jsonify({
                'success': False,
                'message': f'Missing required fields: {", ".join(missing_fields)}'
            }), 400

        db = get_db_connection()
        contacts_collection = db['contacts']

        # Create contact document
        contact_document = {
            'fullName': data['fullName'].strip(),
            'email': data['email'].strip(),
            'date': data['date'],
            'serviceInterestedIn': data['serviceInterestedIn'].strip(),
            'projectDetail': data['projectDetail'].strip(),
            'phone': data.get('phone', '').strip(),
            'status': data.get('status', 'new'),
            'createdAt': datetime.utcnow(),
            'updatedAt': datetime.utcnow()
        }

        result = contacts_collection.insert_one(contact_document)

        return jsonify({
            'success': True,
            'message': 'Contact created successfully',
            'contact_id': str(result.inserted_id)
        }), 201

    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'An error occurred while creating contact: {str(e)}'
        }), 500

@contacts_bp.route('/contacts/<contact_id>', methods=['PATCH'])
def update_contact(contact_id):
    """
    Update a contact
    """
    try:
        if not validate_object_id(contact_id):
            return jsonify({
                'success': False,
                'message': 'Invalid contact ID'
            }), 400

        data = request.get_json()
        if not data:
            return jsonify({
                'success': False,
                'message': 'No data provided'
            }), 400

        db = get_db_connection()
        contacts_collection = db['contacts']

        # Find the contact
        contact = contacts_collection.find_one({'_id': ObjectId(contact_id)})

        if not contact:
            return jsonify({
                'success': False,
                'message': 'Contact not found'
            }), 404

        # Update fields
        update_data = {
            'updatedAt': datetime.utcnow()
        }

        allowed_fields = ['fullName', 'email', 'phone', 'serviceInterestedIn', 'projectDetail', 'status']
        
        for field in allowed_fields:
            if field in data and data[field] != '':
                update_data[field] = data[field]

        result = contacts_collection.update_one(
            {'_id': ObjectId(contact_id)},
            {'$set': update_data}
        )

        if result.modified_count > 0:
            return jsonify({
                'success': True,
                'message': 'Contact updated successfully'
            }), 200
        else:
            return jsonify({
                'success': False,
                'message': 'Failed to update contact'
            }), 400

    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'An error occurred while updating contact: {str(e)}'
        }), 500

@contacts_bp.route('/contacts/<contact_id>', methods=['DELETE'])
def delete_contact(contact_id):
    """
    Delete a contact
    """
    try:
        if not validate_object_id(contact_id):
            return jsonify({
                'success': False,
                'message': 'Invalid contact ID'
            }), 400

        db = get_db_connection()
        contacts_collection = db['contacts']

        # Find the contact
        contact = contacts_collection.find_one({'_id': ObjectId(contact_id)})

        if not contact:
            return jsonify({
                'success': False,
                'message': 'Contact not found'
            }), 404

        # Delete the contact
        result = contacts_collection.delete_one({'_id': ObjectId(contact_id)})

        if result.deleted_count > 0:
            return jsonify({
                'success': True,
                'message': 'Contact deleted successfully'
            }), 200
        else:
            return jsonify({
                'success': False,
                'message': 'Failed to delete contact'
            }), 400

    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'An error occurred while deleting contact: {str(e)}'
        }), 500

@contacts_bp.route('/contacts/stats/summary', methods=['GET'])
def get_contacts_summary():
    """
    Get contacts summary statistics
    """
    try:
        db = get_db_connection()
        contacts_collection = db['contacts']

        total_contacts = contacts_collection.count_documents({})
        
        # Get unique services
        unique_services = contacts_collection.distinct('serviceInterestedIn')
        
        # Count contacts from this month
        from datetime import datetime, timedelta
        now = datetime.utcnow()
        first_day_of_month = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        
        contacts_this_month = contacts_collection.count_documents({
            'date': {'$gte': first_day_of_month}
        })

        return jsonify({
            'success': True,
            'total_contacts': total_contacts,
            'contacts_this_month': contacts_this_month,
            'unique_services': len(unique_services),
            'services': unique_services
        }), 200

    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'An error occurred while fetching contacts summary: {str(e)}'
        }), 500


@contacts_bp.route('/contacts/<contact_id>/send-reply', methods=['POST'])
def send_contact_reply(contact_id):
    """
    Send a professional reply email to a contact
    
    Request Body:
        - message: The reply message content
    
    Returns:
        Success/failure response
    """
    try:
        # Validate contact ID
        if not validate_object_id(contact_id):
            return jsonify({
                'success': False,
                'message': 'Invalid contact ID'
            }), 400
        
        # Get request data
        data = request.json
        if not data or 'message' not in data:
            return jsonify({
                'success': False,
                'message': 'Message is required'
            }), 400
        
        message = data.get('message', '').strip()
        if not message:
            return jsonify({
                'success': False,
                'message': 'Message cannot be empty'
            }), 400
        
        # Get contact from database
        db = get_db_connection()
        contacts_collection = db['contacts']
        
        contact = contacts_collection.find_one({'_id': ObjectId(contact_id)})
        if not contact:
            return jsonify({
                'success': False,
                'message': 'Contact not found'
            }), 404
        
        # Send the reply email
        mail = current_app.extensions.get('mail')
        if not mail:
            return jsonify({
                'success': False,
                'message': 'Email service not configured'
            }), 500
        
        # Check if email password is configured
        if not current_app.config.get('MAIL_PASSWORD'):
            return jsonify({
                'success': False,
                'message': 'Email service is not properly configured. Please set EMAIL_PASSWORD in .env file with your Gmail App Password. Visit: https://myaccount.google.com/apppasswords'
            }), 500
        
        result = send_reply_email(
            mail=mail,
            recipient_email=contact['email'],
            recipient_name=contact['fullName'],
            message_body=message,
            service_type=contact.get('serviceInterestedIn', 'General Inquiry')
        )
        
        if not result['success']:
            print(f"[SEND REPLY ERROR] Failed to send email: {result['message']}")
        
        if result['success']:
            # Log the sent email (optional: add to a sent_emails collection)
            try:
                sent_emails_collection = db['sent_emails']
                sent_emails_collection.insert_one({
                    'contact_id': ObjectId(contact_id),
                    'contact_email': contact['email'],
                    'contact_name': contact['fullName'],
                    'message': message,
                    'service_type': contact.get('serviceInterestedIn', 'General Inquiry'),
                    'sent_at': datetime.utcnow(),
                    'status': 'sent'
                })
            except Exception as log_err:
                print(f"Warning: Could not log sent email: {str(log_err)}")
        
        return jsonify(result), 200 if result['success'] else 500
    
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'An error occurred while sending reply: {str(e)}'
        }), 500
