# Backend Professional Folder Structure
# ======================================
# models/     → grouped by domain
# controllers/→ grouped by domain  
# routes/     → grouped by domain
# services/   → 3rd party integrations
# middlewares/ → shared middleware
# config/     → db, redis, cloudinary
# utils/      → helpers
# jobs/       → cron

backend/src/
│
├── models/
│   ├── auth/
│   │   └── User.js
│   ├── catalog/
│   │   ├── Product.js
│   │   └── Category.js
│   ├── commerce/
│   │   ├── Cart.js
│   │   ├── Order.js
│   │   └── Coupon.js
│   ├── engagement/
│   │   ├── Review.js
│   │   └── Wishlist.js
│   ├── erp/
│   │   ├── Batch.js
│   │   ├── Expense.js
│   │   └── Invoice.js
│   ├── notifications/
│   │   └── Notification.js
│   └── system/
│       └── AuditLog.js
│
├── controllers/
│   ├── auth/
│   │   └── auth.controller.js
│   ├── catalog/
│   │   ├── product.controller.js
│   │   └── category.controller.js
│   ├── commerce/
│   │   ├── cart.controller.js
│   │   ├── order.controller.js
│   │   └── coupon.controller.js
│   ├── engagement/
│   │   ├── review.controller.js
│   │   └── wishlist.controller.js
│   ├── erp/
│   │   └── accounting.controller.js
│   ├── users/
│   │   └── user.controller.js
│   ├── delivery/
│   │   └── delivery.controller.js
│   ├── payments/
│   │   └── payment.controller.js
│   ├── notifications/
│   │   └── notification.controller.js
│   └── admin/
│       ├── analytics.controller.js
│       ├── adminProduct.controller.js
│       ├── adminOrder.controller.js
│       ├── adminUser.controller.js
│       ├── adminAccounting.controller.js
│       ├── adminCoupon.controller.js
│       └── settings.controller.js
│
├── routes/
│   ├── auth/
│   │   └── auth.routes.js
│   ├── catalog/
│   │   ├── product.routes.js
│   │   └── category.routes.js
│   ├── commerce/
│   │   ├── cart.routes.js
│   │   ├── order.routes.js
│   │   └── coupon.routes.js
│   ├── engagement/
│   │   ├── review.routes.js
│   │   └── wishlist.routes.js
│   ├── erp/
│   │   └── accounting.routes.js
│   ├── users/
│   │   └── user.routes.js
│   ├── delivery/
│   │   └── delivery.routes.js
│   ├── payments/
│   │   └── payment.routes.js
│   ├── notifications/
│   │   └── notification.routes.js
│   └── admin/
│       ├── analytics.routes.js
│       ├── adminProduct.routes.js
│       ├── adminOrder.routes.js
│       ├── adminUser.routes.js
│       ├── adminAccounting.routes.js
│       ├── adminCoupon.routes.js
│       └── settings.routes.js
│
├── services/
│   ├── sms/
│   │   └── smsService.js
│   ├── email/
│   │   └── emailService.js
│   ├── delivery/
│   │   ├── deliveryService.js
│   │   ├── pathaoService.js
│   │   ├── redxService.js
│   │   └── steadfastService.js
│   ├── payments/
│   │   ├── bkashService.js
│   │   ├── nagadService.js
│   │   └── sslcommerzService.js
│   └── notifications/
│       └── notificationService.js
│
├── middlewares/
│   ├── auth.js
│   ├── errorHandler.js
│   ├── rateLimit.js
│   └── auditLog.js
│
├── config/
│   ├── db.js
│   ├── redis.js
│   └── cloudinary.js
│
├── utils/
│   ├── logger.js
│   ├── AppError.js
│   ├── catchAsync.js
│   └── constants.js
│
├── jobs/
│   └── cronJobs.js
│
├── app.js
└── server.js
