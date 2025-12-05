"""Test script to verify email configuration"""
import os
from dotenv import load_dotenv
from flask import Flask
from flask_mail import Mail, Message
import traceback

# Load environment variables
load_dotenv()

# Create Flask app
app = Flask(__name__)

# Configure Flask-Mail
app.config['MAIL_SERVER'] = os.getenv('MAIL_SERVER', 'smtp.gmail.com')
app.config['MAIL_PORT'] = int(os.getenv('MAIL_PORT', 587))
app.config['MAIL_USE_TLS'] = os.getenv('MAIL_USE_TLS', 'True').lower() == 'true'
app.config['MAIL_USERNAME'] = os.getenv('EMAIL_USER', 'primitivegang901@gmail.com')
app.config['MAIL_PASSWORD'] = os.getenv('EMAIL_PASSWORD', '')
app.config['MAIL_DEFAULT_SENDER'] = os.getenv('EMAIL_USER', 'primitivegang901@gmail.com')
app.config['MAIL_SUPPRESS_SEND'] = False

# Initialize Mail
mail = Mail(app)

print("=" * 60)
print("EMAIL CONFIGURATION TEST")
print("=" * 60)
print(f"MAIL_SERVER: {app.config['MAIL_SERVER']}")
print(f"MAIL_PORT: {app.config['MAIL_PORT']}")
print(f"MAIL_USE_TLS: {app.config['MAIL_USE_TLS']}")
print(f"MAIL_USERNAME: {app.config['MAIL_USERNAME']}")
print(f"MAIL_PASSWORD: {'*' * len(app.config['MAIL_PASSWORD'])} (length: {len(app.config['MAIL_PASSWORD'])})")
print(f"MAIL_DEFAULT_SENDER: {app.config['MAIL_DEFAULT_SENDER']}")
print("=" * 60)

# Test sending email
print("\nAttempting to send test email...")
try:
    with app.app_context():
        msg = Message(
            subject='Test Email from Tristone',
            recipients=['primitivegang901@gmail.com'],
            body='This is a test email to verify SMTP configuration is working correctly.',
            html='<p>This is a <strong>test email</strong> to verify SMTP configuration is working correctly.</p>'
        )
        mail.send(msg)
        print("[SUCCESS] Email sent successfully!")
        print("=" * 60)
except Exception as e:
    print(f"[ERROR] Failed to send email: {str(e)}")
    print("\n[FULL TRACEBACK]")
    print(traceback.format_exc())
    print("=" * 60)
