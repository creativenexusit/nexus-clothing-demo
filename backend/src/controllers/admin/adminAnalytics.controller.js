const { StatusCodes } = require('http-status-codes');
const catchAsync = require('../../utils/catchAsync');
const Product = require('../../models/catalog/Product');
const Order = require('../../models/commerce/Order');
const User = require('../../models/auth/User');
const Expense = require('../../models/erp/Expense');
const Review = require('../../models/engagement/Review');
const Settings = require('../../models/system/Settings');

exports.getDashboardStats = catchAsync(async (req, res) => {
  const [
    totalUsers, totalOrders, totalProducts,
    revenueAgg, pendingOrders, lowStockProducts,
  ] = await Promise.all([
    User.countDocuments({ role: 'customer' }),
    Order.countDocuments(),
    Product.countDocuments({ isActive: true }),
    Order.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]),
    Order.countDocuments({ status: 'pending' }),
    Product.find({ isActive: true }).then((products) =>
      products.filter((p) => p.variants.some((v) => v.stock <= 5 && v.stock > 0)).length
    ),
  ]);

  const totalRevenue = revenueAgg[0]?.total || 0;

  // Best selling products (last 30 days)
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const bestSellers = await Order.aggregate([
    { $match: { createdAt: { $gte: thirtyDaysAgo }, status: { $ne: 'cancelled' } } },
    { $unwind: '$items' },
    { $group: {
      _id: '$items.product',
      name: { $first: '$items.productName' },
      totalSold: { $sum: '$items.quantity' },
      revenue: { $sum: '$items.totalPrice' },
    }},
    { $sort: { totalSold: -1 } },
    { $limit: 5 },
  ]);

  res.status(StatusCodes.OK).json({
    success: true,
    data: {
      totalUsers, totalOrders, totalProducts, totalRevenue,
      pendingOrders, lowStockProducts, bestSellers,
    },
  });
});

exports.getSalesAnalytics = catchAsync(async (req, res) => {
  const { period = 'monthly', year = new Date().getFullYear() } = req.query;

  const groupBy = period === 'daily'
    ? { day: { $dayOfMonth: '$createdAt' }, month: { $month: '$createdAt' } }
    : period === 'weekly'
    ? { week: { $week: '$createdAt' }, year: { $year: '$createdAt' } }
    : { month: { $month: '$createdAt' }, year: { $year: '$createdAt' } };

  const sales = await Order.aggregate([
    {
      $match: {
        status: { $ne: 'cancelled' },
        createdAt: { $gte: new Date(`${year}-01-01`), $lte: new Date(`${year}-12-31`) },
      },
    },
    {
      $group: {
        _id: groupBy,
        orders: { $sum: 1 },
        revenue: { $sum: '$totalAmount' },
        avgOrder: { $avg: '$totalAmount' },
      },
    },
    { $sort: { '_id.month': 1, '_id.day': 1 } },
  ]);

  res.status(StatusCodes.OK).json({ success: true, data: { sales, period, year } });
});

exports.getRevenueReport = catchAsync(async (req, res) => {
  res.status(StatusCodes.OK).json({ success: true, data: { message: 'Revenue report - full implementation coming' } });
});

exports.getProfitReport = catchAsync(async (req, res) => {
  const [revenueAgg, expenseAgg] = await Promise.all([
    Order.aggregate([
      { $match: { paymentStatus: 'paid', status: { $ne: 'cancelled' } } },
      { $group: { _id: null, revenue: { $sum: '$totalAmount' }, costOfGoods: { $sum: { $reduce: {
        input: '$items',
        initialValue: 0,
        in: { $add: ['$$value', { $multiply: ['$$this.purchaseCost', '$$this.quantity'] }] },
      }}}}}
    ]),
    Expense.aggregate([{ $group: { _id: null, total: { $sum: '$amount' } } }]),
  ]);

  const revenue = revenueAgg[0]?.revenue || 0;
  const costOfGoods = revenueAgg[0]?.costOfGoods || 0;
  const totalExpenses = expenseAgg[0]?.total || 0;
  const grossProfit = revenue - costOfGoods;
  const netProfit = grossProfit - totalExpenses;

  res.status(StatusCodes.OK).json({
    success: true,
    data: { revenue, costOfGoods, grossProfit, totalExpenses, netProfit },
  });
});

