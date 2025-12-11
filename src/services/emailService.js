/**
 * Email Service using Nodemailer
 * Handles all email sending functionality for Tristone Construction Services
 */

import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

// Company information
const COMPANY_INFO = {
  name: 'Tristone Construction Services',
  email: process.env.EMAIL_USER || 'tristoneconstructionserv@gmail.com',
  phone: process.env.COMPANY_PHONE || '',
  website: process.env.COMPANY_WEBSITE || 'www.tristoneconstructionservices.com'
};

/**
 * Initialize nodemailer transporter
 */
let transporter = null;

function initializeTransporter() {
  if (transporter) return transporter;

  const emailUser = process.env.EMAIL_USER;
  const emailPassword = process.env.EMAIL_PASSWORD;

  if (!emailUser || !emailPassword) {
    console.warn('[WARNING] Email credentials not configured');
    console.warn('Please set EMAIL_USER and EMAIL_PASSWORD in .env file');
    return null;
  }

  transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: emailUser,
      pass: emailPassword
    }
  });

  return transporter;
}

/**
 * Send a professional reply email to a contact
 */
export async function sendReplyEmail(
  recipientEmail,
  recipientName,
  messageBody,
  serviceType
) {
  try {
    // Validate inputs
    if (!recipientEmail || !recipientName || !messageBody) {
      return {
        success: false,
        message: 'Missing required fields: email, name, or message'
      };
    }

    // Validate email format
    if (!recipientEmail.includes('@') || !recipientEmail.includes('.')) {
      return {
        success: false,
        message: 'Invalid email address'
      };
    }

    // Initialize transporter if needed
    const mail = initializeTransporter();
    if (!mail) {
      return {
        success: false,
        message: 'Email service is not properly configured. Please set EMAIL_USER and EMAIL_PASSWORD in .env file.'
      };
    }

    const subject = `Re: ${serviceType} - ${COMPANY_INFO.name}`;

    // Create HTML email body with professional template
    const htmlBody = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Reply from ${COMPANY_INFO.name}</title>
    <style>
        body {
            margin: 0;
            padding: 0;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background-color: #f5f5f5;
        }
        
        .email-wrapper {
            background-color: #ffffff;
            max-width: 600px;
            margin: 20px auto;
            border: 1px solid #e0e0e0;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        
        .email-header {
            background: linear-gradient(135deg, #FA5426 0%, #FF7A52 100%);
            padding: 40px 30px;
            text-align: center;
            border-bottom: none;
        }
        
        .header-title {
            color: #ffffff;
            font-size: 32px;
            font-weight: 700;
            margin: 0;
            letter-spacing: 0.5px;
            text-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        
        .header-subtitle {
            color: #ffffff;
            font-size: 14px;
            font-weight: 400;
            margin: 8px 0 0 0;
            opacity: 0.95;
            letter-spacing: 1px;
        }
        
        .header-divider {
            width: 60px;
            height: 3px;
            background-color: rgba(255, 255, 255, 0.4);
            margin: 15px auto 0;
            border-radius: 2px;
        }
        
        .email-content {
            padding: 40px 30px;
            color: #333333;
            line-height: 1.6;
        }
        
        .greeting {
            font-size: 16px;
            font-weight: 600;
            margin-bottom: 20px;
            color: #1F2937;
        }
        
        .message-body {
            font-size: 15px;
            color: #4B5563;
            margin-bottom: 30px;
            white-space: pre-wrap;
            word-wrap: break-word;
        }
        
        .service-highlight {
            background-color: #FFF4F1;
            border-left: 4px solid #FA5426;
            padding: 15px 20px;
            margin: 25px 0;
            border-radius: 4px;
            font-size: 14px;
            color: #4B5563;
        }
        
        .divider {
            height: 1px;
            background-color: #e0e0e0;
            margin: 30px 0;
        }
        
        .signature {
            margin-top: 30px;
            font-size: 15px;
            color: #1F2937;
        }
        
        .signature-name {
            font-weight: 600;
            margin-bottom: 8px;
        }
        
        .email-footer {
            background-color: #f8f9fa;
            padding: 30px;
            border-top: 1px solid #e0e0e0;
            font-size: 12px;
            color: #666666;
            text-align: center;
        }
        
        .footer-contact {
            margin-bottom: 15px;
        }
        
        .footer-contact a {
            color: #FA5426;
            text-decoration: none;
            margin: 0 8px;
        }
        
        .footer-contact a:hover {
            text-decoration: underline;
        }
        
        .footer-divider {
            height: 1px;
            background-color: #e0e0e0;
            margin: 15px 0;
        }
        
        .footer-bottom {
            font-size: 11px;
            color: #999999;
            margin-top: 15px;
        }
        
        .footer-bottom p {
            margin: 5px 0;
        }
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
            <div class="greeting">Dear ${recipientName},</div>
            
            <div class="message-body">${messageBody}</div>
            
            <div class="service-highlight">
                <strong>Service Type:</strong> ${serviceType}
            </div>
            
            <p>We appreciate your interest in our services and look forward to working with you on this project.</p>
            
            <p>If you have any questions or need additional information, please don't hesitate to contact us.</p>
            
            <div class="divider"></div>
            
            <!-- Signature -->
            <div class="signature">
                <div class="signature-name">Best regards,</div>
                <p style="margin: 10px 0 0 0;">
                    The ${COMPANY_INFO.name} Team
                </p>
            </div>
        </div>
        
        <!-- Footer -->
        <div class="email-footer">
            <div class="footer-contact">
                <strong>${COMPANY_INFO.name}</strong>
            </div>
            
            <div class="footer-contact">
                📧 <a href="mailto:${COMPANY_INFO.email}">${COMPANY_INFO.email}</a><br>
                🌐 <a href="https://${COMPANY_INFO.website}" target="_blank">${COMPANY_INFO.website}</a>
            </div>
            
            <div class="footer-divider"></div>
            
            <div class="footer-bottom">
                <p>This email and any attachments are confidential and intended for the named recipient(s) only.</p>
                <p>© ${new Date().getFullYear()} ${COMPANY_INFO.name}. All rights reserved.</p>
            </div>
        </div>
    </div>
</body>
</html>
    `;

    // Create plain text version
    const textBody = `
TRISTONE CONSTRUCTION SERVICES
================================

Dear ${recipientName},

${messageBody}

Service Type: ${serviceType}

We appreciate your interest in our services and look forward to working with you on this project.

If you have any questions or need additional information, please don't hesitate to contact us.

---

Best regards,
The ${COMPANY_INFO.name} Team

Contact Information:
Email: ${COMPANY_INFO.email}
Website: ${COMPANY_INFO.website}

---

© ${new Date().getFullYear()} ${COMPANY_INFO.name}. All rights reserved.
This email is confidential and intended for the named recipient(s) only.
    `;

    // Send email
    const info = await mail.sendMail({
      from: COMPANY_INFO.email,
      to: recipientEmail,
      subject: subject,
      text: textBody,
      html: htmlBody
    });

    console.log(`[EMAIL SENT] Message ID: ${info.messageId}`);

    return {
      success: true,
      message: `Email sent successfully to ${recipientEmail}`,
      messageId: info.messageId
    };
  } catch (error) {
    console.error('[EMAIL ERROR]', error);
    return {
      success: false,
      message: `Failed to send email: ${error.message}`
    };
  }
}

/**
 * Send an OTP (One-Time Password) email for password reset
 */
export async function sendOTPEmail(recipientEmail, otpCode) {
  try {
    // Validate inputs
    if (!recipientEmail || !otpCode) {
      return {
        success: false,
        message: 'Missing required fields: email or OTP code'
      };
    }

    // Validate email format
    if (!recipientEmail.includes('@') || !recipientEmail.includes('.')) {
      return {
        success: false,
        message: 'Invalid email address'
      };
    }

    // Initialize transporter if needed
    const mail = initializeTransporter();
    if (!mail) {
      return {
        success: false,
        message: 'Email service is not properly configured. Please set EMAIL_USER and EMAIL_PASSWORD in .env file.'
      };
    }

    const subject = `Your OTP for Password Reset - ${COMPANY_INFO.name}`;

    // Create HTML email body with professional template
    const htmlBody = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>OTP Verification - ${COMPANY_INFO.name}</title>
    <style>
        body {
            margin: 0;
            padding: 0;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background-color: #f5f5f5;
        }
        
        .email-wrapper {
            background-color: #ffffff;
            max-width: 600px;
            margin: 20px auto;
            border: 1px solid #e0e0e0;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        
        .email-header {
            background: linear-gradient(135deg, #FA5426 0%, #FF7A52 100%);
            padding: 40px 30px;
            text-align: center;
            border-bottom: none;
        }
        
        .header-title {
            color: #ffffff;
            font-size: 32px;
            font-weight: 700;
            margin: 0;
            letter-spacing: 0.5px;
            text-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        
        .header-subtitle {
            color: #ffffff;
            font-size: 14px;
            font-weight: 400;
            margin: 8px 0 0 0;
            opacity: 0.95;
            letter-spacing: 1px;
        }
        
        .header-divider {
            width: 60px;
            height: 3px;
            background-color: rgba(255, 255, 255, 0.4);
            margin: 15px auto 0;
            border-radius: 2px;
        }
        
        .email-content {
            padding: 40px 30px;
            color: #333333;
            line-height: 1.6;
        }
        
        .greeting {
            font-size: 16px;
            font-weight: 600;
            margin-bottom: 20px;
            color: #1F2937;
        }
        
        .otp-box {
            background: linear-gradient(135deg, #FFF4F1 0%, #FFE8E0 100%);
            border: 2px solid #FA5426;
            border-radius: 8px;
            padding: 25px;
            text-align: center;
            margin: 30px 0;
        }
        
        .otp-label {
            font-size: 12px;
            color: #666666;
            text-transform: uppercase;
            letter-spacing: 1px;
            margin-bottom: 10px;
        }
        
        .otp-code {
            font-size: 48px;
            font-weight: 700;
            color: #FA5426;
            letter-spacing: 8px;
            margin: 10px 0;
            font-family: 'Courier New', monospace;
        }
        
        .otp-expiry {
            font-size: 12px;
            color: #FF6B35;
            margin-top: 15px;
            font-weight: 600;
        }
        
        .warning-box {
            background-color: #FFF4F1;
            border-left: 4px solid #FA5426;
            padding: 15px 20px;
            margin: 25px 0;
            border-radius: 4px;
            font-size: 13px;
            color: #4B5563;
        }
        
        .divider {
            height: 1px;
            background-color: #e0e0e0;
            margin: 30px 0;
        }
        
        .email-footer {
            background-color: #f8f9fa;
            padding: 30px;
            border-top: 1px solid #e0e0e0;
            font-size: 12px;
            color: #666666;
            text-align: center;
        }
        
        .footer-contact {
            margin-bottom: 15px;
        }
        
        .footer-contact a {
            color: #FA5426;
            text-decoration: none;
            margin: 0 8px;
        }
        
        .footer-contact a:hover {
            text-decoration: underline;
        }
        
        .footer-divider {
            height: 1px;
            background-color: #e0e0e0;
            margin: 15px 0;
        }
        
        .footer-bottom {
            font-size: 11px;
            color: #999999;
            margin-top: 15px;
        }
        
        .footer-bottom p {
            margin: 5px 0;
        }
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
            <div class="greeting">Password Reset Request</div>
            
            <p>We received a request to reset your password for your ${COMPANY_INFO.name} account.</p>
            
            <p>Use the following One-Time Password (OTP) to reset your password. This code is valid for 10 minutes.</p>
            
            <!-- OTP Box -->
            <div class="otp-box">
                <div class="otp-label">Your OTP Code</div>
                <div class="otp-code">${otpCode}</div>
                <div class="otp-expiry">Valid for 10 minutes</div>
            </div>
            
            <div class="warning-box">
                <strong>⚠️ Security Notice:</strong> If you did not request this password reset, please ignore this email or contact support immediately.
            </div>
            
            <p>To reset your password:</p>
            <ol>
                <li>Go to the password reset page</li>
                <li>Enter your email address</li>
                <li>Enter the OTP code shown above</li>
                <li>Create a new password</li>
                <li>Confirm and save your new password</li>
            </ol>
            
            <div class="divider"></div>
            
            <p style="font-size: 13px; color: #666666;">
                <strong>Questions?</strong> Contact our support team at 
                <a href="mailto:${COMPANY_INFO.email}" style="color: #FA5426; text-decoration: none;">${COMPANY_INFO.email}</a>
            </p>
        </div>
        
        <!-- Footer -->
        <div class="email-footer">
            <div class="footer-contact">
                <strong>${COMPANY_INFO.name}</strong>
            </div>
            
            <div class="footer-contact">
                📧 <a href="mailto:${COMPANY_INFO.email}">${COMPANY_INFO.email}</a><br>
                🌐 <a href="https://${COMPANY_INFO.website}" target="_blank">${COMPANY_INFO.website}</a>
            </div>
            
            <div class="footer-divider"></div>
            
            <div class="footer-bottom">
                <p>This email and any attachments are confidential and intended for the named recipient(s) only.</p>
                <p>© ${new Date().getFullYear()} ${COMPANY_INFO.name}. All rights reserved.</p>
            </div>
        </div>
    </div>
</body>
</html>
    `;

    // Create plain text version
    const textBody = `
TRISTONE CONSTRUCTION SERVICES - PASSWORD RESET
================================================

We received a request to reset your password for your ${COMPANY_INFO.name} account.

Use the following One-Time Password (OTP) to reset your password. This code is valid for 10 minutes.

OTP CODE: ${otpCode}

If you did not request this password reset, please ignore this email or contact support immediately.

To reset your password:
1. Go to the password reset page
2. Enter your email address
3. Enter the OTP code shown above
4. Create a new password
5. Confirm and save your new password

Questions? Contact our support team at: ${COMPANY_INFO.email}

---

© ${new Date().getFullYear()} ${COMPANY_INFO.name}. All rights reserved.
This email is confidential and intended for the named recipient(s) only.
    `;

    // Send email
    const info = await mail.sendMail({
      from: COMPANY_INFO.email,
      to: recipientEmail,
      subject: subject,
      text: textBody,
      html: htmlBody
    });

    console.log(`[OTP EMAIL SENT] Message ID: ${info.messageId}`);

    return {
      success: true,
      message: 'OTP email sent successfully',
      messageId: info.messageId
    };
  } catch (error) {
    console.error('[OTP EMAIL ERROR]', error);
    return {
      success: false,
      message: `Failed to send OTP email: ${error.message}`
    };
  }
}

/**
 * Verify email configuration and test connection
 */
export async function verifyEmailConfiguration() {
  try {
    const mail = initializeTransporter();
    if (!mail) {
      return {
        success: false,
        message: 'Email service not configured'
      };
    }

    await mail.verify();
    console.log('[EMAIL CONFIG] Verification successful');
    return {
      success: true,
      message: 'Email configuration is valid'
    };
  } catch (error) {
    console.error('[EMAIL CONFIG ERROR]', error);
    return {
      success: false,
      message: `Email configuration verification failed: ${error.message}`
    };
  }
}
