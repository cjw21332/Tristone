/**
 * Professional Email Template Generator for Tristone Construction Services
 */

interface EmailTemplateData {
  recipientName: string;
  recipientEmail: string;
  serviceType: string;
  messageBody: string;
  senderName?: string;
}

const COMPANY_NAME = 'Tristone Construction Services';
const COMPANY_EMAIL = 'tristoneconstructionserv@gmail.com';
const COMPANY_PHONE = '+1 (555) 123-4567';
const COMPANY_WEBSITE = 'www.tristoneconstructionservices.com';

export const generateEmailHTML = (data: EmailTemplateData): string => {
  const currentYear = new Date().getFullYear();
  const formattedDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Reply from ${COMPANY_NAME}</title>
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
            background: linear-gradient(135deg, #FA5426 0%, #E94A1F 100%);
            padding: 40px 30px;
            text-align: center;
            color: #ffffff;
        }
        
        .company-logo {
            font-size: 28px;
            font-weight: bold;
            margin-bottom: 10px;
            letter-spacing: 0.5px;
        }
        
        .company-tagline {
            font-size: 14px;
            opacity: 0.9;
            font-weight: 300;
            letter-spacing: 1px;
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
        
        .social-links {
            margin-top: 15px;
        }
        
        .social-links a {
            display: inline-block;
            width: 32px;
            height: 32px;
            line-height: 32px;
            text-align: center;
            background-color: #FA5426;
            color: #ffffff;
            border-radius: 4px;
            text-decoration: none;
            margin: 0 4px;
            font-weight: bold;
        }
        
        .social-links a:hover {
            background-color: #E94A1F;
        }
        
        .cta-button {
            display: inline-block;
            background-color: #FA5426;
            color: #ffffff;
            padding: 12px 30px;
            text-decoration: none;
            border-radius: 4px;
            font-weight: 600;
            margin: 20px 0;
            transition: background-color 0.3s ease;
        }
        
        .cta-button:hover {
            background-color: #E94A1F;
        }
        
        @media (max-width: 600px) {
            .email-wrapper {
                margin: 0;
                border-radius: 0;
            }
            
            .email-header {
                padding: 30px 20px;
            }
            
            .email-content {
                padding: 25px 20px;
            }
            
            .email-footer {
                padding: 20px;
            }
        }
    </style>
</head>
<body>
    <div class="email-wrapper">
        <!-- Header -->
        <div class="email-header">
            <div class="company-logo">TRISTONE</div>
            <div class="company-tagline">Construction Services</div>
        </div>
        
        <!-- Main Content -->
        <div class="email-content">
            <div class="greeting">Dear ${data.recipientName},</div>
            
            <div class="message-body">${data.messageBody}</div>
            
            <div class="service-highlight">
                <strong>Service Type:</strong> ${data.serviceType}
            </div>
            
            <p>We appreciate your interest in our services and look forward to working with you on this project.</p>
            
            <p>If you have any questions or need additional information, please don't hesitate to contact us.</p>
            
            <div class="divider"></div>
            
            <!-- Signature -->
            <div class="signature">
                <div class="signature-name">Best regards,</div>
                <p style="margin: 10px 0 0 0;">
                    The ${COMPANY_NAME} Team
                </p>
            </div>
        </div>
        
        <!-- Footer -->
        <div class="email-footer">
            <div class="footer-contact">
                <strong>${COMPANY_NAME}</strong>
            </div>
            
            <div class="footer-contact">
                📧 <a href="mailto:${COMPANY_EMAIL}">${COMPANY_EMAIL}</a><br>
                📞 <a href="tel:${COMPANY_PHONE}">${COMPANY_PHONE}</a><br>
                🌐 <a href="https://${COMPANY_WEBSITE}" target="_blank">${COMPANY_WEBSITE}</a>
            </div>
            
            <div class="footer-divider"></div>
            
            <div class="footer-bottom">
                <p>This email and any attachments are confidential and intended for the named recipient(s) only.</p>
                <p>© ${currentYear} ${COMPANY_NAME}. All rights reserved.</p>
                <p>Sent on ${formattedDate}</p>
            </div>
        </div>
    </div>
</body>
</html>
  `;
};

/**
 * Generate plain text version of the email
 */
export const generateEmailText = (data: EmailTemplateData): string => {
  const currentYear = new Date().getFullYear();
  
  return `
${COMPANY_NAME}
Construction Services

---

Dear ${data.recipientName},

${data.messageBody}

Service Type: ${data.serviceType}

We appreciate your interest in our services and look forward to working with you on this project.

If you have any questions or need additional information, please don't hesitate to contact us.

---

Best regards,
The ${COMPANY_NAME} Team

Contact Information:
Email: ${COMPANY_EMAIL}
Phone: ${COMPANY_PHONE}
Website: ${COMPANY_WEBSITE}

---

© ${currentYear} ${COMPANY_NAME}. All rights reserved.
This email is confidential and intended for the named recipient(s) only.
  `;
};

export default {
  generateEmailHTML,
  generateEmailText,
  COMPANY_NAME,
  COMPANY_EMAIL,
  COMPANY_PHONE,
  COMPANY_WEBSITE
};
