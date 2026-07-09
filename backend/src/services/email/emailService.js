const nodemailer = require('nodemailer');
const logger = require('../../utils/logger');

let transporter = null;

const getTransporter = () => {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: process.env.SMTP_PORT === '465',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }
  return transporter;
};

/**
 * Send a plain or HTML email
 */
const sendEmail = async ({ to, subject, text, html, attachments = [] }) => {
  if (!process.env.SMTP_USER) {
    logger.warn('Email (SMTP) not configured — skipping email send');
    return { success: false, reason: 'No SMTP configured' };
  }

  try {
    const info = await getTransporter().sendMail({
      from: process.env.EMAIL_FROM || 'SmartClothing <noreply@smartclothing.com>',
      to,
      subject,
      text,
      html,
      attachments,
    });
    logger.info(`Email sent to ${to}: ${info.messageId}`);
    return { success: true, messageId: info.messageId };
  } catch (err) {
    logger.error(`Email send error: ${err.message}`);
    throw err;
  }
};

/**
 * Send order confirmation email
 */
const sendOrderConfirmationEmail = async (user, order) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Order Confirmed! 🎉</h2>
      <p>Hi ${user.name},</p>
      <p>Your order <strong>${order.orderNumber}</strong> has been placed successfully.</p>
      <p>Total: <strong>৳${order.totalAmount}</strong></p>
      <p>Payment: <strong>${order.paymentMethod.toUpperCase()}</strong></p>
      <p>We'll notify you when your order is shipped.</p>
      <hr/>
      <small>Smart Clothing — Premium Fashion</small>
    </div>
  `;
  return sendEmail({ to: user.email, subject: `Order Confirmed — ${order.orderNumber}`, html });
};

module.exports = { sendEmail, sendOrderConfirmationEmail };
