#!/usr/bin/env python
"""Test script to verify MongoDB and Flask setup"""

import os
import sys

# Ensure the parent `backend` directory is on sys.path so we can import `db`
CURRENT_DIR = os.path.dirname(__file__)
BACKEND_DIR = os.path.abspath(os.path.join(CURRENT_DIR, '..'))
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

from db import db

try:
    print("=" * 50)
    print("Testing MongoDB Connection (using backend/db.py)")
    print("=" * 50)

    # Use shared db instance
    projects_collection = db['projects']
    project_count = projects_collection.count_documents({})
    print("✓ Successfully connected to MongoDB")
    print(f"✓ Database: {db.name}")
    print(f"✓ Projects collection: {project_count} projects found")

    # List all collections
    collections = db.list_collection_names()
    print(f"✓ Available collections: {', '.join(collections)}")

    print("\n✓ All tests passed! MongoDB is connected.")

except Exception as e:
    print(f"✗ Error: {str(e)}")
    print("\nTroubleshooting:")
    print("1. Ensure your MONGO_URI and DB_NAME are set in backend/.env or environment variables")
    print("2. Check network access to MongoDB Atlas")
    print("3. If using Atlas, ensure your IP is allowed in Atlas Network Access and credentials are correct")
