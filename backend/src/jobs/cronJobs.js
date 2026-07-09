const cron = require('node-cron');
const logger = require('../utils/logger');

// ─── Abandoned Cart Recovery ──────────────────────────────────────────────────
const abandonedCartJob = cron.schedule('0 * * * *', async () => {
  // Every hour: find carts not checked out after 1hr
  logger.info('[CRON] Abandoned cart check running...');
  try {
    const Cart = require('../models/Cart');
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const abandonedCarts = await Cart.find({
      user: { $ne: null },
      updatedAt: { $lt: oneHourAgo },
      items: { $not: { $size: 0 } },
    }).populate('user', 'name phone email');

    logger.info(`[CRON] Found ${abandonedCarts.length} abandoned carts`);
    // TODO: Send SMS/email recovery notifications
  } catch (err) {
    logger.error(`[CRON] Abandoned cart job error: ${err.message}`);
  }
}, { scheduled: false });

// ─── Low Stock Alert ──────────────────────────────────────────────────────────
const lowStockJob = cron.schedule('0 9 * * *', async () => {
  // Daily at 9am
  logger.info('[CRON] Low stock check running...');
  try {
    const Product = require('../models/Product');
    const products = await Product.find({ isActive: true });
    const lowStock = products.filter((p) =>
      p.variants.some((v) => v.stock > 0 && v.stock <= 5)
    );
    if (lowStock.length > 0) {
      logger.warn(`[CRON] Low stock alert: ${lowStock.length} products`);
      // TODO: Create admin notification / send email
    }
  } catch (err) {
    logger.error(`[CRON] Low stock job error: ${err.message}`);
  }
}, { scheduled: false });

// ─── Expired Coupon Cleanup ───────────────────────────────────────────────────
const couponCleanupJob = cron.schedule('0 0 * * *', async () => {
  // Daily at midnight
  logger.info('[CRON] Coupon cleanup running...');
  try {
    const Coupon = require('../models/Coupon');
    const result = await Coupon.updateMany(
      { expiresAt: { $lt: new Date() }, isActive: true },
      { isActive: false }
    );
    logger.info(`[CRON] Deactivated ${result.modifiedCount} expired coupons`);
  } catch (err) {
    logger.error(`[CRON] Coupon cleanup error: ${err.message}`);
  }
}, { scheduled: false });

// ─── VIP Tagging ──────────────────────────────────────────────────────────────
const vipTaggingJob = cron.schedule('0 2 * * 0', async () => {
  // Weekly on Sunday at 2am
  logger.info('[CRON] VIP tagging running...');
  try {
    const User = require('../models/User');
    // Auto-tag customers with 10+ orders or 50k+ spent as VIP
    await User.updateMany(
      { totalOrders: { $gte: 10 }, isVIP: false, role: 'customer' },
      { isVIP: true }
    );
    await User.updateMany(
      { totalSpent: { $gte: 50000 }, isVIP: false, role: 'customer' },
      { isVIP: true }
    );
    logger.info('[CRON] VIP tagging complete');
  } catch (err) {
    logger.error(`[CRON] VIP tagging error: ${err.message}`);
  }
}, { scheduled: false });

const initCronJobs = () => {
  abandonedCartJob.start();
  lowStockJob.start();
  couponCleanupJob.start();
  vipTaggingJob.start();
  logger.info('[CRON] All cron jobs scheduled');
};

module.exports = { initCronJobs };
