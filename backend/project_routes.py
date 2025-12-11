from flask import Blueprint, request, jsonify
from pymongo import MongoClient
from bson import ObjectId
from db import get_db
from datetime import datetime
import re
import logging

logger = logging.getLogger(__name__)

project_bp = Blueprint('project_bp', __name__)

def get_db_connection():
    """Return shared DB instance from helper"""
    return get_db()

def parse_month_from_date(date_string):
    """
    Extract month name from date string in MM/DD/YYYY format
    Returns: Month name (e.g., 'January', 'February', etc.)
    """
    month_names = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ]

    try:
        # Parse MM/DD/YYYY format
        match = re.match(r'(\d{1,2})/(\d{1,2})/(\d{4})', date_string)
        if match:
            month = int(match.group(1))
            if 1 <= month <= 12:
                return month_names[month - 1]
    except:
        pass

    return None

@project_bp.route('/projects', methods=['GET'])
def get_projects():
    """
    Retrieve all projects with optional filtering
    Query Parameters:
        - status: Filter by status (Ongoing, Completed, On Hold)
        - month: Filter by month name (January, February, etc.)
    """
    try:
        db = get_db_connection()
        projects_collection = db['projects']

        # Get query parameters
        status_filter = request.args.get('status')
        month_filter = request.args.get('month')

        # Build query
        query = {}
        if status_filter and status_filter != 'All':
            query['status'] = status_filter

        # Fetch projects
        projects = list(projects_collection.find(query))

        # Apply month filter if needed (client-side filtering for date strings)
        if month_filter and month_filter != 'All':
            filtered_projects = []
            for project in projects:
                start_month = parse_month_from_date(project.get('startDate', ''))
                end_month = parse_month_from_date(project.get('endDate', ''))
                if start_month == month_filter or end_month == month_filter:
                    filtered_projects.append(project)
            projects = filtered_projects

        # Convert ObjectId to string
        for project in projects:
            project['_id'] = str(project['_id'])

        return jsonify(projects), 200

    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'An error occurred while fetching projects: {str(e)}'
        }), 500

@project_bp.route('/projects/add', methods=['POST'])
def add_project():
    """
    Create a new project
    Expected JSON: projectName, location, client, startDate, endDate, description, category (optional)
    """
    try:
        data = request.get_json()
        logger.info(f"[PROJECT CREATE] Creating new project from IP: {request.remote_addr}")

        if not data:
            logger.warning(f"[PROJECT CREATE FAILED] No data provided from IP: {request.remote_addr}")
            return jsonify({
                'success': False,
                'message': 'No data provided'
            }), 400

        required_fields = ['projectName', 'location', 'client', 'startDate', 'endDate', 'description']
        missing_fields = [field for field in required_fields if field not in data or not data[field]]

        if missing_fields:
            logger.warning(f"[PROJECT CREATE FAILED] Missing fields: {missing_fields}")
            return jsonify({
                'success': False,
                'message': f'Missing required fields: {", ".join(missing_fields)}'
            }), 400

        db = get_db_connection()
        projects_collection = db['projects']

        # Create project document with nested progress_entries array
        project_document = {
            'projectName': data['projectName'].strip(),
            'location': data['location'].strip(),
            'client': data['client'].strip(),
            'startDate': data['startDate'],
            'endDate': data['endDate'],
            'description': data['description'].strip(),
            'category': data.get('category', 'Residential Projects'),  # Add category with default
            'status': 'Ongoing',
            'progress_entries': [],  # Initialize empty progress entries array
            'createdAt': datetime.utcnow(),
            'updatedAt': datetime.utcnow()
        }

        result = projects_collection.insert_one(project_document)
        logger.info(f"[PROJECT CREATE SUCCESS] New project created with ID: {result.inserted_id}, Name: {data['projectName']}")

        return jsonify({
            'success': True,
            'message': 'Project created successfully',
            'projectId': str(result.inserted_id)
        }), 201

    except Exception as e:
        logger.error(f"[PROJECT CREATE ERROR] {str(e)}", exc_info=True)
        return jsonify({
            'success': False,
            'message': f'An error occurred while creating the project: {str(e)}'
        }), 400

