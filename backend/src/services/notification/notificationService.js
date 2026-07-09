const Notification = require('../../models/Notification');
const logger = require('../../utils/logger');

/**
 * Create an in-app notification
 */
const createNotification = async ({ userId, type, title, message, data = {} }) => {
  try {
    await Notification.create({
      user: userId || null,
      type,
      title,
      message,
      data,
      channel: 'in_app',
      sentAt: new Date(),
      deliveryStatus: 'sent',
    });
  } catch (err) {
    logger.error(`Notification create error: ${err.message}`);
  }
};

/**
 * Send notification via multiple channels
 */
const sendMultiChannelNotification = async ({ userId, type, title, message, data, channels = ['in_app'] }) => {
  const promises = channels.map(async (channel) => {
    if (channel === 'in_app') {
      await createNotification({ userId, type, title, message, data });
    }
    // SMS and email handled separately by their services
  });
  await Promise.allSettled(promises);
};

module.exports = { createNotification, sendMultiChannelNotification };
