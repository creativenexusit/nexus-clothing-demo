const { AppError } = require('../utils/AppError');

/**
 * Express middleware factory for Joi schema validation.
 * 
 * Usage:
 *   const validate = require('../middlewares/validate');
 *   const { placeOrderSchema } = require('../validations/order.validation');
 *   router.post('/', validate(placeOrderSchema), placeOrder);
 * 
 * Supports validating req.body, req.query, and req.params via schema keys.
 */
const validate = (schema, source = 'body') => {
  return (req, res, next) => {
    const dataToValidate = req[source];

    const { error, value } = schema.validate(dataToValidate, {
      abortEarly: false,     // Return ALL errors, not just the first
      stripUnknown: true,    // Remove unknown fields (security: prevents injection)
      allowUnknown: false,
    });

    if (error) {
      const messages = error.details.map((d) => d.message).join('. ');
      return next(new AppError(messages, 400));
    }

    // Replace req[source] with the validated + sanitized value
    req[source] = value;
    next();
  };
};

module.exports = validate;
