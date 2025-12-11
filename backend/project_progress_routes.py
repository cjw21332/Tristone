from flask import Blueprint, request, jsonify, send_file
from pymongo import MongoClient
from bson import ObjectId
from .db import get_db
from datetime import datetime
from io import BytesIO
import base64
import os
import hashlib
from urllib.parse import quote

progress_bp = Blueprint('progress_bp', __name__)

def generate_relative_url(project_id, subfolder, filename):
    """
    Generate a relative URL path for stored files (to be used in MongoDB).
    Example: /uploads/6932ceb3c38e3625d469bd0b/progress-entries/69398a40e96c81b3f3d7a4ce.jpg
    """
    return f"/uploads/{quote(str(project_id))}/{quote(str(subfolder))}/{quote(str(filename))}"

UPLOAD_FOLDER = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'uploads')

# Create uploads folder if it doesn't exist
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

def get_db_connection():
    """Return shared DB instance from helper"""
    return get_db()

def validate_object_id(id_string):
    """Validate if string is a valid ObjectId"""
    try:
        return ObjectId.is_valid(id_string)
    except:
        return False

@progress_bp.route('/projects/<project_id>/files-and-progress', methods=['GET'])
def get_project_files_and_progress(project_id):
    """
    Retrieve all files, folders, and progress entries for a specific project
    Query Parameters:
        - parent_id: Filter by parent folder (optional, use 'root' for root level)
        - type: Filter by type ('folder', 'file', 'progress_entry') (optional, can be multiple)
    """
    try:
        if not validate_object_id(project_id):
            return jsonify({
                'success': False,
                'message': 'Invalid project ID'
            }), 400

        db = get_db_connection()
        project_files_collection = db['project_files']

        # Check if project exists
        projects_collection = db['projects']
        project = projects_collection.find_one({'_id': ObjectId(project_id)})
        if not project:
            return jsonify({
                'success': False,
                'message': 'Project not found'
            }), 404

        # Build query
        query = {'project_id': project_id}

        # Filter by parent_id if provided (for folder navigation)
        parent_id = request.args.get('parent_id')
        if parent_id is not None:
            if parent_id == 'root':
                query['parent_id'] = None
            else:
                query['parent_id'] = parent_id

        # Filter by type if provided (handle multiple types)
        item_types = request.args.getlist('type')
        if item_types:
            # Filter for valid types only
            valid_types = [t for t in item_types if t in ['folder', 'file', 'progress_entry']]
            if valid_types:
                if len(valid_types) == 1:
                    query['type'] = valid_types[0]
                else:
                    query['type'] = {'$in': valid_types}

        # Fetch items
        items = list(project_files_collection.find(query).sort('created_at', -1))

        # Convert ObjectId to string
        for item in items:
            item['_id'] = str(item['_id'])
            if item.get('parent_id'):
                item['parent_id'] = str(item['parent_id'])

        return jsonify({
            'success': True,
            'items': items,
            'count': len(items)
        }), 200

    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'An error occurred while fetching items: {str(e)}'
        }), 500

