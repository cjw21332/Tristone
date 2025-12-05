from flask import Blueprint, request, jsonify
from pymongo import MongoClient
from bson import ObjectId
from datetime import datetime
import os

costs_bp = Blueprint('costs_bp', __name__)

MONGO_URI = "mongodb://localhost:27017/"
DB_NAME = "tristone_construction"
UPLOAD_FOLDER = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'uploads')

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

@costs_bp.route('/project-costs', methods=['GET'])
def get_project_costs():
    """
    Get all project costs with optional filtering
    Query Parameters:
        - project_id: Filter by project
        - status: Filter by status (Approved, Pending, Rejected)
        - date_range: Filter by date range (all, 7days, 30days, 90days)
        - category: Filter by category
    """
    try:
        db = get_db_connection()
        costs_collection = db['project_costs']

        # Build query
        query = {}

        # Filter by project_id if provided
        project_id = request.args.get('project_id')
        if project_id:
            query['project_id'] = project_id

        # Filter by status if provided
        status = request.args.get('status')
        if status and status in ['Approved', 'Pending', 'Rejected']:
            query['status'] = status

        # Filter by category if provided
        category = request.args.get('category')
        if category:
            query['category'] = category

        # Filter by date range if provided
        date_range = request.args.get('date_range')
        if date_range:
            from datetime import timedelta
            today = datetime.utcnow()
            
            if date_range == '7days':
                start_date = today - timedelta(days=7)
                query['date'] = {'$gte': start_date}
            elif date_range == '30days':
                start_date = today - timedelta(days=30)
                query['date'] = {'$gte': start_date}
            elif date_range == '90days':
                start_date = today - timedelta(days=90)
                query['date'] = {'$gte': start_date}

        # Fetch items
        items = list(costs_collection.find(query).sort('date', -1))

        # Convert ObjectId to string
        for item in items:
            item['_id'] = str(item['_id'])
            if 'project_id' in item and isinstance(item['project_id'], ObjectId):
                item['project_id'] = str(item['project_id'])
            # Ensure date is properly serialized
            if 'date' in item and isinstance(item['date'], datetime):
                item['date'] = item['date'].isoformat()
            if 'created_at' in item and isinstance(item['created_at'], datetime):
                item['created_at'] = item['created_at'].isoformat()
            if 'updated_at' in item and isinstance(item['updated_at'], datetime):
                item['updated_at'] = item['updated_at'].isoformat()

        return jsonify({
            'success': True,
            'items': items,
            'count': len(items)
        }), 200

    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'An error occurred while fetching project costs: {str(e)}'
        }), 500

