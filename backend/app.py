from flask import Flask, request, jsonify
from flask_cors import CORS
from pymongo import MongoClient
import bcrypt
import os
import jwt
from datetime import datetime, timedelta
from functools import wraps
from project_routes import project_bp
from project_progress_routes import progress_bp
from project_costs_routes import costs_bp
from inventory_routes import inventory_bp
from payroll_routes import payroll_bp

app = Flask(__name__)
CORS(app)

app.register_blueprint(project_bp, url_prefix='/api')
app.register_blueprint(progress_bp, url_prefix='/api')
app.register_blueprint(costs_bp, url_prefix='/api')
app.register_blueprint(inventory_bp, url_prefix='/api')
app.register_blueprint(payroll_bp, url_prefix='/api')

SECRET_KEY = os.environ.get('SECRET_KEY', 'tristone-construction-secret-key-2025')
JWT_EXPIRATION_HOURS = 24

MONGO_URI = "mongodb://localhost:27017/"
DB_NAME = "tristone_construction"

client = MongoClient(MONGO_URI, connectTimeoutMS=5000, serverSelectionTimeoutMS=5000)
db = client[DB_NAME]
admins_collection = db['admins']

def init_admin():
    try:
        existing_admin = admins_collection.find_one({'username': 'admin'})
        if not existing_admin:
            hashed_password = bcrypt.hashpw('tristone123'.encode('utf-8'), bcrypt.gensalt())
            admins_collection.insert_one({
                'username': 'admin',
                'password': hashed_password
            })
            print("Admin user created successfully")
        else:
            print("Admin user already exists")
    except Exception as e:
        print(f"Error initializing admin: {str(e)}")

def generate_token(username):
    payload = {
        'username': username,
        'exp': datetime.utcnow() + timedelta(hours=JWT_EXPIRATION_HOURS),
        'iat': datetime.utcnow()
    }
    token = jwt.encode(payload, SECRET_KEY, algorithm='HS256')
    return token

def verify_token(token):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=['HS256'])
        return payload
    except jwt.ExpiredSignatureError:
        return None
    except jwt.InvalidTokenError:
        return None

def token_required(f):
    @wraps(f)
    def decorated_function(*args, **kwargs):
        token = None

        if 'Authorization' in request.headers:
            auth_header = request.headers['Authorization']
            try:
                token = auth_header.split(' ')[1]
            except IndexError:
                return jsonify({
                    'success': False,
                    'message': 'Invalid token format. Use: Bearer <token>'
                }), 401

        if not token:
            return jsonify({
                'success': False,
                'message': 'Authentication token is missing'
            }), 401

        payload = verify_token(token)
        if not payload:
            return jsonify({
                'success': False,
                'message': 'Invalid or expired token'
            }), 401

        request.current_user = payload['username']
        return f(*args, **kwargs)

    return decorated_function

@app.route('/api/login', methods=['POST'])
def login():
    try:
        data = request.get_json()

        if not data:
            return jsonify({'success': False, 'message': 'No data provided'}), 400

        username = data.get('username', '').strip()
        password = data.get('password', '')

        if not username or not password:
            return jsonify({'success': False, 'message': 'Username and password are required'}), 400

        admin = admins_collection.find_one({'username': username})

        if not admin:
            return jsonify({'success': False, 'message': 'Invalid username or password'}), 401

        try:
            if bcrypt.checkpw(password.encode('utf-8'), admin['password']):
                token = generate_token(username)
                return jsonify({
                    'success': True,
                    'message': 'Login successful',
                    'token': token,
                    'username': username
                }), 200
            else:
                return jsonify({'success': False, 'message': 'Invalid username or password'}), 401
        except Exception as bcrypt_error:
            return jsonify({'success': False, 'message': 'Invalid username or password'}), 401

    except Exception as e:
        print(f"Login error: {str(e)}")
        return jsonify({'success': False, 'message': 'An error occurred during login'}), 500

@app.route('/api/verify', methods=['GET'])
@token_required
def verify():
    return jsonify({
        'success': True,
        'message': 'Token is valid',
        'username': request.current_user
    }), 200

@app.route('/api/logout', methods=['POST'])
@token_required
def logout():
    return jsonify({
        'success': True,
        'message': 'Logout successful'
    }), 200

@app.route('/api/protected/projects', methods=['GET', 'POST'])
@token_required
def projects():
    if request.method == 'GET':
        return jsonify({
            'success': True,
            'message': 'Projects retrieved successfully',
            'user': request.current_user
        }), 200
    elif request.method == 'POST':
        return jsonify({
            'success': True,
            'message': 'Project created successfully',
            'user': request.current_user
        }), 201

@app.route('/api/protected/expenses', methods=['GET', 'POST'])
@token_required
def expenses():
    if request.method == 'GET':
        return jsonify({
            'success': True,
            'message': 'Expenses retrieved successfully',
            'user': request.current_user
        }), 200
    elif request.method == 'POST':
        return jsonify({
            'success': True,
            'message': 'Expense created successfully',
            'user': request.current_user
        }), 201

@app.route('/api/protected/inventory', methods=['GET', 'POST'])
@token_required
def inventory():
    if request.method == 'GET':
        return jsonify({
            'success': True,
            'message': 'Inventory retrieved successfully',
            'user': request.current_user
        }), 200
    elif request.method == 'POST':
        return jsonify({
            'success': True,
            'message': 'Inventory item created successfully',
            'user': request.current_user
        }), 201

@app.route('/api/protected/employees', methods=['GET', 'POST'])
@token_required
def employees():
    if request.method == 'GET':
        return jsonify({
            'success': True,
            'message': 'Employees retrieved successfully',
            'user': request.current_user
        }), 200
    elif request.method == 'POST':
        return jsonify({
            'success': True,
            'message': 'Employee created successfully',
            'user': request.current_user
        }), 201

@app.route('/api/protected/reports', methods=['GET', 'POST'])
@token_required
def reports():
    if request.method == 'GET':
        return jsonify({
            'success': True,
            'message': 'Reports retrieved successfully',
            'user': request.current_user
        }), 200
    elif request.method == 'POST':
        return jsonify({
            'success': True,
            'message': 'Report created successfully',
            'user': request.current_user
        }), 201

@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok'}), 200

@app.errorhandler(404)
def not_found(error):
    return jsonify({
        'success': False,
        'message': 'Endpoint not found'
    }), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({
        'success': False,
        'message': 'Internal server error'
    }), 500

if __name__ == '__main__':
    init_admin()
    app.run(debug=True, port=5000)