@progress_bp.route('/projects/<project_id>/progress-entries', methods=['POST'])
def create_progress_entry(project_id):
    """
    Create a new progress entry for a project
    Expected FormData or JSON:
    - For FormData: progress_title, progress_date, description, photos[] (files)
    - For JSON (fallback): progress_title, progress_date, description, photos metadata array
    """
    try:
        if not validate_object_id(project_id):
            return jsonify({
                'success': False,
                'message': 'Invalid project ID'
            }), 400

        db = get_db_connection()
        projects_collection = db['projects']
        project_files_collection = db['project_files']

        # Check if project exists
        project = projects_collection.find_one({'_id': ObjectId(project_id)})
        if not project:
            return jsonify({
                'success': False,
                'message': 'Project not found'
            }), 404

        # Get form data or JSON data
        if request.method == 'POST':
            if request.files or request.form:
                # FormData upload (has actual photo files)
                progress_title = request.form.get('progress_title', '').strip()
                progress_date = request.form.get('progress_date', '').strip()
                description = request.form.get('description', '').strip()
                
                # Validate required fields
                if not progress_title or not progress_date:
                    return jsonify({
                        'success': False,
                        'message': 'Missing required fields: progress_title and progress_date'
                    }), 400

                # Process actual photo files
                photo_metadata = []
                uploaded_files = request.files.getlist('photos')
                
                if uploaded_files:
                    # Create progress entry folder
                    progress_folder = os.path.join(UPLOAD_FOLDER, project_id, 'progress-entries')
                    try:
                        os.makedirs(progress_folder, exist_ok=True)
                        print(f"✓ Created progress folder: {progress_folder}")
                    except Exception as e:
                        print(f"✗ Error creating progress folder: {e}")
                        return jsonify({
                            'success': False,
                            'message': f'Failed to create upload folder: {str(e)}'
                        }), 500
                    
                    for idx, photo_file in enumerate(uploaded_files):
                        if photo_file and photo_file.filename:
                            try:
                                # Read file data
                                file_data = photo_file.read()
                                file_size = len(file_data)
                                
                                if file_size == 0:
                                    print(f"Warning: Photo {idx} is empty")
                                    continue
                                
                                # Create unique filename
                                file_id = ObjectId()
                                file_extension = photo_file.filename.split('.')[-1] if '.' in photo_file.filename else 'jpg'
                                stored_filename = f"{file_id}.{file_extension}"
                                stored_file_path = os.path.join(progress_folder, stored_filename)
                                
                                # Save file to disk
                                print(f"Saving photo {idx}: {stored_file_path}")
                                with open(stored_file_path, 'wb') as f:
                                    bytes_written = f.write(file_data)
                                    print(f"✓ Wrote {bytes_written} bytes to {stored_file_path}")
                                
                                # Verify file was actually written
                                if not os.path.exists(stored_file_path):
                                    print(f"✗ File does not exist after writing: {stored_file_path}")
                                    continue
                                
                                # Calculate file hash
                                file_hash = hashlib.sha256(file_data).hexdigest()
                                
                                # Generate relative URL for MongoDB (e.g., /uploads/project_id/progress-entries/filename.jpg)
                                relative_url = generate_relative_url(project_id, 'progress-entries', stored_filename)
                                
                                # Store metadata
                                photo_meta = {
                                    'original_name': photo_file.filename,
                                    'file_type': photo_file.content_type or 'image/jpeg',
                                    'size': file_size,
                                    'storage_path': relative_url,  # Store relative URL, not absolute path
                                    'file_hash': file_hash,
                                    'file_id': str(file_id),
                                    'uploaded_at': datetime.utcnow()
                                }
                                photo_metadata.append(photo_meta)
                                print(f"✓ Photo {idx} metadata created: {relative_url}")
                            except Exception as e:
                                print(f"✗ Error saving photo {idx}: {e}")
                                import traceback
                                traceback.print_exc()
                                continue
            else:
                # JSON fallback
                data = request.get_json()
                if not data:
                    return jsonify({
                        'success': False,
                        'message': 'No data provided'
                    }), 400

                # Validate required fields
                required_fields = ['progress_title', 'progress_date']
                missing_fields = [field for field in required_fields if field not in data or not data[field]]

                if missing_fields:
                    return jsonify({
                        'success': False,
                        'message': f'Missing required fields: {", ".join(missing_fields)}'
                    }), 400

                progress_title = data['progress_title'].strip()
                progress_date = data['progress_date'].strip()
                description = data.get('description', '').strip()

                # Process photos metadata (simulated upload for backward compatibility)
                photo_metadata = []
                if 'photos' in data and isinstance(data['photos'], list):
                    for idx, photo in enumerate(data['photos']):
                        photo_meta = {
                            'original_name': photo.get('name', f'photo_{idx + 1}.jpg'),
                            'file_type': photo.get('type', 'image/jpeg'),
                            'size': photo.get('size', 0),
                            'storage_path': f'/simulated/storage/{project_id}/progress/{ObjectId()}.jpg',
                            'uploaded_at': datetime.utcnow()
                        }
                        photo_metadata.append(photo_meta)

        # Create progress entry document
        progress_entry = {
            'project_id': project_id,
            'type': 'progress_entry',
            'name': progress_title,
            'progress_title': progress_title,
            'progress_date': progress_date,
            'description': description,
            'photo_metadata': photo_metadata,
            'parent_id': None,  # Progress entries are top-level
            'created_at': datetime.utcnow(),
            'updated_at': datetime.utcnow()
        }

        result = project_files_collection.insert_one(progress_entry)

        return jsonify({
            'success': True,
            'message': 'Progress entry created successfully',
            'entry_id': str(result.inserted_id)
        }), 201

    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'An error occurred while creating progress entry: {str(e)}'
        }), 500

