# Smart Clothing ERP — Backend Micro-Architecture

## NEW DOMAIN-DRIVEN FOLDER STRUCTURE

```
backend/src/
│
├── config/                          # Infrastructure configs
│   ├── db.js                        ✅ MongoDB
│   ├── redis.js                     ✅ Redis cache
│   └── cloudinary.js                ✅ Image CDN
│
├── modules/                         # Domain modules (self-contained)
│   │
│   ├── auth/                        # 🔐 Authentication domain
│   │   ├── auth.routes.js
│   │   └── auth.controller.js
│   │
│   ├── catalog/                     # 🏷️ Product catalog domain
│   │   ├── models/
│   │   │   ├── Product.js
│   │   │   └── Category.js
│   │   ├── product.routes.js
│   │   ├── product.controller.js
│   │   ├── category.routes.js
│   │   └── category.controller.js
│   │
│   ├── commerce/                    # 🛒 Shopping domain
│   │   ├── models/
│   │   │   ├── Cart.js
│   │   │   ├── Order.js
│   │   │   └── Coupon.js
│   │   ├── cart.routes.js
│   │   ├── cart.controller.js
│   │   ├── order.routes.js
│   │   ├── order.controller.js
│   │   ├── coupon.routes.js
│   │   └── coupon.controller.js
│   │
│   ├── engagement/                  # ⭐ Reviews + Wishlist domain
│   │   ├── models/
│   │   │   ├── Review.js
│   │   │   └── Wishlist.js
│   │   ├── review.routes.js
│   │   ├── review.controller.js
│   │   ├── wishlist.routes.js
│   │   └── wishlist.controller.js
│   │
│   ├── erp/                         # 📈 ERP / Accounting domain
│   │   ├── models/
│   │   │   ├── Batch.js
│   │   │   ├── Expense.js
│   │   │   └── Invoice.js
│   │   ├── accounting.routes.js
│   │   ├── accounting.controller.js
│   │   └── invoice.service.js
│   │
│   ├── users/                       # 👤 User management domain
│   │   ├── models/
│   │   │   └── User.js
│   │   ├── user.routes.js
│   │   └── user.controller.js
│   │
│   ├── delivery/                    # 🚚 Delivery integrations domain
│   │   ├── services/
│   │   │   ├── deliveryService.js   # Factory (picks partner)
│   │   │   ├── pathaoService.js
│   │   │   ├── redxService.js
│   │   │   └── steadfastService.js
│   │   ├── delivery.routes.js
│   │   └── delivery.controller.js
│   │
│   ├── payments/                    # 💳 Payment integrations domain
│   │   ├── services/
│   │   │   ├── bkashService.js
│   │   │   ├── nagadService.js
│   │   │   └── sslcommerzService.js
│   │   ├── payment.routes.js
│   │   └── payment.controller.js
│   │
│   ├── notifications/               # 📩 Notifications domain
│   │   ├── models/
│   │   │   └── Notification.js
│   │   ├── notification.routes.js
│   │   ├── notification.controller.js
│   │   └── notification.service.js
│   │
│   └── admin/                       # 🛠️ Admin panel domain
│       ├── models/
│       │   └── AuditLog.js
│       ├── analytics/
│       │   ├── analytics.routes.js
│       │   └── analytics.controller.js
│       ├── products/
│       │   ├── adminProduct.routes.js
│       │   └── adminProduct.controller.js
│       ├── orders/
│       │   ├── adminOrder.routes.js
│       │   └── adminOrder.controller.js
│       ├── users/
│       │   ├── adminUser.routes.js
│       │   └── adminUser.controller.js
│       ├── accounting/
│       │   ├── adminAccounting.routes.js
│       │   └── adminAccounting.controller.js
│       ├── coupons/
│       │   ├── adminCoupon.routes.js
│       │   └── adminCoupon.controller.js
│       └── settings/
│           ├── settings.routes.js
│           └── settings.controller.js
│
├── middlewares/                     # Shared middlewares
│   ├── auth.js                      ✅ JWT + role guard
│   ├── errorHandler.js              ✅ Global error handler
│   ├── rateLimit.js                 # Rate limiters
│   └── auditLog.js                  # Admin audit middleware
│
├── services/                        # Shared external services
│   ├── sms/
│   │   └── smsService.js            ✅
│   └── email/
│       └── emailService.js          ✅
│
├── utils/                           # Shared helpers
│   ├── logger.js                    ✅
│   ├── AppError.js                  ✅
│   ├── catchAsync.js                ✅
│   ├── apiFeatures.js               # Filter/sort/paginate builder
│   └── constants.js                 # Enums, status codes
│
├── jobs/                            # Cron jobs
│   └── cronJobs.js                  ✅
│
├── app.js                           # Express app
└── server.js                        # Entry point
```
