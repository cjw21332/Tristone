"""
Clean Database - Remove all existing data for fresh population
"""

from pymongo import MongoClient

MONGO_URI = "mongodb://localhost:27017/"
DB_NAME = "tristone_construction"

def clean_database():
    client = MongoClient(MONGO_URI)
    db = client[DB_NAME]
    
    collections_to_clean = ['projects', 'employees', 'time_entries', 'inventory', 'project_costs']
    
    print("=" * 60)
    print("CLEANING DATABASE")
    print("=" * 60)
    print()
    
    for collection_name in collections_to_clean:
        collection = db[collection_name]
        count = collection.count_documents({})
        collection.delete_many({})
        print(f"✅ Deleted {count} documents from '{collection_name}'")
    
    print()
    print("=" * 60)
    print("✅ DATABASE CLEANED")
    print("=" * 60)

if __name__ == "__main__":
    clean_database()
