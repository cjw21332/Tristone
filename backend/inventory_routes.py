from flask import Blueprint, request, jsonify
from pymongo import MongoClient
from bson import ObjectId
from datetime import datetime

inventory_bp = Blueprint('inventory_bp', __name__)

MONGO_URI = "mongodb://localhost:27017/"
DB_NAME = "tristone_construction"

CATEGORY_PREFIXES = {
    'Steel': 'ST',
    'Electrical': 'EL',
    'Concrete': 'CN',
    'Lumber': 'LB',
    'Paint & Coatings': 'PT',
    'Plumbing': 'PL',
    'HVAC': 'HV',
    'Hardware': 'HW',
    'Tools': 'TL',
    'Safety Equipment': 'SF',
    'Other': 'OT'
}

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

@inventory_bp.route('/inventory', methods=['GET'])
def get_inventory_items():
    """
    Get all inventory items with optional filtering
    Query Parameters:
        - category: Filter by category
        - project_id: Filter by project
        - low_stock: Filter low stock items (true/false)
    """
    try:
        db = get_db_connection()
        inventory_collection = db['inventory']

        # Build query
        query = {}

        # Filter by category if provided
        category = request.args.get('category')
        if category:
            query['category'] = category

        # Filter by project_id if provided
        project_id = request.args.get('project_id')
        if project_id:
            query['project_id'] = project_id

        # Filter low stock items if requested
        low_stock = request.args.get('low_stock')
        if low_stock == 'true':
            query['$expr'] = {'$lte': ['$quantity_on_hand', '$reorder_level']}

        # Fetch items
        items = list(inventory_collection.find(query).sort('created_at', -1))

        # Convert ObjectId to string
        for item in items:
            item['_id'] = str(item['_id'])
            if 'project_id' in item and isinstance(item['project_id'], ObjectId):
                item['project_id'] = str(item['project_id'])

        return jsonify({
            'success': True,
            'items': items,
            'count': len(items)
        }), 200

    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'An error occurred while fetching inventory items: {str(e)}'
        }), 500

