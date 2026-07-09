const express = require('express')
const router = express.Router()
const { authenticate, authorize } = require('../../middlewares/auth')
const { uploadSystem } = require('../../config/cloudinary')
const {
  getSettings, getSeoSettings,
  updateCompanyInfo, updateSocialLinks, updatePolicies,
  updateSeoSettings, updateBusinessSettings,
  updateLoyaltySettings, updateCampaignSettings,
  uploadLightLogo, deleteLightLogo,
  uploadDarkLogo, deleteDarkLogo,
  uploadFavicon, deleteFavicon
} = require('../../controllers/system/settings.controller')

// ─── Public routes — frontend reads these to render company info & inject scripts ─
router.get('/', getSettings)
router.get('/seo', getSeoSettings)  // called on every page load for GTM/meta injection

// ─── Admin-only routes ────────────────────────────────────────────────────────
router.use(authenticate, authorize('admin', 'manager'))

router.put('/company', updateCompanyInfo)
router.put('/social', updateSocialLinks)
router.put('/policies', updatePolicies)
router.put('/seo', updateSeoSettings)           // GTM ID, Google Console, custom scripts
router.put('/business', updateBusinessSettings) // delivery charges, payment methods
router.put('/loyalty', updateLoyaltySettings)
router.put('/campaign', updateCampaignSettings)

router.post('/light-logo', uploadSystem.single('image'), uploadLightLogo)
router.delete('/light-logo', deleteLightLogo)

router.post('/dark-logo', uploadSystem.single('image'), uploadDarkLogo)
router.delete('/dark-logo', deleteDarkLogo)

router.post('/favicon', uploadSystem.single('image'), uploadFavicon)
router.delete('/favicon', deleteFavicon)

module.exports = router
