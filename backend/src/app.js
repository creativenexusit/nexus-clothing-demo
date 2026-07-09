console.log('--- STARTING APP.JS ---');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');
const { errorHandler } = require('./middlewares/errorHandler');
const logger = require('./utils/logger');

console.log('--- REQUIRE AUTH ---');
const authRoutes = require('./routes/auth/auth.routes');
console.log('--- REQUIRE CATALOG ---');
const productRoutes = require('./routes/catalog/product.routes');
const categoryRoutes = require('./routes/catalog/category.routes');
console.log('--- REQUIRE COMMERCE ---');
const cartRoutes = require('./routes/commerce/cart.routes');
const orderRoutes = require('./routes/commerce/order.routes');
console.log('--- REQUIRE ENGAGEMENT ---');
const reviewRoutes = require('./routes/engagement/review.routes');
const wishlistRoutes = require('./routes/engagement/wishlist.routes');
console.log('--- REQUIRE USERS ---');
const userRoutes = require('./routes/users/user.routes');
console.log('--- REQUIRE ADMIN ---');
const adminAnalyticsRoutes = require('./routes/admin/adminAnalytics.routes');
const adminOrderRoutes = require('./routes/admin/adminOrder.routes');
const adminUserRoutes = require('./routes/admin/adminUser.routes');
const adminProductRoutes = require('./routes/admin/adminProduct.routes');
const adminStaffRoutes = require('./routes/admin/adminStaff.routes');
const adminAccountingRoutes = require('./routes/admin/adminAccounting.routes');
const adminCouponRoutes = require('./routes/admin/adminCoupon.routes');
const adminDeliveryRoutes = require('./routes/admin/adminDelivery.routes')
const adminBrandRoutes = require('./routes/admin/adminBrand.routes');
const adminLogsRoutes = require('./routes/admin/adminLogs.routes');
const bannerRoutes = require('./routes/catalog/banner.routes');

console.log('--- REQUIRE SYSTEM ---');
const settingsRoutes = require('./routes/system/settings.routes');

const app = express();

// ─── Security Middleware ──────────────────────────────────────────────────────
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// ─── Request Parsing ──────────────────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Serve static uploaded files if local storage is used
const path = require('path');
console.log('Serving static files from:', path.join(__dirname, '../public/uploads'))
app.use('/uploads', express.static(path.join(__dirname, '../public/uploads')));

// ─── Logging ──────────────────────────────────────────────────────────────────
app.use(morgan('combined', {
  stream: { write: (msg) => logger.http(msg.trim()) },
  skip: () => process.env.NODE_ENV === 'test',
}));

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.send('<h1>Smart Clothing ERP Backend is Running 🚀</h1><p>API is located at /api</p>');
});

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Smart Clothing API is running 🚀', env: process.env.NODE_ENV });
});

// ─── API Routes ───────────────────────────────────────────────────────────────
// Auth           → /api/auth/send-otp  | /api/auth/verify-otp | /api/auth/refresh | /api/auth/logout | /api/auth/me
app.use('/api/auth', authRoutes);

// Catalog        → /api/products  | /api/categories
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);

// Commerce       → /api/cart  | /api/orders
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);

// Engagement     → /api/reviews  | /api/wishlist
app.use('/api/reviews', reviewRoutes);
app.use('/api/wishlist', wishlistRoutes);

// Users          → /api/users/profile  | /api/users/addresses
app.use('/api/users', userRoutes);

// Admin Panel    → /api/admin/analytics | /api/admin/orders | /api/admin/users | /api/admin/products
app.use('/api/admin/analytics', adminAnalyticsRoutes);
app.use('/api/admin/orders', adminOrderRoutes);
app.use('/api/admin/users', adminUserRoutes);
app.use('/api/admin/products', adminProductRoutes);
app.use('/api/admin/staff', adminStaffRoutes);
app.use('/api/admin/accounting', adminAccountingRoutes);
app.use( '/api/admin/coupons', adminCouponRoutes);
app.use('/api/admin/delivery', adminDeliveryRoutes);
app.use('/api/admin/brands', adminBrandRoutes);
app.use('/api/admin/logs', adminLogsRoutes);

// Settings       → /api/settings (public) + /api/admin/settings (admin)
app.use('/api/settings', settingsRoutes);
app.use('/api/admin/settings', settingsRoutes); // same router handles admin sub-paths

// Banners        → /api/banners (public) + /api/banners/admin (admin CRUD)
app.use('/api/banners', bannerRoutes);

// ─── 404 Handler ─────────────────────────────────────────────────────────────
app.all('*', (req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

// ─── Global Error Handler ─────────────────────────────────────────────────────
app.use(errorHandler);

module.exports = app;
console.log('--- FINISHED APP.JS ---');