@inventory_bp.route('/inventory', methods=['POST'])
def create_inventory_item():
    """
    Create a new inventory item
    Expected JSON: {
        "item_code": string (unique),
        "item_description": string,
        "category": string,
        "unit": string (PC, M, KG, L, etc.),
        "unit_cost": number,
        "quantity_on_hand": number,
        "reorder_level": number,
        "project_id": string (optional),
        "project_name": string,
        "supplier": string (optional),
        "remarks": string (optional)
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
        required_fields = ['item_code', 'item_description', 'category', 'unit', 'unit_cost', 'quantity_on_hand', 'reorder_level', 'project_name']
        missing_fields = [field for field in required_fields if field not in data or data[field] == '']

        if missing_fields:
            return jsonify({
                'success': False,
                'message': f'Missing required fields: {", ".join(missing_fields)}'
            }), 400

        db = get_db_connection()
        inventory_collection = db['inventory']

        # Check if item_code already exists
        existing_item = inventory_collection.find_one({'item_code': data['item_code'].strip()})
        if existing_item:
            return jsonify({
                'success': False,
                'message': f'Item code "{data["item_code"]}" already exists'
            }), 400

        # Create inventory item document
        inventory_item = {
            'item_code': data['item_code'].strip(),
            'item_description': data['item_description'].strip(),
            'category': data['category'].strip(),
            'unit': data['unit'].strip(),
            'unit_cost': float(data['unit_cost']),
            'quantity_on_hand': float(data['quantity_on_hand']),
            'beginning_quantity': float(data['quantity_on_hand']),
            'reorder_level': float(data['reorder_level']),
            'project_id': data.get('project_id'),
            'project_name': data['project_name'].strip(),
            'supplier': data.get('supplier', '').strip(),
            'remarks': data.get('remarks', '').strip(),
            'materials_in': 0,
            'materials_out': 0,
            'total_amount': float(data['quantity_on_hand']) * float(data['unit_cost']),
            'adjustment_history': [],
            'created_at': datetime.utcnow(),
            'updated_at': datetime.utcnow()
        }

        result = inventory_collection.insert_one(inventory_item)

        return jsonify({
            'success': True,
            'message': 'Inventory item created successfully',
            'item_id': str(result.inserted_id)
        }), 201

    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'An error occurred while creating inventory item: {str(e)}'
        }), 500

@inventory_bp.route('/inventory/<item_id>', methods=['GET'])
def get_inventory_item(item_id):
    """
    Get a specific inventory item
    """
    try:
        if not validate_object_id(item_id):
            return jsonify({
                'success': False,
                'message': 'Invalid item ID'
            }), 400

        db = get_db_connection()
        inventory_collection = db['inventory']

        item = inventory_collection.find_one({'_id': ObjectId(item_id)})

        if not item:
            return jsonify({
                'success': False,
                'message': 'Inventory item not found'
            }), 404

        item['_id'] = str(item['_id'])
        if 'project_id' in item and isinstance(item['project_id'], ObjectId):
            item['project_id'] = str(item['project_id'])

        return jsonify({
            'success': True,
            'item': item
        }), 200

    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'An error occurred while fetching inventory item: {str(e)}'
        }), 500

@inventory_bp.route('/inventory/<item_id>', methods=['PATCH'])
def update_inventory_item(item_id):
    """
    Update an inventory item
    """
    try:
        if not validate_object_id(item_id):
            return jsonify({
                'success': False,
                'message': 'Invalid item ID'
            }), 400

        data = request.get_json()
        if not data:
            return jsonify({
                'success': False,
                'message': 'No data provided'
            }), 400

        db = get_db_connection()
        inventory_collection = db['inventory']

        # Find the item
        item = inventory_collection.find_one({'_id': ObjectId(item_id)})

        if not item:
            return jsonify({
                'success': False,
                'message': 'Inventory item not found'
            }), 404

        # Update fields
        update_data = {
            'updated_at': datetime.utcnow()
        }

        allowed_fields = ['item_description', 'category', 'unit', 'unit_cost', 'quantity_on_hand', 
                         'reorder_level', 'project_name', 'supplier', 'remarks']
        
        for field in allowed_fields:
            if field in data and data[field] != '':
                if field in ['unit_cost', 'quantity_on_hand', 'reorder_level']:
                    update_data[field] = float(data[field])
                else:
                    update_data[field] = data[field]

        # Recalculate total amount if quantity or unit cost changed
        if 'quantity_on_hand' in update_data or 'unit_cost' in update_data:
            qty = update_data.get('quantity_on_hand', item['quantity_on_hand'])
            cost = update_data.get('unit_cost', item['unit_cost'])
            update_data['total_amount'] = qty * cost

        result = inventory_collection.update_one(
            {'_id': ObjectId(item_id)},
            {'$set': update_data}
        )

        if result.modified_count > 0:
            return jsonify({
                'success': True,
                'message': 'Inventory item updated successfully'
            }), 200
        else:
            return jsonify({
                'success': False,
                'message': 'Failed to update inventory item'
            }), 400

    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'An error occurred while updating inventory item: {str(e)}'
        }), 500

@inventory_bp.route('/inventory/<item_id>/adjust-quantity', methods=['PATCH'])
def adjust_inventory_quantity(item_id):
    """
    Adjust inventory quantity (materials in/out)
    Expected JSON: {
        "type": "in" or "out",
        "quantity": number,
        "reason": string (optional),
        "related_cost_id": string (optional) - link to project cost entry
    }
    """
    try:
        if not validate_object_id(item_id):
            return jsonify({
                'success': False,
                'message': 'Invalid item ID'
            }), 400

        data = request.get_json()
        if not data:
            return jsonify({
                'success': False,
                'message': 'No data provided'
            }), 400

        if 'type' not in data or 'quantity' not in data:
            return jsonify({
                'success': False,
                'message': 'Type and quantity are required'
            }), 400

        if data['type'] not in ['in', 'out']:
            return jsonify({
                'success': False,
                'message': 'Type must be "in" or "out"'
            }), 400

        db = get_db_connection()
        inventory_collection = db['inventory']

        # Find the item
        item = inventory_collection.find_one({'_id': ObjectId(item_id)})

        if not item:
            return jsonify({
                'success': False,
                'message': 'Inventory item not found'
            }), 404

        quantity_change = float(data['quantity'])

        # Calculate new quantity
        if data['type'] == 'in':
            new_quantity = item['quantity_on_hand'] + quantity_change
            materials_in_change = quantity_change
            materials_out_change = 0
        else:  # out
            new_quantity = item['quantity_on_hand'] - quantity_change
            materials_in_change = 0
            materials_out_change = quantity_change

            if new_quantity < 0:
                return jsonify({
                    'success': False,
                    'message': f'Insufficient stock. Available: {item["quantity_on_hand"]}'
                }), 400

        # Update inventory
        update_data = {
            'quantity_on_hand': new_quantity,
            'materials_in': item.get('materials_in', 0) + materials_in_change,
            'materials_out': item.get('materials_out', 0) + materials_out_change,
            'total_amount': new_quantity * item['unit_cost'],
            'updated_at': datetime.utcnow()
        }

        # Add adjustment record if reason provided
        if 'reason' in data:
            adjustment_record = {
                'type': data['type'],
                'quantity': quantity_change,
                'reason': data['reason'],
                'related_cost_id': data.get('related_cost_id'),
                'timestamp': datetime.utcnow()
            }
            
            result = inventory_collection.update_one(
                {'_id': ObjectId(item_id)},
                {
                    '$set': update_data,
                    '$push': {'adjustment_history': adjustment_record}
                }
            )
        else:
            result = inventory_collection.update_one(
                {'_id': ObjectId(item_id)},
                {'$set': update_data}
            )

        if result.modified_count > 0:
            return jsonify({
                'success': True,
                'message': f'Inventory adjusted successfully',
                'new_quantity': new_quantity
            }), 200
        else:
            return jsonify({
                'success': False,
                'message': 'Failed to adjust inventory'
            }), 400

    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'An error occurred while adjusting inventory: {str(e)}'
        }), 500

@inventory_bp.route('/inventory/<item_id>', methods=['DELETE'])
def delete_inventory_item(item_id):
    """
    Delete an inventory item
    """
    try:
        if not validate_object_id(item_id):
            return jsonify({
                'success': False,
                'message': 'Invalid item ID'
            }), 400

        db = get_db_connection()
        inventory_collection = db['inventory']

        # Find the item
        item = inventory_collection.find_one({'_id': ObjectId(item_id)})

        if not item:
            return jsonify({
                'success': False,
                'message': 'Inventory item not found'
            }), 404

        # Delete the item
        result = inventory_collection.delete_one({'_id': ObjectId(item_id)})

        if result.deleted_count > 0:
            return jsonify({
                'success': True,
                'message': 'Inventory item deleted successfully'
            }), 200
        else:
            return jsonify({
                'success': False,
                'message': 'Failed to delete inventory item'
            }), 400

    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'An error occurred while deleting inventory item: {str(e)}'
        }), 500

@inventory_bp.route('/inventory/stats/summary', methods=['GET'])
def get_inventory_summary():
    """
    Get inventory summary statistics
    """
    try:
        db = get_db_connection()
        inventory_collection = db['inventory']

        items = list(inventory_collection.find())

        total_items = len(items)
        total_value = sum(item.get('total_amount', 0) for item in items)
        low_stock_count = sum(1 for item in items if item.get('quantity_on_hand', 0) <= item.get('reorder_level', 0))
        out_of_stock_count = sum(1 for item in items if item.get('quantity_on_hand', 0) == 0)

        return jsonify({
            'success': True,
            'total_items': total_items,
            'total_value': total_value,
            'low_stock': low_stock_count,
            'out_of_stock': out_of_stock_count
        }), 200

    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'An error occurred while fetching inventory summary: {str(e)}'
        }), 500

@inventory_bp.route('/inventory/project/<project_id>', methods=['GET'])
def get_inventory_by_project(project_id):
    """
    Get all inventory items for a specific project
    """
    try:
        db = get_db_connection()
        inventory_collection = db['inventory']

        items = list(inventory_collection.find({'project_id': project_id}))

        # Convert ObjectId to string
        for item in items:
            item['_id'] = str(item['_id'])

        return jsonify({
            'success': True,
            'items': items,
            'count': len(items)
        }), 200

    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'An error occurred while fetching project inventory: {str(e)}'
        }), 500

@inventory_bp.route('/inventory/next-code/<category>', methods=['GET'])
def get_next_item_code(category):
    """
    Generate the next auto-incrementing item code based on category
    Returns: { "success": true, "next_code": "ST00001" }
    """
    try:
        # Validate category
        if category not in CATEGORY_PREFIXES:
            return jsonify({
                'success': False,
                'message': f'Invalid category: {category}'
            }), 400

        prefix = CATEGORY_PREFIXES[category]
        
        db = get_db_connection()
        inventory_collection = db['inventory']

        # Find all items with this category and extract the numeric part
        existing_items = list(inventory_collection.find({'category': category}))
        
        # Extract the numeric suffix from item codes
        max_number = 0
        for item in existing_items:
            item_code = item.get('item_code', '')
            # Extract numeric part (assumes format like ST00001, ST00002, etc.)
            if item_code.startswith(prefix):
                try:
                    numeric_part = int(item_code[len(prefix):])
                    max_number = max(max_number, numeric_part)
                except ValueError:
                    pass

        # Generate next code
        next_number = max_number + 1
        next_code = f"{prefix}{next_number:05d}"

        return jsonify({
            'success': True,
            'next_code': next_code,
            'category': category,
            'prefix': prefix
        }), 200

    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'An error occurred while generating item code: {str(e)}'
        }), 500

@inventory_bp.route('/inventory/<item_id>/adjustment-history', methods=['GET'])
def get_adjustment_history(item_id):
    """
    Get the complete adjustment history for an inventory item
    """
    try:
        if not validate_object_id(item_id):
            return jsonify({
                'success': False,
                'message': 'Invalid item ID'
            }), 400

        db = get_db_connection()
        inventory_collection = db['inventory']

        item = inventory_collection.find_one({'_id': ObjectId(item_id)})

        if not item:
            return jsonify({
                'success': False,
                'message': 'Inventory item not found'
            }), 404

        adjustment_history = item.get('adjustment_history', [])
        
        # Sort by timestamp descending (newest first)
        sorted_history = sorted(
            adjustment_history,
            key=lambda x: x.get('timestamp', datetime.utcnow()),
            reverse=True
        )

        return jsonify({
            'success': True,
            'item_id': str(item['_id']),
            'item_code': item.get('item_code'),
            'item_description': item.get('item_description'),
            'beginning_quantity': item.get('beginning_quantity', 0),
            'materials_in': item.get('materials_in', 0),
            'materials_out': item.get('materials_out', 0),
            'quantity_on_hand': item.get('quantity_on_hand', 0),
            'adjustment_history': sorted_history,
            'total_adjustments': len(adjustment_history)
        }), 200

    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'An error occurred while fetching adjustment history: {str(e)}'
        }), 500
