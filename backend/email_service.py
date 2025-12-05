"""
Email Service for Tristone Construction Services
Handles sending professional emails using Flask-Mail with Gmail SMTP
"""

from flask_mail import Message
from datetime import datetime
import traceback

# Email configuration
COMPANY_INFO = {
    'name': 'Tristone Construction Services',
    'email': 'tristoneconstructionserv@gmail.com',
    'phone': '',
    'website': 'www.tristoneconstructionservices.com'
}

def send_reply_email(mail, recipient_email: str, recipient_name: str, message_body: str, service_type: str) -> dict:
    """
    Send a professional reply email to a contact
    
    Args:
        mail: Flask-Mail instance from the app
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
        
        # Create the email subject
        subject = f"Re: {service_type} - {COMPANY_INFO['name']}"
        
        # Create HTML email body with professional template
        html_body = f"""
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Reply from {COMPANY_INFO['name']}</title>
    <style>
        body {{
            margin: 0;
            padding: 0;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background-color: #f5f5f5;
        }}
        
        .email-wrapper {{
            background-color: #ffffff;
            max-width: 600px;
            margin: 20px auto;
            border: 1px solid #e0e0e0;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }}
        
        .email-header {{
            background: linear-gradient(135deg, #FA5426 0%, #FF7A52 100%);
            padding: 40px 30px;
            text-align: center;
            border-bottom: none;
        }}
        
        .header-title {{
            color: #ffffff;
            font-size: 32px;
            font-weight: 700;
            margin: 0;
            letter-spacing: 0.5px;
            text-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }}
        
        .header-subtitle {{
            color: #ffffff;
            font-size: 14px;
            font-weight: 400;
            margin: 8px 0 0 0;
            opacity: 0.95;
            letter-spacing: 1px;
        }}
        
        .header-divider {{
            width: 60px;
            height: 3px;
            background-color: rgba(255, 255, 255, 0.4);
            margin: 15px auto 0;
            border-radius: 2px;
        }}
        
        .email-content {{
            padding: 40px 30px;
            color: #333333;
            line-height: 1.6;
        }}
        
        .greeting {{
            font-size: 16px;
            font-weight: 600;
            margin-bottom: 20px;
            color: #1F2937;
        }}
        
        .message-body {{
            font-size: 15px;
            color: #4B5563;
            margin-bottom: 30px;
            white-space: pre-wrap;
            word-wrap: break-word;
        }}
        
        .service-highlight {{
            background-color: #FFF4F1;
            border-left: 4px solid #FA5426;
            padding: 15px 20px;
            margin: 25px 0;
            border-radius: 4px;
            font-size: 14px;
            color: #4B5563;
        }}
        
        .divider {{
            height: 1px;
            background-color: #e0e0e0;
            margin: 30px 0;
        }}
        
        .signature {{
            margin-top: 30px;
            font-size: 15px;
            color: #1F2937;
        }}
        
        .signature-name {{
            font-weight: 600;
            margin-bottom: 8px;
        }}
        
        .email-footer {{
            background-color: #f8f9fa;
            padding: 30px;
            border-top: 1px solid #e0e0e0;
            font-size: 12px;
            color: #666666;
            text-align: center;
        }}
        
        .footer-contact {{
            margin-bottom: 15px;
        }}
        
        .footer-contact a {{
            color: #FA5426;
            text-decoration: none;
            margin: 0 8px;
        }}
        
        .footer-contact a:hover {{
            text-decoration: underline;
        }}
        
        .footer-divider {{
            height: 1px;
            background-color: #e0e0e0;
            margin: 15px 0;
        }}
        
        .footer-bottom {{
            font-size: 11px;
            color: #999999;
            margin-top: 15px;
        }}
        
        .footer-bottom p {{
            margin: 5px 0;
        }}
    </style>
</head>
<body>
    <div class="email-wrapper">
        <!-- Professional Header -->
        <div class="email-header">
            <h1 class="header-title">TRISTONE</h1>
            <p class="header-subtitle">CONSTRUCTION SERVICES</p>
            <div class="header-divider"></div>
        </div>
        
        <!-- Main Content -->
        <div class="email-content">
            <div class="greeting">Dear {recipient_name},</div>
            
            <div class="message-body">{message_body}</div>
            
            <div class="service-highlight">
                <strong>Service Type:</strong> {service_type}
            </div>
            
            <p>We appreciate your interest in our services and look forward to working with you on this project.</p>
            
            <p>If you have any questions or need additional information, please don't hesitate to contact us.</p>
            
            <div class="divider"></div>
            
            <!-- Signature -->
            <div class="signature">
                <div class="signature-name">Best regards,</div>
                <p style="margin: 10px 0 0 0;">
                    The {COMPANY_INFO['name']} Team
                </p>
            </div>
        </div>
        
        <!-- Footer -->
        <div class="email-footer">
            <div class="footer-contact">
                <strong>{COMPANY_INFO['name']}</strong>
            </div>
            
            <div class="footer-contact">
                📧 <a href="mailto:{COMPANY_INFO['email']}">{COMPANY_INFO['email']}</a><br>
                🌐 <a href="https://{COMPANY_INFO['website']}" target="_blank">{COMPANY_INFO['website']}</a>
            </div>
            
            <div class="footer-divider"></div>
            
            <div class="footer-bottom">
                <p>This email and any attachments are confidential and intended for the named recipient(s) only.</p>
                <p>© {datetime.now().year} {COMPANY_INFO['name']}. All rights reserved.</p>
            </div>
        </div>
    </div>
</body>
</html>
        """
        
        # Create plain text version
        text_body = f"""
TRISTONE CONSTRUCTION SERVICES
================================

Dear {recipient_name},

{message_body}

Service Type: {service_type}

We appreciate your interest in our services and look forward to working with you on this project.

If you have any questions or need additional information, please don't hesitate to contact us.

---

Best regards,
The {COMPANY_INFO['name']} Team

Contact Information:
Email: {COMPANY_INFO['email']}
Website: {COMPANY_INFO['website']}

---

© {datetime.now().year} {COMPANY_INFO['name']}. All rights reserved.
This email is confidential and intended for the named recipient(s) only.
        """
        
        # Create message with proper encoding
        msg = Message(
            subject=subject,
            recipients=[recipient_email],
            html=html_body,
            body=text_body,
            charset='utf-8'
        )
        
        # Send email using Flask-Mail
        mail.send(msg)
        
        return {
            'success': True,
            'message': f'Email sent successfully to {recipient_email}'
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
        mail: Flask-Mail instance from the app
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
        
        # Create the email subject
        subject = f"Your OTP for Password Reset - {COMPANY_INFO['name']}"
        
        # Create HTML email body with professional template
        html_body = f"""
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>OTP Verification - {COMPANY_INFO['name']}</title>
    <style>
        body {{
            margin: 0;
            padding: 0;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background-color: #f5f5f5;
        }}
        
        .email-wrapper {{
            background-color: #ffffff;
            max-width: 600px;
            margin: 20px auto;
            border: 1px solid #e0e0e0;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }}
        
        .email-header {{
            background: linear-gradient(135deg, #FA5426 0%, #FF7A52 100%);
            padding: 40px 30px;
            text-align: center;
            border-bottom: none;
        }}
        
        .header-title {{
            color: #ffffff;
            font-size: 32px;
            font-weight: 700;
            margin: 0;
            letter-spacing: 0.5px;
            text-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }}
        
        .header-subtitle {{
            color: #ffffff;
            font-size: 14px;
            font-weight: 400;
            margin: 8px 0 0 0;
            opacity: 0.95;
            letter-spacing: 1px;
        }}
        
        .header-divider {{
            width: 60px;
            height: 3px;
            background-color: rgba(255, 255, 255, 0.4);
            margin: 15px auto 0;
            border-radius: 2px;
        }}
        
        .email-content {{
            padding: 40px 30px;
            color: #333333;
            line-height: 1.6;
        }}
        
        .greeting {{
            font-size: 18px;
            font-weight: 600;
            margin-bottom: 20px;
            color: #1F2937;
        }}
        
        .otp-section {{
            background: linear-gradient(135deg, #FA5426 0%, #E94A1F 100%);
            border-radius: 8px;
            padding: 30px;
            text-align: center;
            margin: 30px 0;
            box-shadow: 0 4px 15px rgba(250, 84, 38, 0.2);
        }}
        
        .otp-label {{
            color: #ffffff;
            font-size: 14px;
            font-weight: 500;
            margin-bottom: 15px;
            text-transform: uppercase;
            letter-spacing: 1px;
        }}
        
        .otp-code {{
            background-color: rgba(255, 255, 255, 0.15);
            color: #ffffff;
            font-size: 36px;
            font-weight: bold;
            letter-spacing: 8px;
            padding: 15px 20px;
            border-radius: 6px;
            font-family: 'Courier New', monospace;
            word-spacing: 8px;
        }}
        
        .otp-note {{
            color: rgba(255, 255, 255, 0.9);
            font-size: 12px;
            margin-top: 15px;
            font-style: italic;
        }}
        
        .info-text {{
            font-size: 14px;
            color: #4B5563;
            margin: 20px 0;
            padding: 15px;
            background-color: #FFF4F1;
            border-left: 4px solid #FA5426;
            border-radius: 4px;
        }}
        
        .divider {{
            height: 1px;
            background-color: #e0e0e0;
            margin: 30px 0;
        }}
        
        .footer-text {{
            font-size: 13px;
            color: #666666;
            text-align: center;
            margin-top: 30px;
        }}
        
        .email-footer {{
            background-color: #f8f9fa;
            padding: 30px;
            border-top: 1px solid #e0e0e0;
            font-size: 12px;
            color: #666666;
            text-align: center;
        }}
        
        .footer-contact {{
            margin-bottom: 15px;
        }}
        
        .footer-contact a {{
            color: #FA5426;
            text-decoration: none;
        }}
        
        .footer-contact a:hover {{
            text-decoration: underline;
        }}
        
        .footer-divider {{
            height: 1px;
            background-color: #e0e0e0;
            margin: 15px 0;
        }}
        
        .footer-bottom {{
            font-size: 11px;
            color: #999999;
            margin-top: 15px;
        }}
        
        .footer-bottom p {{
            margin: 5px 0;
        }}
    </style>
</head>
<body>
    <div class="email-wrapper">
        <!-- Professional Header -->
        <div class="email-header">
            <h1 class="header-title">TRISTONE</h1>
            <p class="header-subtitle">CONSTRUCTION SERVICES</p>
            <div class="header-divider"></div>
        </div>
        
        <!-- Main Content -->
        <div class="email-content">
            <div class="greeting">Hello,</div>
            
            <p>You have requested to reset your password. Use the OTP (One-Time Password) below to proceed with your password reset.</p>
            
            <div class="otp-section">
                <div class="otp-label">Your One-Time Password</div>
                <div class="otp-code">{otp_code}</div>
                <div class="otp-note">This code expires in 15 minutes</div>
            </div>
            
            <div class="info-text">
                <strong>Security Notice:</strong> Never share this code with anyone. {COMPANY_INFO['name']} staff will never ask for your OTP.
            </div>
            
            <p>If you did not request a password reset, please ignore this email and your account will remain secure.</p>
            
            <div class="divider"></div>
            
            <div class="footer-text">
                Questions? Contact our support team at <a href="mailto:{COMPANY_INFO['email']}" style="color: #FA5426; text-decoration: none;">{COMPANY_INFO['email']}</a>
            </div>
        </div>
        
        <!-- Footer -->
        <div class="email-footer">
            <div class="footer-contact">
                <strong>{COMPANY_INFO['name']}</strong>
            </div>
            
            <div class="footer-contact">
                📧 <a href="mailto:{COMPANY_INFO['email']}">{COMPANY_INFO['email']}</a><br>
                🌐 <a href="https://{COMPANY_INFO['website']}" target="_blank">{COMPANY_INFO['website']}</a>
            </div>
            
            <div class="footer-divider"></div>
            
            <div class="footer-bottom">
                <p>This email and any attachments are confidential and intended for the named recipient(s) only.</p>
                <p>© {datetime.now().year} {COMPANY_INFO['name']}. All rights reserved.</p>
            </div>
        </div>
    </div>
</body>
</html>
        """
        
        # Create plain text version
        text_body = f"""
TRISTONE CONSTRUCTION SERVICES
================================

Hello,

You have requested to reset your password. Use the OTP (One-Time Password) below to proceed:

OTP CODE: {otp_code}

This code expires in 15 minutes.

SECURITY NOTICE:
Never share this code with anyone. {COMPANY_INFO['name']} staff will never ask for your OTP.

If you did not request a password reset, please ignore this email and your account will remain secure.

---

Questions? Contact Support
Email: {COMPANY_INFO['email']}
Website: {COMPANY_INFO['website']}

---

© {datetime.now().year} {COMPANY_INFO['name']}. All rights reserved.
This email is confidential and intended for the named recipient(s) only.
        """
        
        # Create message with proper encoding
        msg = Message(
            subject=subject,
            recipients=[recipient_email],
            html=html_body,
            body=text_body,
            charset='utf-8'
        )
        
        # Send email using Flask-Mail
        mail.send(msg)
        
        return {
            'success': True,
            'message': f'OTP sent successfully to {recipient_email}'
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
