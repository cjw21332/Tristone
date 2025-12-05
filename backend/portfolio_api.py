from flask import Flask, request, jsonify
from flask_cors import CORS
from pymongo import MongoClient
from bson import ObjectId
from datetime import datetime
import os
from functools import wraps

app = Flask(__name__)
CORS(app)

MONGO_URI = os.environ.get('MONGO_URI', 'mongodb://localhost:27017/')
DB_NAME = os.environ.get('DB_NAME', 'tristone_construction')
ADMIN_TOKEN = os.environ.get('ADMIN_TOKEN', 'tristone-admin-secret-2025')

client = MongoClient(MONGO_URI)
db = client[DB_NAME]
projects_collection = db['projects']

def require_auth(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        auth_header = request.headers.get('Authorization')
        if not auth_header:
            return jsonify({'error': 'Missing Authorization header'}), 401

        parts = auth_header.split(' ')
        if len(parts) != 2 or parts[0] != 'Bearer':
            return jsonify({'error': 'Invalid Authorization format'}), 401

        token = parts[1]
        if token != ADMIN_TOKEN:
            return jsonify({'error': 'Invalid token'}), 401

        return f(*args, **kwargs)
    return decorated_function

def validate_date(date_str):
    try:
        datetime.strptime(date_str, '%m/%d/%Y')
        return True
    except ValueError:
        return False

def validate_project_data(data, partial=False):
    errors = []

    required_fields = ['project_name', 'location', 'client', 'start_date', 'end_date', 'description']

    if not partial:
        for field in required_fields:
            if field not in data or not data[field]:
                errors.append(f'{field} is required')

    if 'start_date' in data and data['start_date']:
        if not validate_date(data['start_date']):
            errors.append('start_date must be in MM/DD/YYYY format')

    if 'end_date' in data and data['end_date']:
        if not validate_date(data['end_date']):
            errors.append('end_date must be in MM/DD/YYYY format')

    return errors

@app.route('/api/projects', methods=['POST'])
@require_auth
def create_project():
    data = request.get_json()
    if not data:
        return jsonify({'error': 'No data provided'}), 400

    errors = validate_project_data(data)
    if errors:
        return jsonify({'error': 'Validation failed', 'details': errors}), 400

    project = {
        'project_name': data['project_name'],
        'location': data['location'],
        'client': data['client'],
        'start_date': data['start_date'],
        'end_date': data['end_date'],
        'description': data['description'],
        'created_at': datetime.utcnow(),
        'updated_at': datetime.utcnow()
    }

    result = projects_collection.insert_one(project)
    project['_id'] = str(result.inserted_id)

    return jsonify({
        'success': True,
        'id': str(result.inserted_id),
        'project': project
    }), 201

@app.route('/api/projects', methods=['GET'])
@require_auth
def list_projects():
    projects = list(projects_collection.find())
    for project in projects:
        project['_id'] = str(project['_id'])
        if 'created_at' in project:
            project['created_at'] = project['created_at'].isoformat()
        if 'updated_at' in project:
            project['updated_at'] = project['updated_at'].isoformat()

    return jsonify({
        'success': True,
        'count': len(projects),
        'projects': projects
    }), 200

@app.route('/api/projects/<project_id>', methods=['GET'])
@require_auth
def get_project(project_id):
    try:
        project = projects_collection.find_one({'_id': ObjectId(project_id)})
    except:
        return jsonify({'error': 'Invalid project ID'}), 400

    if not project:
        return jsonify({'error': 'Project not found'}), 404

    project['_id'] = str(project['_id'])
    if 'created_at' in project:
        project['created_at'] = project['created_at'].isoformat()
    if 'updated_at' in project:
        project['updated_at'] = project['updated_at'].isoformat()

    return jsonify({
        'success': True,
        'project': project
    }), 200

@app.route('/api/projects/<project_id>', methods=['PUT'])
@require_auth
def update_project(project_id):
    try:
        obj_id = ObjectId(project_id)
    except:
        return jsonify({'error': 'Invalid project ID'}), 400

    existing = projects_collection.find_one({'_id': obj_id})
    if not existing:
        return jsonify({'error': 'Project not found'}), 404

    data = request.get_json()
    if not data:
        return jsonify({'error': 'No data provided'}), 400

    errors = validate_project_data(data, partial=True)
    if errors:
        return jsonify({'error': 'Validation failed', 'details': errors}), 400

    update_fields = {}
    allowed_fields = ['project_name', 'location', 'client', 'start_date', 'end_date', 'description']

    for field in allowed_fields:
        if field in data:
            update_fields[field] = data[field]

    update_fields['updated_at'] = datetime.utcnow()

    projects_collection.update_one(
        {'_id': obj_id},
        {'$set': update_fields}
    )

    updated_project = projects_collection.find_one({'_id': obj_id})
    updated_project['_id'] = str(updated_project['_id'])
    if 'created_at' in updated_project:
        updated_project['created_at'] = updated_project['created_at'].isoformat()
    if 'updated_at' in updated_project:
        updated_project['updated_at'] = updated_project['updated_at'].isoformat()

    return jsonify({
        'success': True,
        'project': updated_project
    }), 200

@app.route('/api/projects/<project_id>', methods=['DELETE'])
@require_auth
def delete_project(project_id):
    try:
        obj_id = ObjectId(project_id)
    except:
        return jsonify({'error': 'Invalid project ID'}), 400

    result = projects_collection.delete_one({'_id': obj_id})

    if result.deleted_count == 0:
        return jsonify({'error': 'Project not found'}), 404

    return jsonify({
        'success': True,
        'message': 'Project deleted successfully'
    }), 200

@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok'}), 200

if __name__ == '__main__':
    app.run(debug=True, port=5001)

# curl -H "Authorization: Bearer tristone-admin-secret-2025" -X POST -H "Content-Type: application/json" --data '{"project_name":"Building 1","location":"Manila","client":"ABC Corp","start_date":"01/15/2025","end_date":"12/31/2025","description":"New building project"}' http://localhost:5001/api/projects
# curl -H "Authorization: Bearer tristone-admin-secret-2025" http://localhost:5001/api/projects
# curl -H "Authorization: Bearer tristone-admin-secret-2025" http://localhost:5001/api/projects/<ID>
# curl -H "Authorization: Bearer tristone-admin-secret-2025" -X PUT -H "Content-Type: application/json" --data '{"location":"Quezon City"}' http://localhost:5001/api/projects/<ID>
# curl -H "Authorization: Bearer tristone-admin-secret-2025" -X DELETE http://localhost:5001/api/projects/<ID>
