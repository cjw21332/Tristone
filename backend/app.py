from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_mail import Mail

import bcrypt
import os
import jwt
import json
import random
import string
import logging
import sys
from datetime import datetime, timedelta
from functools import wraps
from dotenv import load_dotenv
from project_routes import project_bp
from project_progress_routes import progress_bp
from project_costs_routes import costs_bp
from inventory_routes import inventory_bp
from payroll_routes import payroll_bp
from reports_routes import reports_bp
from contacts_routes import contacts_bp
from email_service import send_otp_email

# Configure logging to print to stdout (visible in Render logs)
logging.basicConfig(
    level=logging.INFO,
    format='[%(asctime)s] %(levelname)s - %(name)s - %(message)s',
    handlers=[logging.StreamHandler(sys.stdout)]
)
logger = logging.getLogger(__name__)

# Load environment variables from .env file
load_dotenv()

app = Flask(__name__)

# Configure static files serving (for uploads)
UPLOAD_FOLDER = os.path.join(os.path.dirname(__file__), '..', 'uploads')
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.static_url_path = '/uploads'
app.static_folder = UPLOAD_FOLDER

CORS(app)

# Configure Flask-Mail
app.config['MAIL_SERVER'] = os.getenv('MAIL_SERVER', 'smtp.gmail.com')
app.config['MAIL_PORT'] = int(os.getenv('MAIL_PORT', 587))
app.config['MAIL_USE_TLS'] = os.getenv('MAIL_USE_TLS', 'True').lower() == 'true'
app.config['MAIL_USERNAME'] = os.getenv('EMAIL_USER', 'primitivegang901@gmail.com')
# Remove quotes and spaces from password for Gmail app password format
email_password = os.getenv('EMAIL_PASSWORD', '').strip().strip('"').replace(' ', '')
app.config['MAIL_PASSWORD'] = email_password
app.config['MAIL_DEFAULT_SENDER'] = os.getenv('EMAIL_USER', 'primitivegang901@gmail.com')
app.config['MAIL_SUPPRESS_SEND'] = False

# Check if email credentials are properly configured
if not app.config['MAIL_PASSWORD']:
    print("[WARNING] EMAIL_PASSWORD is not set in .env file!")
    print("Email functionality will not work. Please configure Gmail App Password.")
    print("See .env file for instructions.")
else:
    print("[OK] Email credentials loaded from .env file")

# Initialize Flask-Mail
mail = Mail(app)

# Custom JSON encoder for datetime objects
class DateTimeEncoder(json.JSONEncoder):
    def default(self, obj):
        if isinstance(obj, datetime):
            return obj.isoformat()
        return super().default(obj)

app.json_encoder = DateTimeEncoder

app.register_blueprint(project_bp, url_prefix='/api')
app.register_blueprint(progress_bp, url_prefix='/api')
app.register_blueprint(costs_bp, url_prefix='/api')
app.register_blueprint(inventory_bp, url_prefix='/api')
app.register_blueprint(payroll_bp, url_prefix='/api')
app.register_blueprint(reports_bp, url_prefix='/api')
app.register_blueprint(contacts_bp, url_prefix='/api')

SECRET_KEY = os.environ.get('SECRET_KEY', 'tristone-construction-secret-key-2025')
JWT_EXPIRATION_HOURS = 24

from db import get_db

# Use shared DB helper
db = get_db()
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
        logger.info(f"[LOGIN ATTEMPT] Received login request from IP: {request.remote_addr}")

        if not data:
            logger.warning(f"[LOGIN FAILED] No data provided from IP: {request.remote_addr}")
            return jsonify({'success': False, 'message': 'No data provided'}), 400

        username = data.get('username', '').strip()
        password = data.get('password', '')
        
        logger.info(f"[LOGIN ATTEMPT] Username: {username}, IP: {request.remote_addr}")

        if not username or not password:
            logger.warning(f"[LOGIN FAILED] Missing credentials for username: {username}")
            return jsonify({'success': False, 'message': 'Username and password are required'}), 400

        admin = admins_collection.find_one({'username': username})

        if not admin:
            logger.warning(f"[LOGIN FAILED] User not found: {username}, IP: {request.remote_addr}")
            return jsonify({'success': False, 'message': 'Invalid username or password'}), 401

        try:
            if bcrypt.checkpw(password.encode('utf-8'), admin['password']):
                token = generate_token(username)
                logger.info(f"[LOGIN SUCCESS] User {username} logged in successfully from IP: {request.remote_addr}")
                return jsonify({
                    'success': True,
                    'message': 'Login successful',
                    'token': token,
                    'username': username
                }), 200
            else:
                logger.warning(f"[LOGIN FAILED] Invalid password for user: {username}, IP: {request.remote_addr}")
                return jsonify({'success': False, 'message': 'Invalid username or password'}), 401
        except Exception as bcrypt_error:
            logger.error(f"[LOGIN ERROR] Bcrypt error for user {username}: {str(bcrypt_error)}")
            return jsonify({'success': False, 'message': 'Invalid username or password'}), 401

    except Exception as e:
        logger.error(f"[LOGIN ERROR] Unexpected error: {str(e)}", exc_info=True)
        return jsonify({'success': False, 'message': 'An error occurred during login'}), 500

