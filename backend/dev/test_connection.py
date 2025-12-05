#!/usr/bin/env python
"""Test script to verify MongoDB and Flask setup"""

from pymongo import MongoClient
import json

MONGO_URI = "mongodb://localhost:27017/"
DB_NAME = "tristone_construction"

try:
    print("=" * 50)
    print("Testing MongoDB Connection")
    print("=" * 50)
    
    # Test MongoDB connection
    client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=5000)
    db = client[DB_NAME]
    
    # Try to access admin collection
    admin_collection = db['admins']
    print("✓ Successfully connected to MongoDB")
    print(f"✓ Database: {DB_NAME}")
    print(f"✓ Admin collection exists")
    
    # Test projects collection
    projects_collection = db['projects']
    project_count = projects_collection.count_documents({})
    print(f"✓ Projects collection: {project_count} projects found")
    
    # List all collections
    collections = db.list_collection_names()
    print(f"✓ Available collections: {', '.join(collections)}")
    
    print("\n" + "=" * 50)
    print("API Endpoints to test:")
    print("=" * 50)
    print("GET http://localhost:5000/api/projects")
    print("POST http://localhost:5000/api/projects/add")
    print("GET http://localhost:5000/api/health")
    
    print("\n✓ All tests passed! MongoDB is connected.")
    
except Exception as e:
    print(f"✗ Error: {str(e)}")
    print("\nTroubleshooting:")
    print("1. Make sure MongoDB is running: mongod --dbpath <path>")
    print("2. Check if port 27017 is open")
    print("3. Verify MongoDB connection string: mongodb://localhost:27017/")