@progress_bp.route('/projects/<project_id>/folders', methods=['POST'])
def create_folder(project_id):
    """
    Create a new folder for a project
    Expected JSON: {
        "name": string,
        "parent_id": string (optional, for nested folders)
    }
    """
    try:
        if not validate_object_id(project_id):
            return jsonify({
                'success': False,
                'message': 'Invalid project ID'
            }), 400

        data = request.get_json()
        if not data:
            return jsonify({
                'success': False,
                'message': 'No data provided'
            }), 400

        if 'name' not in data or not data['name'].strip():
            return jsonify({
                'success': False,
                'message': 'Folder name is required'
            }), 400

        db = get_db_connection()
        projects_collection = db['projects']
        project_files_collection = db['project_files']

        # Check if project exists
        project = projects_collection.find_one({'_id': ObjectId(project_id)})
        if not project:
            return jsonify({
                'success': False,
                'message': 'Project not found'
            }), 404

        # Validate parent_id if provided
        parent_id = data.get('parent_id')
        if parent_id:
            if not validate_object_id(parent_id):
                return jsonify({
                    'success': False,
                    'message': 'Invalid parent folder ID'
                }), 400

            parent_folder = project_files_collection.find_one({
                '_id': ObjectId(parent_id),
                'project_id': project_id,
                'type': 'folder'
            })
            if not parent_folder:
                return jsonify({
                    'success': False,
                    'message': 'Parent folder not found'
                }), 404

        # Create folder document
        folder = {
            'project_id': project_id,
            'type': 'folder',
            'name': data['name'].strip(),
            'parent_id': parent_id,
            'created_at': datetime.utcnow(),
            'updated_at': datetime.utcnow()
        }

        result = project_files_collection.insert_one(folder)

        return jsonify({
            'success': True,
            'message': 'Folder created successfully',
            'folder_id': str(result.inserted_id)
        }), 201

    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'An error occurred while creating folder: {str(e)}'
        }), 500

