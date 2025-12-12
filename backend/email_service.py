"""
Email Service for Tristone Construction Services
Uses SendGrid API for sending emails directly
"""

import os
import traceback
from sendgrid import SendGridAPIClient
from sendgrid.helpers.mail import Mail, Email, To, Content
from dotenv import load_dotenv

load_dotenv()

# SendGrid configuration
SENDGRID_API_KEY = os.getenv('SENDGRID_API_KEY', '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')

# Company information
COMPANY_INFO = {
    'name': 'Tristone Construction Services',
    'email': os.getenv('EMAIL_USER', 'tristoneconstructionserv@gmail.com'),
    'phone': os.getenv('COMPANY_PHONE', ''),
    'website': os.getenv('COMPANY_WEBSITE', 'www.tristoneconstructionservices.com')
}

def send_reply_email(mail, recipient_email: str, recipient_name: str, message_body: str, service_type: str) -> dict:
    """
    Send a professional reply email to a contact using SendGrid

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

        # Create SendGrid mail object
        from_email = Email(COMPANY_INFO['email'])
        to_email = To(recipient_email)
        subject = f"Re: Your {service_type} Inquiry - Tristone Construction Services"

        # Create professional HTML email content
        html_content = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Reply from Tristone Construction Services</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: linear-gradient(135deg, #FA5426, #E94A1F); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
                <h1 style="color: white; margin: 0; font-size: 24px;">Tristone Construction Services</h1>
                <p style="color: white; margin: 5px 0 0 0; opacity: 0.9;">Professional Construction Solutions</p>
            </div>

            <div style="background: white; border: 1px solid #ddd; border-radius: 0 0 10px 10px; padding: 30px;">
                <h2 style="color: #FA5426; margin-top: 0;">Hello {recipient_name},</h2>

                <p>Thank you for your interest in our <strong>{service_type}</strong> services. We've received your inquiry and wanted to respond personally.</p>

                <div style="background: #f8f9fa; padding: 20px; border-left: 4px solid #FA5426; margin: 20px 0;">
                    <h3 style="margin-top: 0; color: #FA5426;">Our Response:</h3>
                    <p style="margin-bottom: 0; white-space: pre-line;">{message_body}</p>
                </div>

                <p>If you have any questions or would like to discuss your project in more detail, please don't hesitate to contact us:</p>

                <div style="background: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0;">
                    <p style="margin: 5px 0;"><strong>Email:</strong> {COMPANY_INFO['email']}</p>
                    {f"<p style='margin: 5px 0;'><strong>Phone:</strong> {COMPANY_INFO['phone']}</p>" if COMPANY_INFO['phone'] else ""}
                    <p style="margin: 5px 0;"><strong>Website:</strong> <a href="https://{COMPANY_INFO['website']}" style="color: #FA5426;">{COMPANY_INFO['website']}</a></p>
                </div>

                <p>We look forward to working with you on your construction project!</p>

                <p style="margin-bottom: 30px;">Best regards,<br>
                <strong>The Tristone Construction Services Team</strong></p>

                <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">

                <p style="font-size: 12px; color: #666; text-align: center;">
                    This email was sent to {recipient_email} as a response to your inquiry about {service_type}.
                    If you no longer wish to receive these emails, please contact us directly.
                </p>
            </div>
        </body>
        </html>
        """

        content = Content("text/html", html_content)
        mail = Mail(from_email, to_email, subject, content)

        # Send email using SendGrid
        sg = SendGridAPIClient(SENDGRID_API_KEY)
        response = sg.send(mail)

        if response.status_code in [200, 201, 202]:
            print(f"[EMAIL SENT] Reply email sent to {recipient_email}")
            return {
                'success': True,
                'message': f'Email sent successfully to {recipient_email}'
            }
        else:
            print(f"[EMAIL ERROR] SendGrid error: {response.status_code} - {response.body}")
            return {
                'success': False,
                'message': f'Failed to send email: SendGrid error {response.status_code}'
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
    Send an OTP (One-Time Password) email for password reset using SendGrid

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

        # Create SendGrid mail object
        from_email = Email(COMPANY_INFO['email'])
        to_email = To(recipient_email)
        subject = "Your OTP Code - Tristone Construction Services"

        # Create professional HTML email content for OTP
        html_content = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>OTP Code - Tristone Construction Services</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: linear-gradient(135deg, #FA5426, #E94A1F); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
                <h1 style="color: white; margin: 0; font-size: 24px;">Tristone Construction Services</h1>
                <p style="color: white; margin: 5px 0 0 0; opacity: 0.9;">Password Reset Verification</p>
            </div>

            <div style="background: white; border: 1px solid #ddd; border-radius: 0 0 10px 10px; padding: 30px; text-align: center;">
                <h2 style="color: #FA5426; margin-top: 0;">Password Reset Code</h2>

                <p>We received a request to reset your password for your Tristone Construction Services account.</p>

                <div style="background: #f8f9fa; border: 2px solid #FA5426; border-radius: 10px; padding: 20px; margin: 30px 0; display: inline-block;">
                    <h1 style="color: #FA5426; font-size: 32px; margin: 0; letter-spacing: 5px; font-family: 'Courier New', monospace;">{otp_code}</h1>
                </div>

                <p><strong>This code will expire in 10 minutes.</strong></p>

                <p>If you didn't request a password reset, please ignore this email. Your password will remain unchanged.</p>

                <div style="background: #fff3cd; border: 1px solid #ffeaa7; border-radius: 5px; padding: 15px; margin: 20px 0;">
                    <p style="margin: 0; color: #856404;"><strong>Security Notice:</strong> Never share this code with anyone. Our team will never ask for your OTP code.</p>
                </div>

                <p>For security reasons, this code can only be used once and will become invalid after use.</p>

                <p style="margin-bottom: 30px;">If you have any questions, please contact our support team.</p>

                <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">

                <p style="font-size: 12px; color: #666;">
                    This email was sent to {recipient_email} in response to a password reset request.
                    If you no longer wish to receive these emails, please contact us directly.
                </p>
            </div>
        </body>
        </html>
        """

        content = Content("text/html", html_content)
        mail = Mail(from_email, to_email, subject, content)

        # Send email using SendGrid
        sg = SendGridAPIClient(SENDGRID_API_KEY)
        response = sg.send(mail)

        if response.status_code in [200, 201, 202]:
            print(f"[OTP EMAIL SENT] OTP sent to {recipient_email}")
            return {
                'success': True,
                'message': 'OTP email sent successfully'
            }
        else:
            print(f"[OTP EMAIL ERROR] SendGrid error: {response.status_code} - {response.body}")
            return {
                'success': False,
                'message': f'Failed to send OTP email: SendGrid error {response.status_code}'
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
    Verify SendGrid email configuration

    Returns:
        Dictionary with success status and message
    """
    try:
        # Test SendGrid API key by attempting to get account info
        sg = SendGridAPIClient(SENDGRID_API_KEY)

        # Try to get user profile to verify API key
        response = sg.client.user.profile.get()

        if response.status_code == 200:
            return {
                'success': True,
                'message': 'SendGrid configuration verified successfully',
                'from_email': COMPANY_INFO['email']
            }
        else:
            return {
                'success': False,
                'message': f'SendGrid API key verification failed: {response.status_code}'
            }

    except Exception as e:
        print(f"[EMAIL CONFIG ERROR] {str(e)}")
        return {
            'success': False,
            'message': f'Could not verify SendGrid configuration: {str(e)}'
        }