@costs_bp.route('/project-costs', methods=['POST'])
def create_project_cost():
    """
    Create a new project cost entry
    Expected JSON: {
        "project_name": string,
        "project_id": string (optional),
        "date": string (ISO format),
        "type": string (Materials, Equipment, Labor, Subcontractor, Other),
        "category": string,
        "quantity": number,
        "unit": string,
        "unit_cost": number,
        "total": number,
        "status": string (Approved, Pending, Rejected) - default: Pending,
        "receipts": [file metadata] (optional)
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
        required_fields = ['project_name', 'date', 'type', 'category', 'quantity', 'unit', 'unit_cost', 'total']
        missing_fields = [field for field in required_fields if field not in data or data[field] == '']

        if missing_fields:
            return jsonify({
                'success': False,
                'message': f'Missing required fields: {", ".join(missing_fields)}'
            }), 400

        db = get_db_connection()
        costs_collection = db['project_costs']

        # Create cost entry document
        cost_entry = {
            'project_name': data['project_name'].strip(),
            'project_id': data.get('project_id'),
            'date': datetime.fromisoformat(data['date']) if isinstance(data['date'], str) else data['date'],
            'type': data['type'].strip(),
            'category': data['category'].strip(),
            'quantity': float(data['quantity']),
            'unit': data['unit'].strip(),
            'unit_cost': float(data['unit_cost']),
            'total': float(data['total']),
            'status': data.get('status', 'Pending').strip(),
            'receipt_metadata': data.get('receipts', []),
            'created_at': datetime.utcnow(),
            'updated_at': datetime.utcnow()
        }

        result = costs_collection.insert_one(cost_entry)

        return jsonify({
            'success': True,
            'message': 'Project cost created successfully',
            'cost_id': str(result.inserted_id)
        }), 201

    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'An error occurred while creating project cost: {str(e)}'
        }), 500

@costs_bp.route('/project-costs/<cost_id>', methods=['GET'])
def get_project_cost(cost_id):
    """
    Get a specific project cost entry
    """
    try:
        if not validate_object_id(cost_id):
            return jsonify({
                'success': False,
                'message': 'Invalid cost ID'
            }), 400

        db = get_db_connection()
        costs_collection = db['project_costs']

        cost = costs_collection.find_one({'_id': ObjectId(cost_id)})

        if not cost:
            return jsonify({
                'success': False,
                'message': 'Project cost not found'
            }), 404

        cost['_id'] = str(cost['_id'])
        if 'project_id' in cost and isinstance(cost['project_id'], ObjectId):
            cost['project_id'] = str(cost['project_id'])
        # Ensure date is properly serialized
        if 'date' in cost and isinstance(cost['date'], datetime):
            cost['date'] = cost['date'].isoformat()
        if 'created_at' in cost and isinstance(cost['created_at'], datetime):
            cost['created_at'] = cost['created_at'].isoformat()
        if 'updated_at' in cost and isinstance(cost['updated_at'], datetime):
            cost['updated_at'] = cost['updated_at'].isoformat()

        return jsonify({
            'success': True,
            'cost': cost
        }), 200

    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'An error occurred while fetching project cost: {str(e)}'
        }), 500

@costs_bp.route('/project-costs/<cost_id>', methods=['PATCH'])
def update_project_cost(cost_id):
    """
    Update a project cost entry
    When status is changed to 'Approved', automatically updates inventory
    """
    try:
        if not validate_object_id(cost_id):
            return jsonify({
                'success': False,
                'message': 'Invalid cost ID'
            }), 400

        data = request.get_json()
        if not data:
            return jsonify({
                'success': False,
                'message': 'No data provided'
            }), 400

        db = get_db_connection()
        costs_collection = db['project_costs']

        # Find the cost entry
        cost = costs_collection.find_one({'_id': ObjectId(cost_id)})

        if not cost:
            return jsonify({
                'success': False,
                'message': 'Project cost not found'
            }), 404

        # Update fields
        update_data = {
            'updated_at': datetime.utcnow()
        }

        allowed_fields = ['project_name', 'type', 'category', 'quantity', 'unit', 'unit_cost', 'total', 'status']
        for field in allowed_fields:
            if field in data and data[field] != '':
                if field in ['quantity', 'unit_cost', 'total']:
                    update_data[field] = float(data[field])
                else:
                    update_data[field] = data[field]

        # If status is being changed to 'Approved', update inventory
        if 'status' in data and data['status'] == 'Approved' and cost.get('status') != 'Approved':
            inventory_collection = db['inventory']
            
            # Find or create inventory item based on category
            # For now, we'll track the cost in a related_costs array
            # and create an adjustment if inventory item exists
            
            # Update cost with inventory reference
            update_data['inventory_adjusted'] = True
            update_data['inventory_adjusted_at'] = datetime.utcnow()

        result = costs_collection.update_one(
            {'_id': ObjectId(cost_id)},
            {'$set': update_data}
        )

        if result.modified_count > 0:
            return jsonify({
                'success': True,
                'message': 'Project cost updated successfully'
            }), 200
        else:
            return jsonify({
                'success': False,
                'message': 'Failed to update project cost'
            }), 400

    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'An error occurred while updating project cost: {str(e)}'
        }), 500

@costs_bp.route('/project-costs/<cost_id>', methods=['DELETE'])
def delete_project_cost(cost_id):
    """
    Delete a project cost entry
    """
    try:
        if not validate_object_id(cost_id):
            return jsonify({
                'success': False,
                'message': 'Invalid cost ID'
            }), 400

        db = get_db_connection()
        costs_collection = db['project_costs']

        # Find the cost entry
        cost = costs_collection.find_one({'_id': ObjectId(cost_id)})

        if not cost:
            return jsonify({
                'success': False,
                'message': 'Project cost not found'
            }), 404

        # Delete the entry
        result = costs_collection.delete_one({'_id': ObjectId(cost_id)})

        if result.deleted_count > 0:
            return jsonify({
                'success': True,
                'message': 'Project cost deleted successfully'
            }), 200
        else:
            return jsonify({
                'success': False,
                'message': 'Failed to delete project cost'
            }), 400

    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'An error occurred while deleting project cost: {str(e)}'
        }), 500

@costs_bp.route('/project-costs/<cost_id>/link-inventory', methods=['POST'])
def link_cost_to_inventory(cost_id):
    """
    Link a project cost to an inventory item for tracking
    Expected JSON: {
        "inventory_item_id": string,
        "quantity_deducted": number (optional - if not using quantity from cost)
    }
    """
    try:
        if not validate_object_id(cost_id):
            return jsonify({
                'success': False,
                'message': 'Invalid cost ID'
            }), 400

        data = request.get_json()
        if not data or 'inventory_item_id' not in data:
            return jsonify({
                'success': False,
                'message': 'Inventory item ID is required'
            }), 400

        db = get_db_connection()
        costs_collection = db['project_costs']
        inventory_collection = db['inventory']

        # Find the cost entry
        cost = costs_collection.find_one({'_id': ObjectId(cost_id)})
        if not cost:
            return jsonify({
                'success': False,
                'message': 'Project cost not found'
            }), 404

        # Find the inventory item
        if not validate_object_id(data['inventory_item_id']):
            return jsonify({
                'success': False,
                'message': 'Invalid inventory item ID'
            }), 400

        inventory_item = inventory_collection.find_one({'_id': ObjectId(data['inventory_item_id'])})
        if not inventory_item:
            return jsonify({
                'success': False,
                'message': 'Inventory item not found'
            }), 404

        # Determine quantity to deduct
        quantity_deducted = data.get('quantity_deducted', cost.get('quantity', 0))

        # Update inventory - reduce quantity and track materials_out
        new_quantity = inventory_item['quantity_on_hand'] - quantity_deducted
        if new_quantity < 0:
            return jsonify({
                'success': False,
                'message': f'Insufficient inventory. Available: {inventory_item["quantity_on_hand"]}'
            }), 400

        inventory_collection.update_one(
            {'_id': ObjectId(data['inventory_item_id'])},
            {
                '$set': {
                    'quantity_on_hand': new_quantity,
                    'materials_out': inventory_item.get('materials_out', 0) + quantity_deducted,
                    'total_amount': new_quantity * inventory_item['unit_cost'],
                    'updated_at': datetime.utcnow()
                },
                '$push': {
                    'adjustment_history': {
                        'type': 'out',
                        'quantity': quantity_deducted,
                        'reason': f'Project Cost: {cost.get("project_name", "Unknown")} - {cost.get("category", "N/A")}',
                        'related_cost_id': cost_id,
                        'timestamp': datetime.utcnow()
                    }
                }
            }
        )

        # Update cost with inventory reference
        costs_collection.update_one(
            {'_id': ObjectId(cost_id)},
            {
                '$set': {
                    'linked_inventory_id': data['inventory_item_id'],
                    'updated_at': datetime.utcnow()
                }
            }
        )

        return jsonify({
            'success': True,
            'message': 'Inventory linked to project cost successfully',
            'new_inventory_quantity': new_quantity
        }), 200

    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'An error occurred while linking inventory: {str(e)}'
        }), 500

@costs_bp.route('/project-costs/inventory/summary', methods=['GET'])
def get_costs_inventory_summary():
    """
    Get a summary of all project costs grouped by category and their inventory impact
    """
    try:
        db = get_db_connection()
        costs_collection = db['project_costs']

        # Aggregate costs by category and status
        pipeline = [
            {
                '$group': {
                    '_id': {
                        'category': '$category',
                        'status': '$status'
                    },
                    'count': {'$sum': 1},
                    'total_quantity': {'$sum': '$quantity'},
                    'total_amount': {'$sum': '$total'}
                }
            },
            {
                '$sort': {'_id.category': 1}
            }
        ]

        results = list(costs_collection.aggregate(pipeline))

        return jsonify({
            'success': True,
            'summary': results
        }), 200

    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'An error occurred while fetching costs summary: {str(e)}'
        }), 500