@app.route('/api/verify', methods=['GET'])
@token_required
def verify():
    logger.info(f"[VERIFY TOKEN SUCCESS] Token verified for user: {request.current_user} from IP: {request.remote_addr}")
    return jsonify({
        'success': True,
        'message': 'Token is valid',
        'username': request.current_user
    }), 200

@app.route('/api/logout', methods=['POST'])
@token_required
def logout():
    logger.info(f"[LOGOUT SUCCESS] User {request.current_user} logged out from IP: {request.remote_addr}")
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

# Password Reset Endpoints
@app.route('/api/request-otp', methods=['POST'])
def request_otp():
    """
    Request an OTP for password reset
    Expected JSON: {"email": "waletcharlesjames3@gmail.com"}
    """
    try:
        data = request.get_json()
        logger.info(f"[OTP REQUEST] Received OTP request from IP: {request.remote_addr}")
        
        if not data or 'email' not in data:
            logger.warning(f"[OTP REQUEST FAILED] No email provided from IP: {request.remote_addr}")
            return jsonify({
                'success': False,
                'message': 'Email is required'
            }), 400
        
        email = data.get('email', '').strip()
        logger.info(f"[OTP REQUEST] Email: {email}")
        
        # Validate email format
        if '@' not in email or '.' not in email:
            logger.warning(f"[OTP REQUEST FAILED] Invalid email format: {email}")
            return jsonify({
                'success': False,
                'message': 'Invalid email address'
            }), 400
        
        # Check if this is the authorized email (waletcharlesjames3@gmail.com)
        authorized_email = 'waletcharlesjames3@gmail.com'
        if email.lower() != authorized_email.lower():
            logger.warning(f"[OTP REQUEST FAILED] Unauthorized email: {email}")
            return jsonify({
                'success': False,
                'message': 'This email is not authorized for password reset. Please contact system administrator.'
            }), 403
        
        # Generate 6-digit OTP
        otp_code = ''.join(random.choices(string.digits, k=6))
        logger.info(f"[OTP GENERATED] OTP generated for email: {email}")
        
        # Store OTP in database with expiration (15 minutes)
        otp_collection = db['otp_tokens']
        otp_collection.insert_one({
            'email': email.lower(),
            'otp': otp_code,
            'created_at': datetime.utcnow(),
            'expires_at': datetime.utcnow() + timedelta(minutes=15),
            'used': False
        })
        logger.info(f"[OTP STORED] OTP stored in database for email: {email}")
        
        # Send OTP via email
        result = send_otp_email(mail, email, otp_code)
        
        if result['success']:
            logger.info(f"[OTP SENT] OTP sent successfully to {email}")
            return jsonify({
                'success': True,
                'message': f'OTP sent successfully to {email}',
                'email': email
            }), 200
        else:
            logger.error(f"[OTP SEND FAILED] Failed to send OTP to {email}: {result['message']}")
            return jsonify({
                'success': False,
                'message': f'Failed to send OTP: {result["message"]}'
            }), 500
    
    except Exception as e:
        logger.error(f"[OTP REQUEST ERROR] {str(e)}", exc_info=True)
        return jsonify({
            'success': False,
            'message': f'An error occurred while requesting OTP: {str(e)}'
        }), 500

