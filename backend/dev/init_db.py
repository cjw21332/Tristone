#!/usr/bin/env python
"""Initialize and verify MongoDB collections for the CCMS application"""

from pymongo import MongoClient
from pymongo.errors import DuplicateKeyError
import bcrypt
from datetime import datetime

MONGO_URI = "mongodb://localhost:27017/"
DB_NAME = "tristone_construction"

def init_database():
    """Initialize MongoDB with required collections and indexes"""
    try:
        print("=" * 60)
        print("Initializing MongoDB for Tristone Construction Management")
        print("=" * 60)
        
        # Connect to MongoDB
        client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=5000)
        db = client[DB_NAME]
        
        print(f"✓ Connected to MongoDB at {MONGO_URI}")
        print(f"✓ Database: {DB_NAME}\n")
        
        # Initialize admins collection
        print("Initializing collections...")
        
        # Create admins collection if needed
        admins_collection = db['admins']
        if 'admins' not in db.list_collection_names():
            print("  • Creating 'admins' collection")
            admins_collection.create_index('username', unique=True)
        
        # Initialize default admin user if it doesn't exist
        existing_admin = admins_collection.find_one({'username': 'admin'})
        if not existing_admin:
            hashed_password = bcrypt.hashpw('tristone123'.encode('utf-8'), bcrypt.gensalt())
            admins_collection.insert_one({
                'username': 'admin',
                'password': hashed_password,
                'created_at': datetime.utcnow()
            })
            print("  ✓ Admin user 'admin' created (password: tristone123)")
        else:
            print("  ✓ Admin user 'admin' already exists")
        
        # Create projects collection
        projects_collection = db['projects']
        if 'projects' not in db.list_collection_names():
            print("  • Creating 'projects' collection")
            projects_collection.create_index('projectName', unique=False)
            projects_collection.create_index('status', unique=False)
        else:
            print("  ✓ 'projects' collection exists")
        
        # Create project_costs collection with proper schema
        costs_collection = db['project_costs']
        if 'project_costs' not in db.list_collection_names():
            print("  • Creating 'project_costs' collection")
            costs_collection.create_index('project_name', unique=False)
            costs_collection.create_index('status', unique=False)
            costs_collection.create_index('category', unique=False)
            costs_collection.create_index('date', unique=False)
            print("  ✓ Indexes created for project_costs collection")
        else:
            print("  ✓ 'project_costs' collection exists")
            # Ensure indexes exist
            try:
                costs_collection.create_index('project_name', unique=False)
                costs_collection.create_index('status', unique=False)
                costs_collection.create_index('category', unique=False)
                costs_collection.create_index('date', unique=False)
                print("  ✓ Indexes verified for project_costs collection")
            except Exception as e:
                print(f"  ⚠ Index creation: {str(e)}")
        
        # Create progress_entries collection
        progress_collection = db['progress_entries']
        if 'progress_entries' not in db.list_collection_names():
            print("  • Creating 'progress_entries' collection")
            progress_collection.create_index('project_id', unique=False)
            progress_collection.create_index('date', unique=False)
        else:
            print("  ✓ 'progress_entries' collection exists")
        
        # Create file_uploads collection
        files_collection = db['file_uploads']
        if 'file_uploads' not in db.list_collection_names():
            print("  • Creating 'file_uploads' collection")
            files_collection.create_index('project_id', unique=False)
            files_collection.create_index('upload_date', unique=False)
        else:
            print("  ✓ 'file_uploads' collection exists")
        
        # Verify collections
        print("\n" + "=" * 60)
        print("Collection Verification")
        print("=" * 60)
        
        collections = db.list_collection_names()
        print(f"Total collections: {len(collections)}\n")
        
        for collection_name in collections:
            collection = db[collection_name]
            doc_count = collection.count_documents({})
            indexes = collection.list_indexes()
            index_count = len(list(indexes))
            print(f"  • {collection_name}: {doc_count} documents, {index_count} indexes")
        
        # Print schema information for project_costs
        print("\n" + "=" * 60)
        print("Project Costs Collection Schema")
        print("=" * 60)
        
        sample_cost = {
            "_id": "ObjectId (auto-generated)",
            "project_name": "string (indexed)",
            "project_id": "string (optional)",
            "date": "datetime (indexed)",
            "type": "string (Materials, Equipment, Labor, Subcontractor, Other)",
            "category": "string (indexed)",
            "quantity": "float",
            "unit": "string (bags, gallons, tons, etc.)",
            "unit_cost": "float",
            "total": "float",
            "status": "string (Approved, Pending, Rejected) (indexed)",
            "receipt_metadata": "array of file objects",
            "created_at": "datetime",
            "updated_at": "datetime"
        }
        
        print("Schema definition:")
        for key, value in sample_cost.items():
            print(f"  • {key}: {value}")
        
        print("\n" + "=" * 60)
        print("API Endpoints Reference")
        print("=" * 60)
        print("GET  http://localhost:5000/api/project-costs")
        print("POST http://localhost:5000/api/project-costs")
        print("GET  http://localhost:5000/api/project-costs/<cost_id>")
        print("PATCH http://localhost:5000/api/project-costs/<cost_id>")
        print("DELETE http://localhost:5000/api/project-costs/<cost_id>")
        
        print("\n" + "=" * 60)
        print("✓ Database initialization completed successfully!")
        print("=" * 60 + "\n")
        
        return True
        
    except Exception as e:
        print(f"\n✗ Error initializing database: {str(e)}")
        print("\nTroubleshooting:")
        print("1. Ensure MongoDB is running: mongod --dbpath <path>")
        print("2. Check MongoDB is accessible at: mongodb://localhost:27017/")
        print("3. Verify port 27017 is open and not blocked")
        return False

if __name__ == '__main__':
    success = init_database()
    exit(0 if success else 1)
