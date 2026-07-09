const AuditLog = require('../models/system/AuditLog');

/**
 * Audit-log middleware factory.
 * Attach to any admin route to automatically capture who did what.
 *
 * Usage:
 *   router.patch('/:id/status', auditLog('order.status_update'), updateOrderStatus);
 *
 * The middleware runs AFTER the route handler has responded, so it never
 * blocks the main request. It captures req.user, method, path, and body.
 */
const auditLog = (actionName) => {
  return async (req, res, next) => {
    // Store original json method to intercept response
    const originalJson = res.json.bind(res);

    res.json = function (body) {
      // Fire-and-forget: never block the response
      setImmediate(async () => {
        try {
          if (req.user) {
            await AuditLog.create({
              actor: req.user._id,
              actorRole: req.user.role,
              action: actionName || `${req.method.toLowerCase()}.${req.baseUrl}${req.path}`,
              target: {
                model: detectModel(req.baseUrl),
                id: req.params?.id || null,
                description: `${req.method} ${req.originalUrl}`,
              },
              before: null, // Could be populated by specific controllers if needed
              after: sanitizeBody(req.body),
              ip: req.ip || req.headers['x-forwarded-for'] || 'unknown',
              userAgent: req.headers['user-agent'] || 'unknown',
            });
          }
        } catch (err) {
          // Never let audit logging crash the app
          console.error('[AuditLog] Failed to write audit log:', err.message);
        }
      });

      return originalJson(body);
    };

    next();
  };
};

/**
 * Programmatic helper — call directly from controllers for fine-grained logging.
 *
 * Usage:
 *   const { logAction } = require('../middlewares/auditLog');
 *   await logAction(req, 'product.create', { model: 'Product', id: product._id });
 */
const logAction = async (req, action, target = {}, { before, after } = {}) => {
  try {
    if (!req.user) return;
    await AuditLog.create({
      actor: req.user._id,
      actorRole: req.user.role,
      action,
      target: {
        model: target.model || null,
        id: target.id || null,
        description: target.description || `${req.method} ${req.originalUrl}`,
      },
      before: before || null,
      after: after || sanitizeBody(req.body),
      ip: req.ip || req.headers['x-forwarded-for'] || 'unknown',
      userAgent: req.headers['user-agent'] || 'unknown',
    });
  } catch (err) {
    console.error('[AuditLog] logAction failed:', err.message);
  }
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function detectModel(baseUrl) {
  if (!baseUrl) return null;
  const segments = baseUrl.split('/').filter(Boolean);
  const last = segments[segments.length - 1];
  // Capitalize first letter
  return last ? last.charAt(0).toUpperCase() + last.slice(1) : null;
}

function sanitizeBody(body) {
  if (!body || typeof body !== 'object') return null;
  const sanitized = { ...body };
  // Never log sensitive fields
  delete sanitized.password;
  delete sanitized.token;
  delete sanitized.accessToken;
  delete sanitized.refreshToken;
  return Object.keys(sanitized).length > 0 ? sanitized : null;
}

module.exports = { auditLog, logAction };