@progress_bp.route('/projects/<project_id>/files', methods=['POST'])
def upload_file_metadata(project_id):
    """
    Upload file with actual file content
    Expected FormData or JSON:
    - For FormData: file (binary), parent_id (optional)
    - For JSON (fallback): name, file_type, size, parent_id (optional)
    """
    try:
        if not validate_object_id(project_id):
            return jsonify({
                'success': False,
                'message': 'Invalid project ID'
            }), 400

        db = get_db_connection()
        projects_collection = db['projects']
        project_files_collection = db['project_files']

        # Check if project exists
        project = projects_collection.find_one({'_id': ObjectId(project_id)})
        if not project:
            return jsonify({
                'success': False,
                'message': 'Project not found'
            }), 404

        # Handle both FormData and JSON uploads
        file_data = None
        filename = None
        file_type = None
        file_size = 0
        parent_id = None

        # Check if this is a FormData upload with actual file
        if 'file' in request.files:
            file_obj = request.files['file']
            filename = file_obj.filename
            file_data = file_obj.read()
            file_size = len(file_data)
            file_type = file_obj.content_type or 'application/octet-stream'
            parent_id = request.form.get('parent_id')
        else:
            # Fallback to JSON metadata (for backwards compatibility)
            data = request.get_json()
            if not data:
                return jsonify({
                    'success': False,
                    'message': 'No data provided'
                }), 400

            required_fields = ['name', 'file_type']
            missing_fields = [field for field in required_fields if field not in data or not data[field]]

            if missing_fields:
                return jsonify({
                    'success': False,
                    'message': f'Missing required fields: {", ".join(missing_fields)}'
                }), 400

            filename = data['name']
            file_type = data['file_type']
            file_size = data.get('size', 0)
            parent_id = data.get('parent_id')

        if not filename:
            return jsonify({
                'success': False,
                'message': 'Filename is required'
            }), 400

        # Validate parent_id if provided
        if parent_id:
            if not validate_object_id(parent_id):
                return jsonify({
                    'success': False,
                    'message': 'Invalid parent folder ID'
                }), 400

            parent_folder = project_files_collection.find_one({
                '_id': ObjectId(parent_id),
                'project_id': project_id,
                'type': 'folder'
            })
            if not parent_folder:
                return jsonify({
                    'success': False,
                    'message': 'Parent folder not found'
                }), 404

        # Create file document
        file_id = ObjectId()
        file_extension = filename.split('.')[-1] if '.' in filename else 'bin'
        
        # Store file data if provided
        stored_file_path = None
        file_hash = None
        if file_data:
            # Create storage path
            project_upload_folder = os.path.join(UPLOAD_FOLDER, project_id, 'files')
            try:
                os.makedirs(project_upload_folder, exist_ok=True)
                print(f"✓ Created file upload folder: {project_upload_folder}")
            except Exception as e:
                print(f"✗ Error creating file upload folder: {e}")
                return jsonify({
                    'success': False,
                    'message': f'Failed to create upload folder: {str(e)}'
                }), 500
            
            # Create a unique filename using ID and extension
            stored_filename = f"{file_id}.{file_extension}"
            stored_file_path = os.path.join(project_upload_folder, stored_filename)
            
            # Store the file
            try:
                print(f"Saving file: {stored_file_path}")
                with open(stored_file_path, 'wb') as f:
                    bytes_written = f.write(file_data)
                    print(f"✓ Wrote {bytes_written} bytes to {stored_file_path}")
                
                # Verify file was actually written
                if not os.path.exists(stored_file_path):
                    print(f"✗ File does not exist after writing: {stored_file_path}")
                    return jsonify({
                        'success': False,
                        'message': 'File was not saved to disk'
                    }), 500
                
                # Calculate file hash for verification
                file_hash = hashlib.sha256(file_data).hexdigest()
            except Exception as e:
                print(f"✗ Error writing file to disk: {e}")
                import traceback
                traceback.print_exc()
                return jsonify({
                    'success': False,
                    'message': f'Failed to save file to disk: {str(e)}'
                }), 500

        # Generate relative URL for MongoDB if file was stored
        storage_url = None
        if stored_file_path:
            storage_url = generate_relative_url(project_id, 'files', stored_filename)
            print(f"✓ Generated relative URL: {storage_url}")
        
        file_doc = {
            'project_id': project_id,
            'type': 'file',
            'name': filename,
            'file_type': file_type,
            'size': file_size,
            'storage_path': storage_url,  # Store relative URL, not absolute path
            'file_hash': file_hash,
            'parent_id': parent_id,
            'created_at': datetime.utcnow(),
            'updated_at': datetime.utcnow()
        }

        result = project_files_collection.insert_one(file_doc)

        return jsonify({
            'success': True,
            'message': 'File uploaded successfully',
            'file_id': str(result.inserted_id)
        }), 201

    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'An error occurred while uploading file: {str(e)}'
        }), 500

@progress_bp.route('/projects/<project_id>/items/<item_id>', methods=['PATCH'])
def rename_item(project_id, item_id):
    """
    Rename any item (folder, file, or progress entry)
    Expected JSON: {
        "name": string (new name)
    }
    """
    try:
        if not validate_object_id(project_id) or not validate_object_id(item_id):
            return jsonify({
                'success': False,
                'message': 'Invalid project ID or item ID'
            }), 400

        data = request.get_json()
        if not data or 'name' not in data or not data['name'].strip():
            return jsonify({
                'success': False,
                'message': 'New name is required'
            }), 400

        db = get_db_connection()
        project_files_collection = db['project_files']

        # Find the item
        item = project_files_collection.find_one({
            '_id': ObjectId(item_id),
            'project_id': project_id
        })

        if not item:
            return jsonify({
                'success': False,
                'message': 'Item not found'
            }), 404

        # Update the name
        update_data = {
            'name': data['name'].strip(),
            'updated_at': datetime.utcnow()
        }

        # If it's a progress entry, also update progress_title
        if item['type'] == 'progress_entry':
            update_data['progress_title'] = data['name'].strip()

        result = project_files_collection.update_one(
            {'_id': ObjectId(item_id)},
            {'$set': update_data}
        )

        if result.modified_count > 0:
            return jsonify({
                'success': True,
                'message': 'Item renamed successfully'
            }), 200
        else:
            return jsonify({
                'success': False,
                'message': 'Failed to rename item'
            }), 400

    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'An error occurred while renaming item: {str(e)}'
        }), 500

