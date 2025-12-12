import os
from pymongo import MongoClient

# Read connection settings from environment with sensible defaults
MONGO_URI = os.environ.get('MONGO_URI', 'mongodb+srv://tonetris76_db_user:EiaXN27MEIMGbET6@cluster0.sbjjfkf.mongodb.net/?retryWrites=true&w=majority')
DB_NAME = os.environ.get('DB_NAME', 'tristone_construction')

# Create a single MongoClient for the application
# Use short timeouts to fail fast if Atlas is unreachable
client = MongoClient(MONGO_URI, connectTimeoutMS=5000, serverSelectionTimeoutMS=5000)
db = client[DB_NAME]

def get_db():
    """Return the shared database instance"""
    return db

def get_client_website_db():
    """Return the client-website database instance"""
    return client['client-website']
