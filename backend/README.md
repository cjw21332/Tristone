# Backend Setup Instructions

## Prerequisites
- Python 3.8 or higher
- MongoDB installed and running on localhost:27017

## Installation

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install required packages:
```bash
pip install -r requirements.txt
```

## Running the Backend

Start the Flask server:
```bash
python app.py
```

The server will run on http://localhost:5000

## Default Credentials
- Username: admin
- Password: tristone123

The admin user will be automatically created when the server starts for the first time.

## Database
- MongoDB connection: mongodb://localhost:27017/
- Database name: tristone_construction
- Collection: admins
