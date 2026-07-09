const { StatusCodes } = require('http-status-codes');
const catchAsync = require('../../utils/catchAsync');
const Order = require('../../models/commerce/Order');
const Product = require('../../models/catalog/Product');
const Expense = require('../../models/erp/Expense');
const Batch = require('../../models/erp/Batch');

exports.getProductFinancials = catchAsync(async (req, res) => {
  const financials = await Order.aggregate([
    { $match: { status: { $ne: 'cancelled' } } },
    { $unwind: '$items' },
    { $group: {
      _id: '$items.product',
      productName: { $first: '$items.productName' },
      soldQty: { $sum: '$items.quantity' },
      revenue: { $sum: '$items.totalPrice' },
      cogs: { $sum: { $multiply: ['$items.purchaseCost', '$items.quantity'] } },
    }},
    { $addFields: { profit: { $subtract: ['$revenue', '$cogs'] } } },
    { $sort: { revenue: -1 } },
  ]);

  // Add current stock per product
  const productIds = financials.map((f) => f._id);
  const products = await Product.find({ _id: { $in: productIds } }).select('variants');
  const stockMap = {};
  products.forEach((p) => {
    stockMap[p._id.toString()] = p.variants.reduce((s, v) => s + v.stock, 0);
  });

  const result = financials.map((f) => ({
    ...f,
    currentStock: stockMap[f._id?.toString()] || 0,
  }));

  res.status(StatusCodes.OK).json({ success: true, data: { products: result } });
});

exports.getPLReport = catchAsync(async (req, res) => {
  const { startDate, endDate } = req.query;
  const dateFilter = {};
  if (startDate) dateFilter.$gte = new Date(startDate);
  if (endDate) dateFilter.$lte = new Date(endDate);

  const matchClause = {
    status: { $ne: 'cancelled' },
    paymentStatus: 'paid',
    ...(Object.keys(dateFilter).length && { createdAt: dateFilter }),
  };

  const [revenue, expenses] = await Promise.all([
    Order.aggregate([
      { $match: matchClause },
      { $group: {
        _id: null,
        totalRevenue: { $sum: '$totalAmount' },
        totalDelivery: { $sum: '$deliveryCharge' },
        totalDiscount: { $sum: '$discountAmount' },
        cogs: { $sum: { $reduce: {
          input: '$items', initialValue: 0,
          in: { $add: ['$$value', { $multiply: ['$$this.purchaseCost', '$$this.quantity'] }] },
        }}},
      }},
    ]),
    Expense.aggregate([
      ...(Object.keys(dateFilter).length ? [{ $match: { date: dateFilter } }] : []),
      { $group: { _id: '$type', total: { $sum: '$amount' } } },
    ]),
  ]);

  const r = revenue[0] || {};
  const expenseBreakdown = {};
  expenses.forEach((e) => { expenseBreakdown[e._id] = e.total; });
  const totalExpenses = Object.values(expenseBreakdown).reduce((s, v) => s + v, 0);

  res.status(StatusCodes.OK).json({
    success: true,
    data: {
      revenue: r.totalRevenue || 0,
      deliveryIncome: r.totalDelivery || 0,
      discounts: r.totalDiscount || 0,
      cogs: r.cogs || 0,
      grossProfit: (r.totalRevenue || 0) - (r.cogs || 0),
      expenses: expenseBreakdown,
      totalExpenses,
      netProfit: (r.totalRevenue || 0) - (r.cogs || 0) - totalExpenses,
    },
  });
});

exports.getExpenses = catchAsync(async (req, res) => {
  const expenses = await Expense.find().sort({ date: -1 }).limit(100).populate('createdBy', 'name');
  res.status(StatusCodes.OK).json({ success: true, data: { expenses } });
});

exports.addExpense = catchAsync(async (req, res) => {
  const expense = await Expense.create({ ...req.body, createdBy: req.user._id });
  res.status(StatusCodes.CREATED).json({ success: true, data: { expense } });
});

exports.getBatchHistory = catchAsync(async (req, res) => {
  const { productId } = req.query;
  const filter = productId ? { product: productId } : {};
  const batches = await Batch.find(filter).sort({ purchaseDate: -1 }).populate('product', 'name').populate('createdBy', 'name');
  res.status(StatusCodes.OK).json({ success: true, data: { batches } });
});

exports.addBatch = catchAsync(async (req, res) => {
  const batch = await Batch.create({ ...req.body, createdBy: req.user._id });
  // Update product purchase cost (weighted average)
  if (req.body.product && req.body.costPerUnit) {
    await Product.findByIdAndUpdate(req.body.product, {
      $set: { purchaseCost: req.body.costPerUnit },
    });
  }
  res.status(StatusCodes.CREATED).json({ success: true, data: { batch } });
});
