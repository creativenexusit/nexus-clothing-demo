const Joi = require('joi');

/**
 * Joi schema for the POST /api/orders (placeOrder) endpoint.
 * Validates the request body before it reaches the controller.
 */
const placeOrderSchema = Joi.object({
  items: Joi.array()
    .items(
      Joi.object({
        product: Joi.string().hex().length(24).required()
          .messages({ 'string.hex': 'Invalid product ID format' }),
        variant: Joi.string().hex().length(24).optional(),
        variantId: Joi.string().hex().length(24).optional(),
        quantity: Joi.number().integer().min(1).max(100).required()
          .messages({ 'number.min': 'Quantity must be at least 1' }),
      })
    )
    .min(1)
    .required()
    .messages({ 'array.min': 'Your cart is empty' }),

  shippingAddress: Joi.object({
    fullName: Joi.string().trim().min(2).max(100).required()
      .messages({ 'string.min': 'Name must be at least 2 characters' }),
    phone: Joi.string()
      .trim()
      .pattern(/^(?:\+?880|0)1[3-9]\d{8}$/)
      .required()
      .messages({ 'string.pattern.base': 'Please enter a valid Bangladeshi phone number (e.g. 01712345678)' }),
    addressLine1: Joi.string().trim().min(5).max(300).required()
      .messages({ 'string.min': 'Address must be at least 5 characters' }),
    addressLine2: Joi.string().trim().max(300).allow('').optional(),
    city: Joi.string().trim().max(100).optional(),
    district: Joi.string().trim().max(100).optional(),
    postalCode: Joi.string().trim().max(10).allow('').optional(),
  }).required(),

  paymentMethod: Joi.string()
    .valid('cod', 'bkash', 'nagad', 'sslcommerz')
    .required()
    .messages({ 'any.only': 'Invalid payment method' }),

  notes: Joi.string().trim().max(500).allow('').optional(),
  deliveryCharge: Joi.number().min(0).max(1000).optional(),
  couponCode: Joi.string().trim().max(30).allow('', null).optional(),
});

module.exports = {
  placeOrderSchema,
};