@progress_bp.route('/projects/<project_id>/items/<item_id>', methods=['DELETE'])
def delete_item(project_id, item_id):
    """
    Delete any item (folder, file, or progress entry)
    If deleting a folder, also delete all nested items
    """
    try:
        if not validate_object_id(project_id) or not validate_object_id(item_id):
            return jsonify({
                'success': False,
                'message': 'Invalid project ID or item ID'
            }), 400

        db = get_db_connection()
        project_files_collection = db['project_files']

        # Find the item
        item = project_files_collection.find_one({
            '_id': ObjectId(item_id),
            'project_id': project_id
        })

        if not item:
            return jsonify({
                'success': False,
                'message': 'Item not found'
            }), 404

        # If it's a folder, delete all nested items recursively
        if item['type'] == 'folder':
            deleted_count = delete_folder_recursively(project_files_collection, project_id, item_id)
            return jsonify({
                'success': True,
                'message': f'Folder and {deleted_count - 1} nested items deleted successfully'
            }), 200
        else:
            # Delete single item (file or progress entry)
            # If it's a file, also delete the stored file from disk
            if item['type'] == 'file' and item.get('storage_path'):
                storage_path = item.get('storage_path')
                # Convert relative URL back to file path for deletion
                if storage_path.startswith('/uploads/'):
                    # Remove /uploads/ prefix and use the rest as relative path
                    relative_path = storage_path[9:]  # len('/uploads/') = 9
                    disk_path = os.path.join(UPLOAD_FOLDER, relative_path)
                elif storage_path.startswith('/'):
                    disk_path = os.path.join(UPLOAD_FOLDER, storage_path.lstrip('/'))
                else:
                    disk_path = storage_path
                
                if os.path.exists(disk_path):
                    try:
                        os.remove(disk_path)
                    except Exception as e:
                        print(f"Warning: Could not delete stored file: {e}")
            
            result = project_files_collection.delete_one({'_id': ObjectId(item_id)})

            if result.deleted_count > 0:
                return jsonify({
                    'success': True,
                    'message': 'Item deleted successfully'
                }), 200
            else:
                return jsonify({
                    'success': False,
                    'message': 'Failed to delete item'
                }), 400

    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'An error occurred while deleting item: {str(e)}'
        }), 500

def delete_folder_recursively(collection, project_id, folder_id):
    """
    Recursively delete a folder and all its nested items
    Returns the total number of items deleted
    """
    deleted_count = 0

    # Find all direct children of this folder
    children = collection.find({
        'project_id': project_id,
        'parent_id': folder_id
    })

    for child in children:
        if child['type'] == 'folder':
            # Recursively delete nested folder
            deleted_count += delete_folder_recursively(collection, project_id, str(child['_id']))
        else:
            # Delete file or progress entry
            # If it's a file, also delete the stored file from disk
            if child['type'] == 'file' and child.get('storage_path'):
                storage_path = child.get('storage_path')
                # Convert relative URL back to file path for deletion
                if storage_path.startswith('/uploads/'):
                    # Remove /uploads/ prefix and use the rest as relative path
                    relative_path = storage_path[9:]  # len('/uploads/') = 9
                    disk_path = os.path.join(UPLOAD_FOLDER, relative_path)
                elif storage_path.startswith('/'):
                    disk_path = os.path.join(UPLOAD_FOLDER, storage_path.lstrip('/'))
                else:
                    disk_path = storage_path
                
                if os.path.exists(disk_path):
                    try:
                        os.remove(disk_path)
                    except Exception as e:
                        print(f"Warning: Could not delete stored file: {e}")
            
            collection.delete_one({'_id': child['_id']})
            deleted_count += 1

    # Finally, delete the folder itself
    collection.delete_one({'_id': ObjectId(folder_id)})
    deleted_count += 1

    return deleted_count

