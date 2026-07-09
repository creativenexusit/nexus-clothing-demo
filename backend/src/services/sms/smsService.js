const logger = require('../../utils/logger');

/**
 * Send SMS via configured gateway.
 * Currently supports BulkSMSBD. Extend for Twilio, etc.
 */
const sendSMS = async (phone, message) => {
  if (!process.env.SMS_API_KEY) {
    logger.warn('SMS gateway not configured — skipping SMS send');
    return { success: false, reason: 'No SMS gateway configured' };
  }

  try {
    // BulkSMSBD example (replace with your actual SMS gateway)
    const response = await fetch('https://bulksmsbd.net/api/smsapi', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        api_key: process.env.SMS_API_KEY,
        senderid: process.env.SMS_SENDER_ID || 'SmartCloth',
        number: phone,
        message,
      }),
    });
    const data = await response.json();
    logger.info(`SMS sent to ${phone}: ${JSON.stringify(data)}`);
    return { success: true, data };
  } catch (err) {
    logger.error(`SMS send error: ${err.message}`);
    throw err;
  }
};

module.exports = { sendSMS };
