const { StatusCodes } = require('http-status-codes')
const catchAsync = require('../../utils/catchAsync')
const { AppError } = require('../../utils/AppError')
const Settings = require('../../models/system/Settings')
const { deleteImage, formatUploadedImage } = require('../../config/cloudinary')

// ─── GET /api/settings ────────────────────────────────────────────────────────
// Public — frontend uses this to render company info, SEO tags, GTM, etc.
exports.getSettings = catchAsync(async (req, res) => {
  const settings = await Settings.getSingleton()
  res.status(StatusCodes.OK).json({ success: true, data: { settings } })
})

// ─── GET /api/settings/seo ────────────────────────────────────────────────────
// Public — frontend injects these into <head> (GTM, Google verification, custom scripts)
exports.getSeoSettings = catchAsync(async (req, res) => {
  const settings = await Settings.getSingleton()
  res.status(StatusCodes.OK).json({ success: true, data: { seo: settings.seo } })
})

// ─── PUT /api/admin/settings/company ─────────────────────────────────────────
exports.updateCompanyInfo = catchAsync(async (req, res) => {
  const allowedFields = [
    'company.name', 'company.tagline', 'company.description',
    'company.phone', 'company.whatsapp', 'company.email',
    'company.address', 'company.city', 'company.district',
    'company.postCode', 'company.country', 'company.googleMapsEmbed',
    'company.brandColor'
  ]

  const updateData = {}
  allowedFields.forEach((field) => {
    const value = field.split('.').reduce((obj, key) => obj?.[key], req.body)
    if (value !== undefined) updateData[field] = value
  })

  const settings = await Settings.updateSingleton(updateData)
  res.status(StatusCodes.OK).json({ success: true, data: { settings } })
})

// ─── PUT /api/admin/settings/social ──────────────────────────────────────────
exports.updateSocialLinks = catchAsync(async (req, res) => {
  const { facebook, instagram, youtube, tiktok, twitter, linkedin, pinterest, whatsappLink } = req.body
  const settings = await Settings.updateSingleton({
    'social.facebook': facebook ?? '',
    'social.instagram': instagram ?? '',
    'social.youtube': youtube ?? '',
    'social.tiktok': tiktok ?? '',
    'social.twitter': twitter ?? '',
    'social.linkedin': linkedin ?? '',
    'social.pinterest': pinterest ?? '',
    'social.whatsappLink': whatsappLink ?? '',
  })
  res.status(StatusCodes.OK).json({ success: true, data: { social: settings.social } })
})

// ─── PUT /api/admin/settings/policies ────────────────────────────────────────
exports.updatePolicies = catchAsync(async (req, res) => {
  const { about, refundPolicy, privacyPolicy, termsOfService, shippingPolicy, exchangePolicy } = req.body
  const settings = await Settings.updateSingleton({
    'policies.about': about,
    'policies.refundPolicy': refundPolicy,
    'policies.privacyPolicy': privacyPolicy,
    'policies.termsOfService': termsOfService,
    'policies.shippingPolicy': shippingPolicy,
    'policies.exchangePolicy': exchangePolicy,
  })
  res.status(StatusCodes.OK).json({ success: true, data: { policies: settings.policies } })
})

// ─── PUT /api/admin/settings/seo ─────────────────────────────────────────────
// Admin adds GTM ID, Google Console code, custom head scripts — no developer needed
exports.updateSeoSettings = catchAsync(async (req, res) => {
  const {
    defaultMetaTitle, defaultMetaDescription, defaultMetaKeywords,
    googleVerificationCode, googleAnalyticsId, googleTagManagerId,
    facebookPixelId, facebookDomainVerification,
    customHeadScripts, customBodyScripts,
    canonicalUrl, ogImage,
  } = req.body

  const settings = await Settings.updateSingleton({
    'seo.defaultMetaTitle': defaultMetaTitle,
    'seo.defaultMetaDescription': defaultMetaDescription,
    'seo.defaultMetaKeywords': defaultMetaKeywords,
    'seo.googleVerificationCode': googleVerificationCode,
    'seo.googleAnalyticsId': googleAnalyticsId,
    'seo.googleTagManagerId': googleTagManagerId,
    'seo.facebookPixelId': facebookPixelId,
    'seo.facebookDomainVerification': facebookDomainVerification,
    'seo.customHeadScripts': customHeadScripts,
    'seo.customBodyScripts': customBodyScripts,
    'seo.canonicalUrl': canonicalUrl,
    'seo.ogImage': ogImage,
  })
  res.status(StatusCodes.OK).json({ success: true, data: { seo: settings.seo } })
})

// ─── PUT /api/admin/settings/business ────────────────────────────────────────
exports.updateBusinessSettings = catchAsync(async (req, res) => {
  const {
    deliveryChargeInsideDhaka, deliveryChargeOutsideDhaka, freeDeliveryAbove, vatPercent,
    maxOrderQuantityPerItem, enableCOD, enableBkash, enableNagad, enableSSLCommerz,
    bkashAppKey, bkashAppSecret, bkashUsername, bkashPassword,
    sslStoreId, sslStorePassword, sslIsLive
  } = req.body

  const settings = await Settings.updateSingleton({
    'business.deliveryChargeInsideDhaka': deliveryChargeInsideDhaka,
    'business.deliveryChargeOutsideDhaka': deliveryChargeOutsideDhaka,
    'business.freeDeliveryAbove': freeDeliveryAbove,
    'business.vatPercent': vatPercent,
    'business.maxOrderQuantityPerItem': maxOrderQuantityPerItem,
    'business.enableCOD': enableCOD,
    
    'business.enableBkash': enableBkash,
    'business.bkashAppKey': bkashAppKey,
    'business.bkashAppSecret': bkashAppSecret,
    'business.bkashUsername': bkashUsername,
    'business.bkashPassword': bkashPassword,

    'business.enableNagad': enableNagad,

    'business.enableSSLCommerz': enableSSLCommerz,
    'business.sslStoreId': sslStoreId,
    'business.sslStorePassword': sslStorePassword,
    'business.sslIsLive': sslIsLive,
  })
  res.status(StatusCodes.OK).json({ success: true, data: { business: settings.business } })
})

