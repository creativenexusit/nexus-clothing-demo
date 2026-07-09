const mongoose = require('mongoose')

/**
 * Company Settings — Singleton model (only ONE document exists).
 * Use Settings.getSingleton() to read, Settings.updateSingleton(data) to write.
 * Admin manages ALL of this from the frontend — no developer needed.
 */
const settingsSchema = new mongoose.Schema({
  // Enforce singleton pattern
  _type: { type: String, default: 'company_settings', unique: true },

  // ─── Company Information ──────────────────────────────────────────────────
  company: {
    name: { type: String, default: 'Smart Clothing' },
    tagline: { type: String, default: '' },
    description: { type: String, default: '' },
    lightLogo: { url: { type: String, default: null }, publicId: { type: String, default: null } },
    darkLogo: { url: { type: String, default: null }, publicId: { type: String, default: null } },
    favicon: { url: { type: String, default: null }, publicId: { type: String, default: null } },
    brandColor: { type: String, default: '262 80% 50%' }, // Deprecated but kept for fallback
    defaultTheme: { type: String, enum: ['light', 'dark', 'system'], default: 'system' }, // Global theme
    themeColors: {
      light: {
        primary: { type: String, default: '262 80% 50%' },
        background: { type: String, default: '0 0% 100%' },
        foreground: { type: String, default: '222 47% 11%' },
        mutedForeground: { type: String, default: '215.4 16.3% 46.9%' },
        card: { type: String, default: '0 0% 100%' } // Also used as shadow/base color
      },
      dark: {
        primary: { type: String, default: '262 80% 55%' },
        background: { type: String, default: '224 71.4% 4.1%' },
        foreground: { type: String, default: '210 20% 98%' },
        mutedForeground: { type: String, default: '217.9 10.6% 64.9%' },
        card: { type: String, default: '224 71.4% 6%' }
      }
    },

    // Contact
    phone: { type: String, default: '' },
    whatsapp: { type: String, default: '' },
    email: { type: String, default: '' },
    // Location
    address: { type: String, default: '' },
    city: { type: String, default: '' },
    district: { type: String, default: '' },
    postCode: { type: String, default: '' },
    country: { type: String, default: 'Bangladesh' },
    googleMapsEmbed: { type: String, default: '' }, // <iframe> embed code or URL
  },

  // ─── Social Media Links ───────────────────────────────────────────────────
  social: {
    facebook: { type: String, default: '' },
    instagram: { type: String, default: '' },
    youtube: { type: String, default: '' },
    tiktok: { type: String, default: '' },
    twitter: { type: String, default: '' },
    linkedin: { type: String, default: '' },
    pinterest: { type: String, default: '' },
    whatsappLink: { type: String, default: '' }, // wa.me link
  },

  // ─── Policies & Pages Content ─────────────────────────────────────────────
  policies: {
    about: { type: String, default: '' },            // About us page
    refundPolicy: { type: String, default: '' },
    privacyPolicy: { type: String, default: '' },
    termsOfService: { type: String, default: '' },
    shippingPolicy: { type: String, default: '' },
    exchangePolicy: { type: String, default: '' },
  },

  // ─── SEO & Head Scripts ───────────────────────────────────────────────────
  // Admin adds these from frontend — no developer needed
  seo: {
    defaultMetaTitle: { type: String, default: '' },
    defaultMetaDescription: { type: String, default: '' },
    defaultMetaKeywords: { type: String, default: '' },
    // Google
    googleVerificationCode: { type: String, default: '' }, // google-site-verification meta content
    googleAnalyticsId: { type: String, default: '' },       // G-XXXXXXXXXX
    googleTagManagerId: { type: String, default: '' },      // GTM-XXXXXXX
    // Facebook
    facebookPixelId: { type: String, default: '' },
    facebookDomainVerification: { type: String, default: '' },
    // Custom scripts (raw HTML — injected in <head> or before </body>)
    customHeadScripts: { type: String, default: '' },   // <script> tags for <head>
    customBodyScripts: { type: String, default: '' },   // scripts before </body>
    // Canonical / OG
    canonicalUrl: { type: String, default: '' },
    ogImage: { type: String, default: '' },
  },

  // ─── Business Rules ───────────────────────────────────────────────────────
  business: {
    currency: { type: String, default: 'BDT' },
    currencySymbol: { type: String, default: '৳' },
    deliveryChargeInsideDhaka: { type: Number, default: 60 },
    deliveryChargeOutsideDhaka: { type: Number, default: 120 },
    freeDeliveryAbove: { type: Number, default: 0 }, // 0 = no free delivery threshold
    vatPercent: { type: Number, default: 0 },
    maxOrderQuantityPerItem: { type: Number, default: 50 },
    // Payment methods enabled (admin toggles from frontend)
    enableCOD: { type: Boolean, default: true },
    
    enableBkash: { type: Boolean, default: false },
    bkashAppKey: { type: String, default: '' },
    bkashAppSecret: { type: String, default: '' },
    bkashUsername: { type: String, default: '' },
    bkashPassword: { type: String, default: '' },

    enableNagad: { type: Boolean, default: false },
    
    enableSSLCommerz: { type: Boolean, default: false },
    sslStoreId: { type: String, default: '' },
    sslStorePassword: { type: String, default: '' },
    sslIsLive: { type: Boolean, default: false },
  },

  // ─── Loyalty Program ──────────────────────────────────────────────────────
  loyalty: {
    silverThreshold: { type: Number, default: 5 },
    silverDiscountPercent: { type: Number, default: 2.5 },
    goldThreshold: { type: Number, default: 10 },
    goldDiscountPercent: { type: Number, default: 5.0 },
    vipThreshold: { type: Number, default: 15 },
    vipDiscountPercent: { type: Number, default: 8.0 },
  },

  // ─── Campaign Offers ──────────────────────────────────────────────────────
  campaign: {
    isActive: { type: Boolean, default: false },
    name: { type: String, default: '' },
    startDate: { type: Date, default: null },
    endDate: { type: Date, default: null },
    discountPercent: { type: Number, default: 0 },
  },

}, { timestamps: true })

// ─── Static: get the single settings document ─────────────────────────────────
settingsSchema.statics.getSingleton = async function () {
  let settings = await this.findOne({ _type: 'company_settings' })
  if (!settings) {
    // Auto-create defaults on first call
    settings = await this.create({})
  }
  return settings
}

// ─── Static: update the single settings document ─────────────────────────────
settingsSchema.statics.updateSingleton = async function (data) {
  const settings = await this.findOneAndUpdate(
    { _type: 'company_settings' },
    { $set: data },
    { new: true, upsert: true, runValidators: false }
  )
  return settings
}

module.exports = mongoose.model('Settings', settingsSchema)