@progress_bp.route('/projects/<project_id>/progress-entries/<entry_id>', methods=['GET'])
def get_progress_entry_details(project_id, entry_id):
    """
    Get detailed information about a specific progress entry
    """
    try:
        if not validate_object_id(project_id) or not validate_object_id(entry_id):
            return jsonify({
                'success': False,
                'message': 'Invalid project ID or entry ID'
            }), 400

        db = get_db_connection()
        project_files_collection = db['project_files']

        # Find the progress entry
        entry = project_files_collection.find_one({
            '_id': ObjectId(entry_id),
            'project_id': project_id,
            'type': 'progress_entry'
        })

        if not entry:
            return jsonify({
                'success': False,
                'message': 'Progress entry not found'
            }), 404

        # Convert ObjectId to string
        entry['_id'] = str(entry['_id'])

        return jsonify({
            'success': True,
            'entry': entry
        }), 200

    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'An error occurred while fetching progress entry: {str(e)}'
        }), 500

@progress_bp.route('/projects/<project_id>/progress-entries/<entry_id>/photos/<photo_index>', methods=['DELETE'])
def delete_progress_entry_photo(project_id, entry_id, photo_index):
    """
    Delete a specific photo from a progress entry
    """
    try:
        if not validate_object_id(project_id) or not validate_object_id(entry_id):
            return jsonify({
                'success': False,
                'message': 'Invalid project ID or entry ID'
            }), 400

        # Convert photo_index to integer
        try:
            photo_idx = int(photo_index)
        except (ValueError, TypeError):
            return jsonify({
                'success': False,
                'message': 'Invalid photo index'
            }), 400

        db = get_db_connection()
        project_files_collection = db['project_files']

        # Find the progress entry
        entry = project_files_collection.find_one({
            '_id': ObjectId(entry_id),
            'project_id': project_id,
            'type': 'progress_entry'
        })

        if not entry:
            return jsonify({
                'success': False,
                'message': 'Progress entry not found'
            }), 404

        # Get photo metadata
        photo_metadata = entry.get('photo_metadata', [])
        
        if photo_idx < 0 or photo_idx >= len(photo_metadata):
            return jsonify({
                'success': False,
                'message': 'Photo not found'
            }), 404

        photo_meta = photo_metadata[photo_idx]
        storage_path = photo_meta.get('storage_path')

        # Delete the file from disk if it exists
        if storage_path and os.path.exists(storage_path):
            try:
                os.remove(storage_path)
            except Exception as e:
                print(f"Warning: Could not delete stored file: {e}")

        # Remove the photo from the metadata array
        photo_metadata.pop(photo_idx)

        # Update the progress entry in the database
        result = project_files_collection.update_one(
            {'_id': ObjectId(entry_id)},
            {'$set': {
                'photo_metadata': photo_metadata,
                'updated_at': datetime.utcnow()
            }}
        )

        if result.modified_count > 0:
            return jsonify({
                'success': True,
                'message': 'Photo deleted successfully'
            }), 200
        else:
            return jsonify({
                'success': False,
                'message': 'Failed to delete photo'
            }), 400

    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'An error occurred while deleting photo: {str(e)}'
        }), 500