@project_bp.route('/projects/<project_id>', methods=['PUT'])
def update_project(project_id):
    """
    Update an existing project
    Expected JSON: projectName, location, client, startDate, endDate, description, status (optional)
    """
    try:
        data = request.get_json()

        if not data:
            return jsonify({
                'success': False,
                'message': 'No data provided'
            }), 400

        if not ObjectId.is_valid(project_id):
            return jsonify({
                'success': False,
                'message': 'Invalid project ID'
            }), 400

        db = get_db_connection()
        projects_collection = db['projects']

        existing_project = projects_collection.find_one({'_id': ObjectId(project_id)})
        if not existing_project:
            return jsonify({
                'success': False,
                'message': 'Project not found'
            }), 404

        # Prepare update document
        update_data = {'updatedAt': datetime.utcnow()}

        if 'projectName' in data and data['projectName']:
            update_data['projectName'] = data['projectName'].strip()
        if 'location' in data and data['location']:
            update_data['location'] = data['location'].strip()
        if 'client' in data and data['client']:
            update_data['client'] = data['client'].strip()
        if 'startDate' in data:
            update_data['startDate'] = data['startDate']
        if 'endDate' in data:
            update_data['endDate'] = data['endDate']
        if 'description' in data:
            update_data['description'] = data['description'].strip()
        if 'status' in data:
            update_data['status'] = data['status']
        if 'category' in data:
            update_data['category'] = data['category']

        result = projects_collection.update_one(
            {'_id': ObjectId(project_id)},
            {'$set': update_data}
        )

        if result.modified_count > 0 or result.matched_count > 0:
            return jsonify({
                'success': True,
                'message': 'Project updated successfully'
            }), 200
        else:
            return jsonify({
                'success': False,
                'message': 'Failed to update project'
            }), 400

    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'An error occurred while updating the project: {str(e)}'
        }), 500

@project_bp.route('/projects/<project_id>', methods=['DELETE'])
def delete_project(project_id):
    """
    Delete a project from the database
    """
    try:
        if not ObjectId.is_valid(project_id):
            return jsonify({
                'success': False,
                'message': 'Invalid project ID'
            }), 400

        db = get_db_connection()
        projects_collection = db['projects']

        existing_project = projects_collection.find_one({'_id': ObjectId(project_id)})
        if not existing_project:
            return jsonify({
                'success': False,
                'message': 'Project not found'
            }), 404

        result = projects_collection.delete_one({'_id': ObjectId(project_id)})

        if result.deleted_count > 0:
            return jsonify({
                'success': True,
                'message': 'Project deleted successfully'
            }), 200
        else:
            return jsonify({
                'success': False,
                'message': 'Failed to delete project'
            }), 400

    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'An error occurred while deleting the project: {str(e)}'
        }), 500

@project_bp.route('/projects/<project_id>/status', methods=['PATCH'])
def update_project_status(project_id):
    """
    Update only the status of a project
    Expected JSON: { "status": "Ongoing" | "Completed" | "On Hold" }
    """
    try:
        data = request.get_json()

        if not data or 'status' not in data:
            return jsonify({
                'success': False,
                'message': 'Status field is required'
            }), 400

        if not ObjectId.is_valid(project_id):
            return jsonify({
                'success': False,
                'message': 'Invalid project ID'
            }), 400

        allowed_statuses = ['Ongoing', 'Completed', 'On Hold']
        if data['status'] not in allowed_statuses:
            return jsonify({
                'success': False,
                'message': f'Invalid status. Allowed values: {", ".join(allowed_statuses)}'
            }), 400

        db = get_db_connection()
        projects_collection = db['projects']

        result = projects_collection.update_one(
            {'_id': ObjectId(project_id)},
            {
                '$set': {
                    'status': data['status'],
                    'updatedAt': datetime.utcnow()
                }
            }
        )

        if result.matched_count == 0:
            return jsonify({
                'success': False,
                'message': 'Project not found'
            }), 404

        return jsonify({
            'success': True,
            'message': 'Project status updated successfully'
        }), 200

    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'An error occurred while updating status: {str(e)}'
        }), 500

@project_bp.route('/projects/<project_id>/progress', methods=['GET'])
def get_project_progress(project_id):
    """
    Retrieve a project with its nested progress entries
    Returns: Complete project document including progress_entries array
    """
    try:
        if not ObjectId.is_valid(project_id):
            return jsonify({
                'success': False,
                'message': 'Invalid project ID'
            }), 400

        db = get_db_connection()
        projects_collection = db['projects']

        project = projects_collection.find_one({'_id': ObjectId(project_id)})

        if not project:
            return jsonify({
                'success': False,
                'message': 'Project not found'
            }), 404

        # Convert ObjectId to string
        project['_id'] = str(project['_id'])

        # Convert nested progress entry ObjectIds to strings
        if 'progress_entries' in project:
            for entry in project['progress_entries']:
                if '_id' in entry:
                    entry['_id'] = str(entry['_id'])

        return jsonify({
            'success': True,
            'project': project
        }), 200

    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'An error occurred while fetching project progress: {str(e)}'
        }), 500

