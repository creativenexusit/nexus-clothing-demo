const { StatusCodes } = require('http-status-codes');
const catchAsync = require('../../utils/catchAsync');
const Order = require('../../models/commerce/Order');
const User = require('../../models/auth/User');
const Product = require('../../models/catalog/Product');

// GET /api/admin/analytics/dashboard
exports.getDashboardStats = catchAsync(async (req, res) => {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1);

  const [
    totalOrders, todayOrders, monthOrders,
    totalRevenue, todayRevenue, monthRevenue,
    totalCustomers, newCustomers,
    pendingOrders, processingOrders, shippedOrders,
    lowStockProducts,
  ] = await Promise.all([
    Order.countDocuments(),
    Order.countDocuments({ createdAt: { $gte: today } }),
    Order.countDocuments({ createdAt: { $gte: thisMonth } }),
    Order.aggregate([{ $match: { paymentStatus: 'paid' } }, { $group: { _id: null, total: { $sum: '$totalAmount' } } }]),
    Order.aggregate([{ $match: { paymentStatus: 'paid', createdAt: { $gte: today } } }, { $group: { _id: null, total: { $sum: '$totalAmount' } } }]),
    Order.aggregate([{ $match: { paymentStatus: 'paid', createdAt: { $gte: thisMonth } } }, { $group: { _id: null, total: { $sum: '$totalAmount' } } }]),
    User.countDocuments({ role: 'customer' }),
    User.countDocuments({ role: 'customer', createdAt: { $gte: thisMonth } }),
    Order.countDocuments({ status: 'pending' }),
    Order.countDocuments({ status: 'processing' }),
    Order.countDocuments({ status: 'shipped' }),
    Product.find({ isActive: true }).select('name variants').lean().then(products =>
      products.filter(p => p.variants.reduce((s, v) => s + v.stock, 0) <= 5).length
    ),
  ]);

  res.status(StatusCodes.OK).json({
    success: true,
    data: {
      orders: { total: totalOrders, today: todayOrders, thisMonth: monthOrders },
      revenue: { total: totalRevenue[0]?.total || 0, today: todayRevenue[0]?.total || 0, thisMonth: monthRevenue[0]?.total || 0 },
      customers: { total: totalCustomers, newThisMonth: newCustomers },
      orderStatus: { pending: pendingOrders, processing: processingOrders, shipped: shippedOrders },
      alerts: { lowStock: lowStockProducts },
    },
  });
});

// GET /api/admin/analytics/sales?period=7|30|90
exports.getSalesAnalytics = catchAsync(async (req, res) => {
  const days = Number(req.query.period) || 30;
  const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const salesData = await Order.aggregate([
    { $match: { createdAt: { $gte: startDate }, paymentStatus: 'paid' } },
    { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, revenue: { $sum: '$totalAmount' }, orders: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]);

  res.status(StatusCodes.OK).json({ success: true, data: { salesData } });
});

// GET /api/admin/analytics/customers
exports.getCustomerAnalytics = catchAsync(async (req, res) => {
  const [segments, topCustomers] = await Promise.all([
    User.aggregate([
      { $match: { role: 'customer' } },
      { $group: { _id: '$isVIP', count: { $sum: 1 }, totalSpent: { $sum: '$totalSpent' } } },
    ]),
    User.find({ role: 'customer' }).sort({ totalSpent: -1 }).limit(10).select('name phone totalOrders totalSpent lastOrderAt isVIP').lean(),
  ]);
  res.status(StatusCodes.OK).json({ success: true, data: { segments, topCustomers } });
});

// GET /api/admin/analytics/products
exports.getProductPerformance = catchAsync(async (req, res) => {
  const products = await Product.find({ isActive: true })
    .sort({ soldCount: -1 }).limit(20)
    .select('name images basePrice soldCount viewCount averageRating reviewCount')
    .lean();
  res.status(StatusCodes.OK).json({ success: true, data: { products } });
});