// ─── PUT /api/admin/settings/loyalty ─────────────────────────────────────────
exports.updateLoyaltySettings = catchAsync(async (req, res) => {
  const { silverThreshold, silverDiscountPercent, goldThreshold, goldDiscountPercent, vipThreshold, vipDiscountPercent } = req.body;
  const settings = await Settings.updateSingleton({
    'loyalty.silverThreshold': silverThreshold,
    'loyalty.silverDiscountPercent': silverDiscountPercent,
    'loyalty.goldThreshold': goldThreshold,
    'loyalty.goldDiscountPercent': goldDiscountPercent,
    'loyalty.vipThreshold': vipThreshold,
    'loyalty.vipDiscountPercent': vipDiscountPercent,
  });
  res.status(StatusCodes.OK).json({ success: true, data: { loyalty: settings.loyalty } });
});

// ─── PUT /api/admin/settings/campaign ────────────────────────────────────────
exports.updateCampaignSettings = catchAsync(async (req, res) => {
  const { isActive, name, startDate, endDate, discountPercent } = req.body;
  const settings = await Settings.updateSingleton({
    'campaign.isActive': isActive,
    'campaign.name': name,
    'campaign.startDate': startDate ? new Date(startDate) : null,
    'campaign.endDate': endDate ? new Date(endDate) : null,
    'campaign.discountPercent': discountPercent,
  });
  res.status(StatusCodes.OK).json({ success: true, data: { campaign: settings.campaign } });
});

// ─── POST /api/admin/settings/light-logo ───────────────────────────────────────
exports.uploadLightLogo = catchAsync(async (req, res) => {
  if (!req.file) throw new AppError('No file uploaded', StatusCodes.BAD_REQUEST)
  const existing = await Settings.getSingleton()
  if (existing.company?.lightLogo?.publicId) {
    await deleteImage(existing.company.lightLogo.publicId, 'system')
  }
  const settings = await Settings.updateSingleton({
    'company.lightLogo': formatUploadedImage(req, req.file, 'system'),
  })
  res.status(StatusCodes.OK).json({ success: true, data: { lightLogo: settings.company.lightLogo } })
})

// ─── DELETE /api/admin/settings/light-logo ───────────────────────────────────
exports.deleteLightLogo = catchAsync(async (req, res) => {
  const existing = await Settings.getSingleton()
  if (existing.company?.lightLogo?.publicId) {
    await deleteImage(existing.company.lightLogo.publicId, 'system')
  }
  const settings = await Settings.updateSingleton({
    'company.lightLogo': { url: null, publicId: null }
  })
  res.status(StatusCodes.OK).json({ success: true, data: { lightLogo: settings.company.lightLogo } })
})

// ─── POST /api/admin/settings/dark-logo ──────────────────────────────────────
exports.uploadDarkLogo = catchAsync(async (req, res) => {
  if (!req.file) throw new AppError('No file uploaded', StatusCodes.BAD_REQUEST)
  const existing = await Settings.getSingleton()
  if (existing.company?.darkLogo?.publicId) {
    await deleteImage(existing.company.darkLogo.publicId, 'system')
  }
  const settings = await Settings.updateSingleton({
    'company.darkLogo': formatUploadedImage(req, req.file, 'system'),
  })
  res.status(StatusCodes.OK).json({ success: true, data: { darkLogo: settings.company.darkLogo } })
})

// ─── DELETE /api/admin/settings/dark-logo ────────────────────────────────────
exports.deleteDarkLogo = catchAsync(async (req, res) => {
  const existing = await Settings.getSingleton()
  if (existing.company?.darkLogo?.publicId) {
    await deleteImage(existing.company.darkLogo.publicId, 'system')
  }
  const settings = await Settings.updateSingleton({
    'company.darkLogo': { url: null, publicId: null }
  })
  res.status(StatusCodes.OK).json({ success: true, data: { darkLogo: settings.company.darkLogo } })
})

// ─── POST /api/admin/settings/favicon ────────────────────────────────────────
exports.uploadFavicon = catchAsync(async (req, res) => {
  if (!req.file) throw new AppError('No file uploaded', StatusCodes.BAD_REQUEST)
  const existing = await Settings.getSingleton()
  if (existing.company?.favicon?.publicId) {
    await deleteImage(existing.company.favicon.publicId, 'system')
  }
  const settings = await Settings.updateSingleton({
    'company.favicon': formatUploadedImage(req, req.file, 'system'),
  })
  res.status(StatusCodes.OK).json({ success: true, data: { favicon: settings.company.favicon } })
})

// ─── DELETE /api/admin/settings/favicon ──────────────────────────────────────
exports.deleteFavicon = catchAsync(async (req, res) => {
  const existing = await Settings.getSingleton()
  if (existing.company?.favicon?.publicId) {
    await deleteImage(existing.company.favicon.publicId, 'system')
  }
  const settings = await Settings.updateSingleton({
    'company.favicon': { url: null, publicId: null }
  })
  res.status(StatusCodes.OK).json({ success: true, data: { favicon: settings.company.favicon } })
})
