"""
Email Service for Tristone Construction Services
Communicates with Node.js Email Server via HTTP API using Nodemailer
"""

import requests
import os
import traceback
from dotenv import load_dotenv

load_dotenv()

# Email server configuration
EMAIL_SERVER_URL = os.getenv('EMAIL_SERVER_URL', 'http://localhost:5000')
EMAIL_API_BASE = f'{EMAIL_SERVER_URL}/api/email'

# Company information
COMPANY_INFO = {
    'name': 'Tristone Construction Services',
    'email': os.getenv('EMAIL_USER', 'tristoneconstructionserv@gmail.com'),
    'phone': os.getenv('COMPANY_PHONE', ''),
    'website': os.getenv('COMPANY_WEBSITE', 'www.tristoneconstructionservices.com')
}

def send_reply_email(mail, recipient_email: str, recipient_name: str, message_body: str, service_type: str) -> dict:
    """
    Send a professional reply email to a contact
    
    Args:
        mail: Deprecated parameter (kept for backward compatibility)
        recipient_email: Email address of the recipient
        recipient_name: Full name of the recipient
        message_body: The message content
        service_type: Type of service the contact inquired about
    
    Returns:
        Dictionary with success status and message
    """
    try:
        # Validate inputs
        if not recipient_email or not recipient_name or not message_body:
            return {
                'success': False,
                'message': 'Missing required fields: email, name, or message'
            }
        
        # Validate email format
        if '@' not in recipient_email or '.' not in recipient_email:
            return {
                'success': False,
                'message': 'Invalid email address'
            }
        
        # Prepare payload for Node.js email server
        payload = {
            'recipientEmail': recipient_email,
            'recipientName': recipient_name,
            'messageBody': message_body,
            'serviceType': service_type or 'General Inquiry'
        }
        
        # Send request to Node.js email server
        response = requests.post(
            f'{EMAIL_API_BASE}/send-reply',
            json=payload,
            timeout=30
        )
        
        # Check response status
        if response.status_code == 200:
            data = response.json()
            if data.get('success'):
                print(f"[EMAIL SENT] Email sent to {recipient_email}")
                return {
                    'success': True,
                    'message': f'Email sent successfully to {recipient_email}'
                }
        
        # If we get here, something went wrong
        error_msg = response.json().get('message', 'Unknown error')
        print(f"[EMAIL ERROR] Failed to send email: {error_msg}")
        return {
            'success': False,
            'message': f'Failed to send email: {error_msg}'
        }
    
    except requests.exceptions.ConnectionError:
        error_msg = f"Could not connect to email server at {EMAIL_SERVER_URL}. Make sure the email server is running."
        print(f"[EMAIL ERROR] {error_msg}")
        return {
            'success': False,
            'message': error_msg
        }
    except requests.exceptions.Timeout:
        error_msg = "Email server request timed out"
        print(f"[EMAIL ERROR] {error_msg}")
        return {
            'success': False,
            'message': error_msg
        }
    except Exception as e:
        error_msg = str(e)
        tb = traceback.format_exc()
        print(f"[EMAIL ERROR] {error_msg}")
        print(f"[EMAIL TRACEBACK]\n{tb}")
        return {
            'success': False,
            'message': f'Failed to send email: {error_msg}'
        }


def send_otp_email(mail, recipient_email: str, otp_code: str) -> dict:
    """
    Send an OTP (One-Time Password) email for password reset
    
    Args:
        mail: Deprecated parameter (kept for backward compatibility)
        recipient_email: Email address of the recipient
        otp_code: The 6-digit OTP code
    
    Returns:
        Dictionary with success status and message
    """
    try:
        # Validate inputs
        if not recipient_email or not otp_code:
            return {
                'success': False,
                'message': 'Missing required fields: email or OTP code'
            }
        
        # Validate email format
        if '@' not in recipient_email or '.' not in recipient_email:
            return {
                'success': False,
                'message': 'Invalid email address'
            }
        
        # Prepare payload for Node.js email server
        payload = {
            'recipientEmail': recipient_email,
            'otpCode': otp_code
        }
        
        # Send request to Node.js email server
        response = requests.post(
            f'{EMAIL_API_BASE}/send-otp',
            json=payload,
            timeout=30
        )
        
        # Check response status
        if response.status_code == 200:
            data = response.json()
            if data.get('success'):
                print(f"[OTP EMAIL SENT] OTP sent to {recipient_email}")
                return {
                    'success': True,
                    'message': 'OTP email sent successfully'
                }
        
        # If we get here, something went wrong
        error_msg = response.json().get('message', 'Unknown error')
        print(f"[OTP EMAIL ERROR] Failed to send OTP: {error_msg}")
        return {
            'success': False,
            'message': f'Failed to send OTP email: {error_msg}'
        }
    
    except requests.exceptions.ConnectionError:
        error_msg = f"Could not connect to email server at {EMAIL_SERVER_URL}. Make sure the email server is running."
        print(f"[OTP EMAIL ERROR] {error_msg}")
        return {
            'success': False,
            'message': error_msg
        }
    except requests.exceptions.Timeout:
        error_msg = "Email server request timed out"
        print(f"[OTP EMAIL ERROR] {error_msg}")
        return {
            'success': False,
            'message': error_msg
        }
    except Exception as e:
        error_msg = str(e)
        tb = traceback.format_exc()
        print(f"[OTP EMAIL ERROR] {error_msg}")
        print(f"[OTP EMAIL TRACEBACK]\n{tb}")
        return {
            'success': False,
            'message': f'Failed to send OTP email: {error_msg}'
        }


def verify_email_config() -> dict:
    """
    Verify email configuration by testing connection to Node.js email server
    
    Returns:
        Dictionary with success status and message
    """
    try:
        response = requests.get(
            f'{EMAIL_API_BASE}/verify-config',
            timeout=10
        )
        
        if response.status_code == 200:
            return response.json()
        
        return {
            'success': False,
            'message': 'Email server verification failed'
        }
    
    except Exception as e:
        print(f"[EMAIL CONFIG ERROR] {str(e)}")
        return {
            'success': False,
            'message': f'Could not verify email configuration: {str(e)}'
        }

