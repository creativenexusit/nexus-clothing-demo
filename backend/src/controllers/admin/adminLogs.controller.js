const { StatusCodes } = require('http-status-codes');
const catchAsync = require('../../utils/catchAsync');
const AuditLog = require('../../models/system/AuditLog');

// ─── GET /api/admin/logs ─────────────────────────────────────────────────────
exports.getLogs = catchAsync(async (req, res) => {
  const {
    page = 1,
    limit = 20,
    action,
    actor,
    search,
    sortBy = 'createdAt',
    sortOrder = 'desc',
  } = req.query;

  const filter = {};

  if (action) {
    filter.action = { $regex: action, $options: 'i' };
  }

  if (actor) {
    filter.actor = actor;
  }

  if (search) {
    filter.$or = [
      { action: { $regex: search, $options: 'i' } },
      { ip: { $regex: search, $options: 'i' } },
      { 'target.description': { $regex: search, $options: 'i' } },
      { 'target.model': { $regex: search, $options: 'i' } },
    ];
  }

  const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

  const [logs, total] = await Promise.all([
    AuditLog.find(filter)
      .sort(sort)
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit))
      .populate('actor', 'name email phone role')
      .lean(),
    AuditLog.countDocuments(filter),
  ]);

  res.status(StatusCodes.OK).json({
    success: true,
    data: {
      logs,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / Number(limit)),
      },
    },
  });
});

// ─── GET /api/admin/logs/stats ───────────────────────────────────────────────
exports.getLogStats = catchAsync(async (req, res) => {
  const now = new Date();
  const last24h = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const last7d = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  const [total, today, week, topActions] = await Promise.all([
    AuditLog.countDocuments(),
    AuditLog.countDocuments({ createdAt: { $gte: last24h } }),
    AuditLog.countDocuments({ createdAt: { $gte: last7d } }),
    AuditLog.aggregate([
      { $group: { _id: '$action', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]),
  ]);

  res.status(StatusCodes.OK).json({
    success: true,
    data: { total, today, week, topActions },
  });
});
