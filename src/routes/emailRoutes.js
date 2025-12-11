/**
 * Email API Routes
 * Handles all email sending endpoints for the application
 */

import express from 'express';
import { sendReplyEmail, sendOTPEmail, verifyEmailConfiguration } from '../services/emailService.js';

const router = express.Router();

/**
 * POST /api/email/send-reply
 * Send a reply email to a contact
 * Body: { recipientEmail, recipientName, messageBody, serviceType }
 */
router.post('/send-reply', async (req, res) => {
  try {
    const { recipientEmail, recipientName, messageBody, serviceType } = req.body;

    // Validate required fields
    if (!recipientEmail || !recipientName || !messageBody) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: recipientEmail, recipientName, or messageBody'
      });
    }

    const result = await sendReplyEmail(
      recipientEmail,
      recipientName,
      messageBody,
      serviceType || 'General Inquiry'
    );

    const statusCode = result.success ? 200 : 500;
    return res.status(statusCode).json(result);
  } catch (error) {
    console.error('[API ERROR] /send-reply:', error);
    return res.status(500).json({
      success: false,
      message: `An error occurred: ${error.message}`
    });
  }
});

/**
 * POST /api/email/send-otp
 * Send an OTP email for password reset
 * Body: { recipientEmail, otpCode }
 */
router.post('/send-otp', async (req, res) => {
  try {
    const { recipientEmail, otpCode } = req.body;

    // Validate required fields
    if (!recipientEmail || !otpCode) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: recipientEmail or otpCode'
      });
    }

    const result = await sendOTPEmail(recipientEmail, otpCode);

    const statusCode = result.success ? 200 : 500;
    return res.status(statusCode).json(result);
  } catch (error) {
    console.error('[API ERROR] /send-otp:', error);
    return res.status(500).json({
      success: false,
      message: `An error occurred: ${error.message}`
    });
  }
});

/**
 * GET /api/email/verify-config
 * Verify email configuration
 */
router.get('/verify-config', async (req, res) => {
  try {
    const result = await verifyEmailConfiguration();
    const statusCode = result.success ? 200 : 500;
    return res.status(statusCode).json(result);
  } catch (error) {
    console.error('[API ERROR] /verify-config:', error);
    return res.status(500).json({
      success: false,
      message: `An error occurred: ${error.message}`
    });
  }
});

export default router;