exports.getCustomerAnalytics = catchAsync(async (req, res) => {
  const [totalCustomers, vipCustomers, newThisMonth, topCustomers] = await Promise.all([
    User.countDocuments({ role: 'customer' }),
    User.countDocuments({ isVIP: true }),
    User.countDocuments({ role: 'customer', createdAt: { $gte: new Date(new Date().setDate(1)) } }),
    User.find({ role: 'customer' }).sort({ totalSpent: -1 }).limit(10)
      .select('name phone totalOrders totalSpent isVIP'),
  ]);

  res.status(StatusCodes.OK).json({
    success: true,
    data: { totalCustomers, vipCustomers, newThisMonth, topCustomers },
  });
});

exports.getProductPerformance = catchAsync(async (req, res) => {
  const products = await Order.aggregate([
    { $match: { status: { $ne: 'cancelled' } } },
    { $unwind: '$items' },
    { $group: {
      _id: '$items.product',
      name: { $first: '$items.productName' },
      totalSold: { $sum: '$items.quantity' },
      revenue: { $sum: '$items.totalPrice' },
      cost: { $sum: { $multiply: ['$items.purchaseCost', '$items.quantity'] } },
    }},
    { $addFields: { profit: { $subtract: ['$revenue', '$cost'] } } },
    { $sort: { totalSold: -1 } },
    { $limit: 20 },
  ]);

  res.status(StatusCodes.OK).json({ success: true, data: { products } });
});

exports.getCampaignAnalytics = catchAsync(async (req, res) => {
  const settings = await Settings.getSingleton();
  
  if (!settings.campaign || !settings.campaign.isActive || !settings.campaign.startDate || !settings.campaign.endDate) {
      return res.status(StatusCodes.OK).json({ 
        success: true, 
        data: { message: "No active campaign found", campaignName: null, totalOrders: 0, revenue: 0, reviewsCount: 0 } 
      });
  }

  const { startDate, endDate, name } = settings.campaign;

  const [totalOrders, revenueAgg, reviewsCount] = await Promise.all([
      Order.countDocuments({ createdAt: { $gte: startDate, $lte: endDate } }),
      Order.aggregate([
          { $match: { createdAt: { $gte: startDate, $lte: endDate }, status: { $ne: 'cancelled' } } },
          { $group: { _id: null, total: { $sum: '$totalAmount' } } }
      ]),
      Review.countDocuments({ createdAt: { $gte: startDate, $lte: endDate } })
  ]);

  res.status(StatusCodes.OK).json({ 
    success: true, 
    data: { 
      campaignName: name, 
      totalOrders, 
      revenue: revenueAgg[0]?.total || 0, 
      reviewsCount 
    } 
  });
});

// ─── GET /api/admin/analytics/distribution ───────────────────────────────────
exports.getDistributionAnalytics = catchAsync(async (req, res) => {
  // Aggregate by Category
  const categoryStats = await Order.aggregate([
    { $match: { status: { $ne: 'cancelled' } } },
    { $unwind: '$items' },
    { $lookup: {
      from: 'products',
      localField: 'items.product',
      foreignField: '_id',
      as: 'product'
    }},
    { $unwind: '$product' },
    { $lookup: {
      from: 'categories',
      localField: 'product.category',
      foreignField: '_id',
      as: 'category'
    }},
    { $unwind: '$category' },
    { $group: {
      _id: '$category._id',
      name: { $first: '$category.name' },
      revenue: { $sum: '$items.totalPrice' },
      salesCount: { $sum: '$items.quantity' }
    }},
    { $sort: { revenue: -1 } }
  ])

  // Aggregate by Brand
  const brandStats = await Order.aggregate([
    { $match: { status: { $ne: 'cancelled' } } },
    { $unwind: '$items' },
    { $lookup: {
      from: 'products',
      localField: 'items.product',
      foreignField: '_id',
      as: 'product'
    }},
    { $unwind: '$product' },
    { $lookup: {
      from: 'brands',
      localField: 'product.brand',
      foreignField: '_id',
      as: 'brand'
    }},
    { $unwind: '$brand' },
    { $group: {
      _id: '$brand._id',
      name: { $first: '$brand.name' },
      revenue: { $sum: '$items.totalPrice' },
      salesCount: { $sum: '$items.quantity' }
    }},
    { $sort: { revenue: -1 } }
  ])

  res.status(StatusCodes.OK).json({ 
    success: true, 
    data: { categoryStats, brandStats } 
  })
})