@app.route('/api/verify-otp', methods=['POST'])
def verify_otp():
    """
    Verify OTP and return a temporary token for password reset
    Expected JSON: {"email": "waletcharlesjames3@gmail.com", "otp": "123456"}
    """
    try:
        data = request.get_json()
        logger.info(f"[OTP VERIFY] Received OTP verification from IP: {request.remote_addr}")
        
        if not data or 'email' not in data or 'otp' not in data:
            logger.warning(f"[OTP VERIFY FAILED] Missing email or OTP from IP: {request.remote_addr}")
            return jsonify({
                'success': False,
                'message': 'Email and OTP are required'
            }), 400
        
        email = data.get('email', '').strip().lower()
        otp = data.get('otp', '').strip()
        logger.info(f"[OTP VERIFY] Email: {email}, OTP: {otp}")
        
        if not email or not otp:
            logger.warning(f"[OTP VERIFY FAILED] Empty email or OTP")
            return jsonify({
                'success': False,
                'message': 'Email and OTP cannot be empty'
            }), 400
        
        # Find the OTP record
        otp_collection = db['otp_tokens']
        otp_record = otp_collection.find_one({
            'email': email,
            'otp': otp,
            'used': False
        })
        
        if not otp_record:
            logger.warning(f"[OTP VERIFY FAILED] Invalid OTP for email: {email}")
            return jsonify({
                'success': False,
                'message': 'Invalid or expired OTP'
            }), 401
        
        # Check if OTP has expired
        if datetime.utcnow() > otp_record['expires_at']:
            otp_collection.update_one(
                {'_id': otp_record['_id']},
                {'$set': {'used': True}}
            )
            logger.warning(f"[OTP VERIFY FAILED] OTP expired for email: {email}")
            return jsonify({
                'success': False,
                'message': 'OTP has expired. Please request a new one.'
            }), 401
        
        # Mark OTP as used
        otp_collection.update_one(
            {'_id': otp_record['_id']},
            {'$set': {'used': True}}
        )
        logger.info(f"[OTP MARKED USED] OTP marked as used for email: {email}")
        
        # Generate temporary reset token (valid for 30 minutes)
        reset_payload = {
            'email': email,
            'reset': True,
            'exp': datetime.utcnow() + timedelta(minutes=30),
            'iat': datetime.utcnow()
        }
        reset_token = jwt.encode(reset_payload, SECRET_KEY, algorithm='HS256')
        logger.info(f"[OTP VERIFY SUCCESS] Reset token generated for email: {email}")
        
        return jsonify({
            'success': True,
            'message': 'OTP verified successfully',
            'reset_token': reset_token,
            'email': email
        }), 200
    
    except Exception as e:
        print(f"[OTP VERIFY ERROR] {str(e)}")
        return jsonify({
            'success': False,
            'message': f'An error occurred while verifying OTP: {str(e)}'
        }), 500

@app.route('/api/reset-password', methods=['POST'])
def reset_password():
    """
    Reset password using reset token from OTP verification
    Expected JSON: {"reset_token": "token", "new_password": "newpassword123"}
    """
    try:
        data = request.get_json()
        logger.info(f"[PASSWORD RESET] Received password reset request from IP: {request.remote_addr}")
        
        if not data or 'reset_token' not in data or 'new_password' not in data:
            logger.warning(f"[PASSWORD RESET FAILED] Missing reset token or password from IP: {request.remote_addr}")
            return jsonify({
                'success': False,
                'message': 'Reset token and new password are required'
            }), 400
        
        reset_token = data.get('reset_token', '').strip()
        new_password = data.get('new_password', '')
        
        if not reset_token or not new_password:
            logger.warning(f"[PASSWORD RESET FAILED] Empty reset token or password")
            return jsonify({
                'success': False,
                'message': 'Reset token and password cannot be empty'
            }), 400
        
        # Verify reset token
        try:
            payload = jwt.decode(reset_token, SECRET_KEY, algorithms=['HS256'])
            if not payload.get('reset'):
                logger.warning(f"[PASSWORD RESET FAILED] Invalid reset token (not a reset token)")
                raise jwt.InvalidTokenError("Invalid reset token")
        except jwt.ExpiredSignatureError:
            logger.warning(f"[PASSWORD RESET FAILED] Reset token expired")
            return jsonify({
                'success': False,
                'message': 'Reset token has expired. Please request a new OTP.'
            }), 401
        except jwt.InvalidTokenError:
            logger.warning(f"[PASSWORD RESET FAILED] Invalid reset token")
            return jsonify({
                'success': False,
                'message': 'Invalid reset token'
            }), 401
        
        email = payload.get('email')
        logger.info(f"[PASSWORD RESET] Reset token verified for email: {email}")
        
        # Only allow resetting password for the authorized email
        authorized_email = 'waletcharlesjames3@gmail.com'
        if email.lower() != authorized_email.lower():
            logger.warning(f"[PASSWORD RESET FAILED] Unauthorized email: {email}")
            return jsonify({
                'success': False,
                'message': 'Unauthorized email for password reset'
            }), 403
        
        # Check password strength (minimum 6 characters)
        if len(new_password) < 6:
            logger.warning(f"[PASSWORD RESET FAILED] Password too short for email: {email}")
            return jsonify({
                'success': False,
                'message': 'Password must be at least 6 characters long'
            }), 400
        
        # Update admin password
        hashed_password = bcrypt.hashpw(new_password.encode('utf-8'), bcrypt.gensalt())
        result = admins_collection.update_one(
            {'username': 'admin'},
            {'$set': {'password': hashed_password, 'password_reset_at': datetime.utcnow()}}
        )
        
        if result.modified_count > 0:
            logger.info(f"[PASSWORD RESET SUCCESS] Password reset successfully for email: {email}")
            return jsonify({
                'success': True,
                'message': 'Password reset successfully. Please login with your new password.'
            }), 200
        else:
            logger.error(f"[PASSWORD RESET FAILED] Failed to update password in database for email: {email}")
            return jsonify({
                'success': False,
                'message': 'Failed to reset password. Please try again.'
            }), 500
    
    except Exception as e:
        logger.error(f"[PASSWORD RESET ERROR] {str(e)}", exc_info=True)
        return jsonify({
            'success': False,
            'message': f'An error occurred while resetting password: {str(e)}'
        }), 500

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
