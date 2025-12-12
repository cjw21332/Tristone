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
  email: process.env.SENDGRID_FROM_EMAIL || process.env.EMAIL_USER || 'tristoneconstructionserv@gmail.com',
  phone: process.env.COMPANY_PHONE || '',
  website: process.env.COMPANY_WEBSITE || 'www.tristoneconstructionservices.com'
};

/**
 * Initialize nodemailer transporter
 */
let transporter = null;

function initializeTransporter() {
  if (transporter) return transporter;

  // Try SendGrid first
  const sendGridApiKey = process.env.SENDGRID_API_KEY;
  if (sendGridApiKey) {
    console.log('[EMAIL] Using SendGrid configuration');
    transporter = nodemailer.createTransport({
      host: 'smtp.sendgrid.net',
      port: 587,
      auth: {
        user: 'apikey',
        pass: sendGridApiKey
      }
    });
    return transporter;
  }

  // Fall back to Gmail
  const emailUser = process.env.EMAIL_USER;
  const emailPassword = process.env.EMAIL_PASSWORD;

  if (!emailUser || !emailPassword) {
    console.warn('[WARNING] Email credentials not configured');
    console.warn('Please set SENDGRID_API_KEY or EMAIL_USER and EMAIL_PASSWORD in .env file');
    return null;
  }

  console.log('[EMAIL] Using Gmail configuration');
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
        message: 'Email service is not properly configured. Please set SENDGRID_API_KEY or EMAIL_USER and EMAIL_PASSWORD in .env file.'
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
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        html, body {
            width: 100%;
            height: 100%;
        }
        
        body {
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
            background: linear-gradient(135deg, #f5f5f5 0%, #f9f9f9 100%);
            color: #1E1E1E;
            line-height: 1.6;
            padding: 20px 0;
        }
        
        .email-wrapper {
            background-color: #ffffff;
            max-width: 600px;
            margin: 0 auto;
            border-radius: 16px;
            overflow: hidden;
            box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
        }
        
        .email-header {
            background: linear-gradient(135deg, #FA5426 0%, #FF6B3D 50%, #FF8152 100%);
            padding: 60px 40px;
            text-align: center;
            position: relative;
            overflow: hidden;
        }
        
        .email-header::before {
            content: '';
            position: absolute;
            top: -40%;
            right: -20%;
            width: 400px;
            height: 400px;
            background: rgba(255, 255, 255, 0.15);
            border-radius: 50%;
        }
        
        .email-header::after {
            content: '';
            position: absolute;
            bottom: -40%;
            left: -10%;
            width: 300px;
            height: 300px;
            background: rgba(255, 255, 255, 0.1);
            border-radius: 50%;
        }
        
        .header-content {
            position: relative;
            z-index: 2;
        }
        
        .header-logo {
            color: #ffffff;
            font-size: 13px;
            font-weight: 700;
            letter-spacing: 3px;
            margin-bottom: 12px;
            text-transform: uppercase;
            opacity: 0.95;
        }
        
        .header-title {
            color: #ffffff;
            font-size: 32px;
            font-weight: 700;
            margin: 0 0 8px 0;
            letter-spacing: 0.5px;
        }
        
        .header-divider {
            width: 60px;
            height: 4px;
            background-color: rgba(255, 255, 255, 0.6);
            margin: 16px auto;
            border-radius: 2px;
        }
        
        .header-subtitle {
            color: rgba(255, 255, 255, 0.98);
            font-size: 14px;
            font-weight: 500;
            letter-spacing: 1.2px;
            text-transform: uppercase;
        }
        
        .email-content {
            padding: 50px 40px;
        }
        
        .content-section {
            margin-bottom: 28px;
        }
        
        .greeting {
            font-size: 20px;
            font-weight: 700;
            color: #1E1E1E;
            margin-bottom: 16px;
        }
        
        .message-body {
            font-size: 15px;
            color: #4B5563;
            white-space: pre-wrap;
            word-wrap: break-word;
            line-height: 1.8;
            padding: 24px;
            background: linear-gradient(135deg, #FFF5F2 0%, #FFF9F7 100%);
            border-left: 5px solid #FA5426;
            border-radius: 8px;
            margin: 24px 0;
        }
        
        .service-highlight {
            background: linear-gradient(135deg, #FFF5F2 0%, #FFF9F7 100%);
            border-left: 5px solid #FA5426;
            padding: 22px 24px;
            margin: 24px 0;
            border-radius: 8px;
            font-size: 15px;
            color: #4B5563;
        }
        
        .service-highlight strong {
            color: #FA5426;
            display: block;
            margin-bottom: 8px;
            font-size: 16px;
        }
        
        .content-text {
            font-size: 15px;
            color: #4B5563;
            margin: 15px 0;
            line-height: 1.8;
        }
        
        .divider {
            height: 2px;
            background: linear-gradient(to right, transparent, #e5e7eb, transparent);
            margin: 36px 0;
        }
        
        .signature {
            margin-top: 28px;
            font-size: 15px;
            color: #1E1E1E;
        }
        
        .signature-name {
            font-weight: 700;
            color: #1E1E1E;
            margin-bottom: 8px;
            font-size: 16px;
        }
        
        .signature-team {
            font-size: 14px;
            color: #6B7280;
            margin: 0;
        }
        
        .email-footer {
            background: linear-gradient(135deg, #f8f9fa 0%, #f3f4f6 100%);
            padding: 40px;
            border-top: 1px solid #e5e7eb;
            font-size: 13px;
            color: #6B7280;
        }
        
        .footer-header {
            font-weight: 700;
            color: #1E1E1E;
            margin-bottom: 14px;
            font-size: 14px;
        }
        
        .footer-contact {
            margin-bottom: 14px;
            line-height: 1.7;
        }
        
        .footer-contact strong {
            color: #1E1E1E;
        }
        
        .footer-contact a {
            color: #FA5426;
            text-decoration: none;
            font-weight: 600;
            transition: color 0.2s ease;
        }
        
        .footer-contact a:hover {
            color: #E94A1F;
            text-decoration: underline;
        }
        
        .footer-divider {
            height: 1px;
            background-color: #e5e7eb;
            margin: 18px 0;
        }
        
        .footer-bottom {
            font-size: 12px;
            color: #9CA3AF;
            line-height: 1.7;
        }
        
        .footer-bottom p {
            margin: 8px 0;
        }
        
        .accent-orange {
            color: #FA5426;
            font-weight: 600;
        }
        
        @media (max-width: 600px) {
            .email-header {
                padding: 40px 24px;
            }
            
            .header-title {
                font-size: 26px;
            }
            
            .email-content {
                padding: 32px 24px;
            }
            
            .message-body {
                padding: 18px;
            }
            
            .service-highlight {
                padding: 18px;
            }
            
            .email-footer {
                padding: 28px 24px;
            }
        }
    </style>
</head>
<body>
    <div class="email-wrapper">
        <!-- Professional Header -->
        <div class="email-header">
            <div class="header-content">
                <div class="header-logo">🏗️ Tristone</div>
                <h1 class="header-title">Construction Services</h1>
                <div class="header-divider"></div>
                <p class="header-subtitle">Professional Building Solutions</p>
            </div>
        </div>
        
        <!-- Main Content -->
        <div class="email-content">
            <div class="greeting">Hello ${recipientName},</div>
            
            <div class="content-section">
                <p class="content-text">Thank you for reaching out to us! We're excited to assist you with your construction needs. Here's our response to your inquiry:</p>
            </div>
            
            <div class="message-body">${messageBody}</div>
            
            <div class="service-highlight">
                <strong>📋 ${serviceType}</strong>
                We specialize in providing top-quality construction services to meet your project requirements and exceed your expectations.
            </div>
            
            <div class="content-section">
                <p class="content-text">We truly appreciate your interest in <span class="accent-orange">Tristone Construction Services</span> and look forward to the opportunity to work with you on this exciting project.</p>
                
                <p class="content-text">Should you have any questions, require clarification, or need additional information, please don't hesitate to reach out. We're here to help!</p>
            </div>
            
            <div class="divider"></div>
            
            <!-- Signature -->
            <div class="signature">
                <div class="signature-name">Best regards,</div>
                <p class="signature-team">The Tristone Construction Services Team</p>
            </div>
        </div>
        
        <!-- Footer -->
        <div class="email-footer">
            <div class="footer-header">📞 Get in Touch</div>
            
            <div class="footer-contact">
                <strong>Email:</strong><br>
                <a href="mailto:${COMPANY_INFO.email}">${COMPANY_INFO.email}</a>
            </div>
            
            <div class="footer-contact">
                <strong>Website:</strong><br>
                <a href="https://${COMPANY_INFO.website}" target="_blank">${COMPANY_INFO.website}</a>
            </div>
            
            <div class="footer-divider"></div>
            
            <div class="footer-bottom">
                <p>© ${new Date().getFullYear()} Tristone Construction Services. All rights reserved.</p>
                <p>This email and any attachments are confidential and intended solely for the named recipient(s). If you received this in error, please notify us immediately.</p>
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
        message: 'Email service is not properly configured. Please set SENDGRID_API_KEY or EMAIL_USER and EMAIL_PASSWORD in .env file.'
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
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        html, body {
            width: 100%;
            height: 100%;
        }
        
        body {
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
            background: linear-gradient(135deg, #f5f5f5 0%, #f9f9f9 100%);
            color: #1E1E1E;
            line-height: 1.6;
            padding: 20px 0;
        }
        
        .email-wrapper {
            background-color: #ffffff;
            max-width: 600px;
            margin: 0 auto;
            border-radius: 16px;
            overflow: hidden;
            box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
        }
        
        .email-header {
            background: linear-gradient(135deg, #FA5426 0%, #FF6B3D 50%, #FF8152 100%);
            padding: 60px 40px;
            text-align: center;
            position: relative;
            overflow: hidden;
        }
        
        .email-header::before {
            content: '';
            position: absolute;
            top: -40%;
            right: -20%;
            width: 400px;
            height: 400px;
            background: rgba(255, 255, 255, 0.15);
            border-radius: 50%;
        }
        
        .email-header::after {
            content: '';
            position: absolute;
            bottom: -40%;
            left: -10%;
            width: 300px;
            height: 300px;
            background: rgba(255, 255, 255, 0.1);
            border-radius: 50%;
        }
        
        .header-content {
            position: relative;
            z-index: 2;
        }
        
        .header-logo {
            color: #ffffff;
            font-size: 13px;
            font-weight: 700;
            letter-spacing: 3px;
            margin-bottom: 12px;
            text-transform: uppercase;
            opacity: 0.95;
        }
        
        .header-title {
            color: #ffffff;
            font-size: 32px;
            font-weight: 700;
            margin: 0 0 8px 0;
            letter-spacing: 0.5px;
        }
        
        .header-divider {
            width: 60px;
            height: 4px;
            background-color: rgba(255, 255, 255, 0.6);
            margin: 16px auto;
            border-radius: 2px;
        }
        
        .header-subtitle {
            color: rgba(255, 255, 255, 0.98);
            font-size: 14px;
            font-weight: 500;
            letter-spacing: 1.2px;
            text-transform: uppercase;
        }
        
        .email-content {
            padding: 50px 40px;
        }
        
        .content-section {
            margin-bottom: 28px;
        }
        
        .greeting {
            font-size: 20px;
            font-weight: 700;
            color: #1E1E1E;
            margin-bottom: 16px;
        }
        
        .content-text {
            font-size: 15px;
            color: #4B5563;
            margin: 15px 0;
            line-height: 1.8;
        }
        
        .otp-container {
            background: linear-gradient(135deg, #FFF5F2 0%, #FFF9F7 100%);
            border: 2px solid #FA5426;
            border-radius: 14px;
            padding: 40px 30px;
            text-align: center;
            margin: 40px 0;
            position: relative;
        }
        
        .otp-icon {
            font-size: 48px;
            display: block;
            margin-bottom: 16px;
        }
        
        .otp-label {
            font-size: 11px;
            color: #6B7280;
            text-transform: uppercase;
            letter-spacing: 2px;
            margin-bottom: 14px;
            font-weight: 700;
        }
        
        .otp-code {
            font-size: 56px;
            font-weight: 800;
            color: #FA5426;
            letter-spacing: 14px;
            margin: 18px 0;
            font-family: 'Courier New', 'Monaco', 'Courier', monospace;
            background-color: rgba(255, 255, 255, 0.7);
            padding: 20px 15px;
            border-radius: 10px;
            word-break: break-all;
        }
        
        .otp-expiry {
            font-size: 14px;
            color: #FA5426;
            margin-top: 14px;
            font-weight: 600;
        }
        
        .warning-box {
            background: linear-gradient(135deg, #FFF4F1 0%, #FFF0EB 100%);
            border-left: 5px solid #FA5426;
            padding: 20px 22px;
            margin: 30px 0;
            border-radius: 8px;
            font-size: 14px;
            color: #4B5563;
        }
        
        .warning-title {
            color: #FA5426;
            font-weight: 700;
            margin-bottom: 8px;
            font-size: 15px;
        }
        
        .warning-box p {
            margin: 0;
            line-height: 1.7;
        }
        
        .divider {
            height: 2px;
            background: linear-gradient(to right, transparent, #e5e7eb, transparent);
            margin: 36px 0;
        }
        
        .steps-list {
            font-size: 15px;
            color: #4B5563;
            line-height: 1.9;
            margin: 24px 0;
        }
        
        .steps-list ol {
            margin-left: 24px;
            padding: 0;
        }
        
        .steps-list li {
            margin-bottom: 12px;
        }
        
        .steps-list strong {
            color: #1E1E1E;
            font-weight: 600;
        }
        
        .email-footer {
            background: linear-gradient(135deg, #f8f9fa 0%, #f3f4f6 100%);
            padding: 40px;
            border-top: 1px solid #e5e7eb;
            font-size: 13px;
            color: #6B7280;
        }
        
        .footer-header {
            font-weight: 700;
            color: #1E1E1E;
            margin-bottom: 14px;
            font-size: 14px;
        }
        
        .footer-contact {
            margin-bottom: 14px;
            line-height: 1.7;
        }
        
        .footer-contact strong {
            color: #1E1E1E;
        }
        
        .footer-contact a {
            color: #FA5426;
            text-decoration: none;
            font-weight: 600;
            transition: color 0.2s ease;
        }
        
        .footer-contact a:hover {
            color: #E94A1F;
            text-decoration: underline;
        }
        
        .footer-divider {
            height: 1px;
            background-color: #e5e7eb;
            margin: 18px 0;
        }
        
        .footer-bottom {
            font-size: 12px;
            color: #9CA3AF;
            line-height: 1.7;
        }
        
        .footer-bottom p {
            margin: 8px 0;
        }
        
        @media (max-width: 600px) {
            .email-header {
                padding: 40px 24px;
            }
            
            .header-title {
                font-size: 26px;
            }
            
            .email-content {
                padding: 32px 24px;
            }
            
            .otp-code {
                font-size: 44px;
                letter-spacing: 10px;
            }
            
            .email-footer {
                padding: 28px 24px;
            }
        }
    </style>
</head>
<body>
    <div class="email-wrapper">
        <!-- Professional Header -->
        <div class="email-header">
            <div class="header-content">
                <div class="header-logo">🏗️ Tristone</div>
                <h1 class="header-title">Construction Services</h1>
                <div class="header-divider"></div>
                <p class="header-subtitle">Account Security</p>
            </div>
        </div>
        
        <!-- Main Content -->
        <div class="email-content">
            <div class="greeting">Password Reset Request</div>
            
            <div class="content-section">
                <p class="content-text">We received a request to reset your password for your Tristone Construction Services account. Your one-time password (OTP) is provided below.</p>
            </div>
            
            <!-- OTP Container -->
            <div class="otp-container">
                <div class="otp-icon">🔐</div>
                <div class="otp-label">Your One-Time Password</div>
                <div class="otp-code">${otpCode}</div>
                <div class="otp-expiry">⏱️ Valid for 15 minutes only</div>
            </div>
            
            <!-- Warning Box -->
            <div class="warning-box">
                <div class="warning-title">🔒 Security Notice</div>
                <p>If you did not request a password reset, <strong>ignore this email immediately</strong> and contact our support team. Never share your OTP with anyone.</p>
            </div>
            
            <div class="content-section">
                <p class="content-text" style="font-weight: 600; color: #1E1E1E;">How to reset your password:</p>
                <div class="steps-list">
                    <ol>
                        <li>Visit the <strong>password reset page</strong> on our website</li>
                        <li>Enter your <strong>registered email address</strong></li>
                        <li>Enter the <strong>OTP code</strong> shown in the box above</li>
                        <li>Create a <strong>new strong password</strong> with mix of characters</li>
                        <li><strong>Confirm and save</strong> your new password</li>
                    </ol>
                </div>
            </div>
            
            <div class="divider"></div>
            
            <div class="content-section">
                <p class="content-text">
                    <strong style="color: #1E1E1E;">Need help?</strong><br>
                    Contact our support team at <a href="mailto:${COMPANY_INFO.email}" style="color: #FA5426; text-decoration: none; font-weight: 600;">${COMPANY_INFO.email}</a>
                </p>
            </div>
        </div>
        
        <!-- Footer -->
        <div class="email-footer">
            <div class="footer-header">📞 Get in Touch</div>
            
            <div class="footer-contact">
                <strong>Email:</strong><br>
                <a href="mailto:${COMPANY_INFO.email}">${COMPANY_INFO.email}</a>
            </div>
            
            <div class="footer-contact">
                <strong>Website:</strong><br>
                <a href="https://${COMPANY_INFO.website}" target="_blank">${COMPANY_INFO.website}</a>
            </div>
            
            <div class="footer-divider"></div>
            
            <div class="footer-bottom">
                <p>© ${new Date().getFullYear()} Tristone Construction Services. All rights reserved.</p>
                <p>This email contains sensitive information and is intended only for the named recipient. If received in error, please delete immediately.</p>
            </div>
        </div>
    </div>
</body>
</html>
    `;

    // Create plain text version
    const textBody = `
TRISTONE CONSTRUCTION SERVICES
PASSWORD RESET OTP
========================================

Password Reset Request

We received a request to reset your password for your Tristone Construction Services account. Your one-time password (OTP) is provided below.

YOUR ONE-TIME PASSWORD (OTP):
${otpCode}

⏱️  Valid for 15 minutes only

SECURITY NOTICE:
If you did not request a password reset, ignore this email immediately and contact our support team. Never share your OTP with anyone.

HOW TO RESET YOUR PASSWORD:
1. Visit the password reset page on our website
2. Enter your registered email address
3. Enter the OTP code shown above
4. Create a new strong password
5. Confirm and save your new password

NEED HELP?
Contact our support team at: ${COMPANY_INFO.email}

---

© ${new Date().getFullYear()} Tristone Construction Services. All rights reserved.
This email contains sensitive information and is intended only for the named recipient.
If received in error, please delete immediately and notify us.

Website: ${COMPANY_INFO.website}
Email: ${COMPANY_INFO.email}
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