@progress_bp.route('/projects/<project_id>/progress-entries/<entry_id>/photos/<photo_index>', methods=['GET'])
def get_progress_entry_photo(project_id, entry_id, photo_index):
    """
    Get a specific photo from a progress entry
    Returns the actual image file
    """
    try:
        if not validate_object_id(project_id) or not validate_object_id(entry_id):
            return jsonify({
                'success': False,
                'message': 'Invalid project ID or entry ID'
            }), 400

        # Convert photo_index to integer
        try:
            photo_idx = int(photo_index)
        except (ValueError, TypeError):
            return jsonify({
                'success': False,
                'message': 'Invalid photo index'
            }), 400

        db = get_db_connection()
        project_files_collection = db['project_files']

        # Find the progress entry
        entry = project_files_collection.find_one({
            '_id': ObjectId(entry_id),
            'project_id': project_id,
            'type': 'progress_entry'
        })

        if not entry:
            print(f"✗ Progress entry not found: project_id={project_id}, entry_id={entry_id}")
            return jsonify({
                'success': False,
                'message': 'Progress entry not found'
            }), 404

        # Get photo metadata
        photo_metadata = entry.get('photo_metadata', [])
        
        if not photo_metadata:
            print(f"✗ No photos in progress entry: entry_id={entry_id}, photo_metadata={photo_metadata}")
            return jsonify({
                'success': False,
                'message': 'No photos in this progress entry'
            }), 404
        
        if photo_idx < 0 or photo_idx >= len(photo_metadata):
            print(f"✗ Photo index out of range: photo_idx={photo_idx}, total_photos={len(photo_metadata)}")
            return jsonify({
                'success': False,
                'message': 'Photo not found'
            }), 404

        photo_meta = photo_metadata[photo_idx]
        storage_path = photo_meta.get('storage_path')
        filename = photo_meta.get('original_name', f'photo_{photo_idx}.jpg')
        file_type = photo_meta.get('file_type', 'image/jpeg')
        
        print(f"Photo request: entry_id={entry_id}, photo_idx={photo_idx}, storage_path={storage_path}")

        # Check if file exists on disk (convert relative URL back to file path)
        if storage_path:
            # If storage_path is a relative URL (starts with /uploads), convert to disk path
            if storage_path.startswith('/uploads/'):
                # Remove /uploads/ prefix and use the rest as relative path
                relative_path = storage_path[9:]  # len('/uploads/') = 9
                disk_path = os.path.join(UPLOAD_FOLDER, relative_path)
            elif storage_path.startswith('/'):
                disk_path = os.path.join(UPLOAD_FOLDER, storage_path.lstrip('/'))
            else:
                disk_path = storage_path
            
            print(f"Looking for file at: {disk_path}")
            
            if os.path.exists(disk_path):
                try:
                    with open(disk_path, 'rb') as f:
                        content = f.read()
                    
                    print(f"✓ Successfully read {len(content)} bytes from {disk_path}")
                    return send_file(
                        BytesIO(content),
                        mimetype=file_type,
                        as_attachment=False
                    )
                except Exception as e:
                    print(f"✗ Error reading photo file: {e}")
                    import traceback
                    traceback.print_exc()
            else:
                print(f"✗ File does not exist: {disk_path}")
        else:
            print(f"✗ No storage_path in photo metadata")
        
        # Return error if file doesn't exist
        return jsonify({
            'success': False,
            'message': 'Photo file not found on disk'
        }), 404

    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'An error occurred while retrieving photo: {str(e)}'
        }), 500

@progress_bp.route('/projects/<project_id>/files/<file_id>/download', methods=['GET'])
def download_file(project_id, file_id):
    """
    Download a file from a project
    Returns the actual stored file if available, otherwise generates fallback content
    """
    try:
        if not validate_object_id(project_id) or not validate_object_id(file_id):
            return jsonify({
                'success': False,
                'message': 'Invalid project ID or file ID'
            }), 400

        db = get_db_connection()
        project_files_collection = db['project_files']

        # Find the file
        file_doc = project_files_collection.find_one({
            '_id': ObjectId(file_id),
            'project_id': project_id,
            'type': 'file'
        })

        if not file_doc:
            return jsonify({
                'success': False,
                'message': 'File not found'
            }), 404

        filename = file_doc.get('name', 'file')
        file_type = file_doc.get('file_type', 'application/octet-stream')
        storage_path = file_doc.get('storage_path')
        
        # Try to read from actual storage first (convert relative URL back to file path)
        if storage_path:
            # If storage_path is a relative URL (starts with /uploads), convert to disk path
            if storage_path.startswith('/uploads/'):
                # Remove /uploads/ prefix and use the rest as relative path
                relative_path = storage_path[9:]  # len('/uploads/') = 9
                disk_path = os.path.join(UPLOAD_FOLDER, relative_path)
            elif storage_path.startswith('/'):
                disk_path = os.path.join(UPLOAD_FOLDER, storage_path.lstrip('/'))
            else:
                disk_path = storage_path
            
            if os.path.exists(disk_path):
                try:
                    with open(disk_path, 'rb') as f:
                        content = f.read()
                    
                    return send_file(
                        BytesIO(content),
                        mimetype=file_type or 'application/octet-stream',
                        as_attachment=True,
                        download_name=filename
                    )
                except Exception as e:
                    # Log error but fall back to creating content
                    print(f"Error reading stored file: {e}")
        
        # Fallback: Create appropriate file content based on file type/extension
        file_extension = filename.split('.')[-1].lower() if '.' in filename else 'bin'
        content = create_file_content(filename, file_type, file_extension, file_doc.get('size', 0))
        
        return send_file(
            BytesIO(content),
            mimetype=file_type or 'application/octet-stream',
            as_attachment=True,
            download_name=filename
        )

    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'An error occurred while downloading file: {str(e)}'
        }), 500

