"""Test script to verify OTP email with embedded logo"""
import os
from dotenv import load_dotenv
from flask import Flask
from flask_mail import Mail
from email_service import send_otp_email
import random
import string

# Load environment variables
load_dotenv()

# Create Flask app
app = Flask(__name__)

# Configure Flask-Mail
app.config['MAIL_SERVER'] = os.getenv('MAIL_SERVER', 'smtp.gmail.com')
app.config['MAIL_PORT'] = int(os.getenv('MAIL_PORT', 587))
app.config['MAIL_USE_TLS'] = os.getenv('MAIL_USE_TLS', 'True').lower() == 'true'
app.config['MAIL_USERNAME'] = os.getenv('EMAIL_USER', 'primitivegang901@gmail.com')
email_password = os.getenv('EMAIL_PASSWORD', '').strip().strip('"').replace(' ', '')
app.config['MAIL_PASSWORD'] = email_password
app.config['MAIL_DEFAULT_SENDER'] = os.getenv('EMAIL_USER', 'primitivegang901@gmail.com')
app.config['MAIL_SUPPRESS_SEND'] = False

# Initialize Mail
mail = Mail(app)

print("=" * 60)
print("OTP EMAIL TEST WITH EMBEDDED LOGO")
print("=" * 60)

# Generate a test OTP
test_otp = ''.join(random.choices(string.digits, k=6))
test_email = 'waletcharlesjames3@gmail.com'

print(f"\nTest OTP: {test_otp}")
print(f"Test Email: {test_email}")
print("\nAttempting to send OTP email...")

try:
    with app.app_context():
        result = send_otp_email(mail, test_email, test_otp)
        if result['success']:
            print(f"[SUCCESS] {result['message']}")
            print("=" * 60)
        else:
            print(f"[ERROR] {result['message']}")
            print("=" * 60)
except Exception as e:
    print(f"[ERROR] Failed to send OTP email: {str(e)}")
    print("=" * 60)
