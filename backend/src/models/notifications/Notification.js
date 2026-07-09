const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  type: {
    type: String,
    enum: ['order_placed','order_processing','order_shipped','order_delivered','order_cancelled',
           'return_approved','refund_processed','otp','coupon','low_stock','admin_alert','staff_alert'],
    required: true,
  },
  title: { type: String, required: true },
  message: { type: String, required: true },
  data: mongoose.Schema.Types.Mixed,
  isRead: { type: Boolean, default: false },
  channel: { type: String, enum: ['in_app','sms','email','push'], default: 'in_app' },
  sentAt: Date,
  deliveryStatus: { type: String, enum: ['pending','sent','failed'], default: 'pending' },
}, { timestamps: true });

notificationSchema.index({ user: 1, isRead: 1, createdAt: -1 });
notificationSchema.index({ createdAt: 1 }, { expireAfterSeconds: 30 * 24 * 60 * 60 });

module.exports = mongoose.model('Notification', notificationSchema);