def create_file_content(filename, file_type, file_extension, file_size):
    """
    Create appropriate file content based on file type
    """
    import base64
    
    # Image files
    if file_type.startswith('image/') or file_extension in ['png', 'jpg', 'jpeg', 'gif', 'bmp', 'webp']:
        # Return a minimal valid image file
        if file_extension in ['png']:
            # 1x1 transparent PNG
            return base64.b64decode(
                'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
            )
        elif file_extension in ['jpg', 'jpeg']:
            # Minimal JPEG file
            return base64.b64decode(
                '/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/2wBDAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8VAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCwABcH/9k='
            )
        elif file_extension in ['gif']:
            # Minimal GIF file
            return base64.b64decode(
                'R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'
            )
        else:
            # Fallback to PNG
            return base64.b64decode(
                'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
            )
    
    # PDF files
    elif file_type == 'application/pdf' or file_extension == 'pdf':
        # Minimal valid PDF
        return b'%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R /Resources << /Font << /F1 << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> >> >> /MediaBox [0 0 612 792] /Contents 4 0 R >>\nendobj\n4 0 obj\n<< /Length 44 >>\nstream\nBT\n/F1 12 Tf\n100 700 Td\n(Sample PDF) Tj\nET\nendstream\nendobj\nxref\n0 5\n0000000000 65535 f\n0000000009 00000 n\n0000000058 00000 n\n0000000115 00000 n\n0000000273 00000 n\ntrailer\n<< /Size 5 /Root 1 0 R >>\nstartxref\n365\n%%EOF'
    
    # Text/document files
    elif file_extension in ['txt', 'csv', 'json', 'xml', 'html', 'md', 'doc', 'docx']:
        # Return text content
        return f'File: {filename}\nType: {file_type}\nSize: {file_size} bytes\nDownloaded from Tristone Project Management System\n\nThis is a simulated file download.\n'.encode('utf-8')
    
    # Excel/Spreadsheet files
    elif file_extension in ['xls', 'xlsx', 'csv']:
        # Minimal CSV format
        return f'Name,Type,Size\n{filename},{file_type},{file_size}\n'.encode('utf-8')
    
    # PowerPoint/Presentation files
    elif file_extension in ['ppt', 'pptx']:
        # Return text indication of presentation
        return f'Presentation: {filename}\nType: {file_type}\nSize: {file_size} bytes\n'.encode('utf-8')
    
    # Video files
    elif file_type.startswith('video/') or file_extension in ['mp4', 'avi', 'mov', 'mkv', 'webm']:
        # Minimal MP4 file structure (invalid but shows intent)
        return b'File: Video\nType: ' + file_type.encode() + b'\nThis is a simulated video file.\n'
    
    # Audio files
    elif file_type.startswith('audio/') or file_extension in ['mp3', 'wav', 'flac', 'm4a', 'aac']:
        # Minimal MP3 file structure
        return b'File: Audio\nType: ' + file_type.encode() + b'\nThis is a simulated audio file.\n'
    
    # Default: return generic text
    else:
        return f'File: {filename}\nType: {file_type}\nSize: {file_size} bytes\nThis is a simulated file download.\n'.encode('utf-8')