@project_bp.route('/projects/<project_id>/progress', methods=['POST'])
def create_progress_entry(project_id):
    """
    Add a new progress entry to a project's nested progress_entries array
    Expected JSON: { "title": string, "date": string, "description": string, "photos": [string] }
    """
    try:
        data = request.get_json()

        if not data:
            return jsonify({
                'success': False,
                'message': 'No data provided'
            }), 400

        if not ObjectId.is_valid(project_id):
            return jsonify({
                'success': False,
                'message': 'Invalid project ID'
            }), 400

        # Validate required fields
        if 'title' not in data or not data['title']:
            return jsonify({
                'success': False,
                'message': 'Title is required'
            }), 400

        if 'date' not in data or not data['date']:
            return jsonify({
                'success': False,
                'message': 'Date is required'
            }), 400

        db = get_db_connection()
        projects_collection = db['projects']

        # Check if project exists
        project = projects_collection.find_one({'_id': ObjectId(project_id)})
        if not project:
            return jsonify({
                'success': False,
                'message': 'Project not found'
            }), 404

        # Create new progress entry
        progress_entry = {
            '_id': ObjectId(),
            'title': data['title'].strip(),
            'date': data['date'],
            'description': data.get('description', '').strip(),
            'photos': data.get('photos', []),
            'createdAt': datetime.utcnow(),
            'updatedAt': datetime.utcnow()
        }

        # Add to project's progress_entries array
        result = projects_collection.update_one(
            {'_id': ObjectId(project_id)},
            {
                '$push': {'progress_entries': progress_entry},
                '$set': {'updatedAt': datetime.utcnow()}
            }
        )

        if result.modified_count > 0:
            return jsonify({
                'success': True,
                'message': 'Progress entry added successfully',
                'entryId': str(progress_entry['_id'])
            }), 201
        else:
            return jsonify({
                'success': False,
                'message': 'Failed to add progress entry'
            }), 400

    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'An error occurred while adding progress entry: {str(e)}'
        }), 500

@project_bp.route('/projects/<project_id>/progress/<entry_id>', methods=['PUT'])
def update_progress_entry(project_id, entry_id):
    """
    Update a specific progress entry within a project
    Expected JSON: { "title": string, "date": string, "description": string, "photos": [string] }
    """
    try:
        data = request.get_json()

        if not data:
            return jsonify({
                'success': False,
                'message': 'No data provided'
            }), 400

        if not ObjectId.is_valid(project_id) or not ObjectId.is_valid(entry_id):
            return jsonify({
                'success': False,
                'message': 'Invalid project ID or entry ID'
            }), 400

        db = get_db_connection()
        projects_collection = db['projects']

        # Prepare update for nested document
        update_fields = {'progress_entries.$.updatedAt': datetime.utcnow()}

        if 'title' in data and data['title']:
            update_fields['progress_entries.$.title'] = data['title'].strip()
        if 'date' in data:
            update_fields['progress_entries.$.date'] = data['date']
        if 'description' in data:
            update_fields['progress_entries.$.description'] = data['description'].strip()
        if 'photos' in data:
            update_fields['progress_entries.$.photos'] = data['photos']

        result = projects_collection.update_one(
            {
                '_id': ObjectId(project_id),
                'progress_entries._id': ObjectId(entry_id)
            },
            {'$set': update_fields}
        )

        if result.matched_count == 0:
            return jsonify({
                'success': False,
                'message': 'Project or progress entry not found'
            }), 404

        return jsonify({
            'success': True,
            'message': 'Progress entry updated successfully'
        }), 200

    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'An error occurred while updating progress entry: {str(e)}'
        }), 500

@project_bp.route('/projects/<project_id>/progress/<entry_id>', methods=['DELETE'])
def delete_progress_entry(project_id, entry_id):
    """
    Delete a specific progress entry from a project
    """
    try:
        if not ObjectId.is_valid(project_id) or not ObjectId.is_valid(entry_id):
            return jsonify({
                'success': False,
                'message': 'Invalid project ID or entry ID'
            }), 400

        db = get_db_connection()
        projects_collection = db['projects']

        result = projects_collection.update_one(
            {'_id': ObjectId(project_id)},
            {
                '$pull': {'progress_entries': {'_id': ObjectId(entry_id)}},
                '$set': {'updatedAt': datetime.utcnow()}
            }
        )

        if result.matched_count == 0:
            return jsonify({
                'success': False,
                'message': 'Project not found'
            }), 404

        if result.modified_count == 0:
            return jsonify({
                'success': False,
                'message': 'Progress entry not found or already deleted'
            }), 404

        return jsonify({
            'success': True,
            'message': 'Progress entry deleted successfully'
        }), 200

    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'An error occurred while deleting progress entry: {str(e)}'
        }), 500
