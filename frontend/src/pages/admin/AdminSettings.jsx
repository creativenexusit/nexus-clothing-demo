import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import { 
  useGetSettingsQuery, 
  useUpdateCompanyInfoMutation, 
  useUpdateSocialLinksMutation,
  useUpdatePoliciesMutation,
  useUpdateSeoSettingsMutation,
  useUpdateBusinessSettingsMutation,
  useUpdateLoyaltySettingsMutation, 
  useUpdateCampaignSettingsMutation,
  useUploadLightLogoMutation,
  useDeleteLightLogoMutation,
  useUploadDarkLogoMutation,
  useDeleteDarkLogoMutation,
  useUploadFaviconMutation,
  useDeleteFaviconMutation
} from '@/features/settings/settingsApi'
import { hexToHslString, hslStringToHex } from '@/utils/colorUtils'
import { getImageUrl } from '@/utils/getImageUrl'
import ReactQuill from 'react-quill'
import 'react-quill/dist/quill.snow.css'
import { useLanguage } from '@/components/LanguageProvider'

import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { UploadCloud, Trash2, Truck, CreditCard, Wallet, Banknote, ShieldCheck, BadgePercent } from 'lucide-react'

export default function AdminSettings() {
  const { t } = useLanguage()
  const T = t.admin.settings

  const { data, isLoading } = useGetSettingsQuery()
  const { tab } = useParams()
  const navigate = useNavigate()

  const validTabs = ['general', 'business', 'social', 'loyalty', 'campaign', 'policies']
  const activeTab = validTabs.includes(tab) ? tab : 'general'

  const handleTabChange = (val) => {
    navigate(`/admin/settings/${val}`)
  }
  
  // Mutations
  const [updateCompanyInfo, { isLoading: isUpdatingCompany }] = useUpdateCompanyInfoMutation()
  const [updateSocialLinks, { isLoading: isUpdatingSocial }] = useUpdateSocialLinksMutation()
  const [updatePolicies, { isLoading: isUpdatingPolicies }] = useUpdatePoliciesMutation()
  const [updateSeoSettings, { isLoading: isUpdatingSeo }] = useUpdateSeoSettingsMutation()
  const [updateBusinessSettings, { isLoading: isUpdatingBusiness }] = useUpdateBusinessSettingsMutation()
  const [updateLoyaltySettings, { isLoading: isUpdatingLoyalty }] = useUpdateLoyaltySettingsMutation()
  const [updateCampaignSettings, { isLoading: isUpdatingCampaign }] = useUpdateCampaignSettingsMutation()
  
  const [uploadLightLogo, { isLoading: isUploadingLight }] = useUploadLightLogoMutation()
  const [deleteLightLogo, { isLoading: isDeletingLight }] = useDeleteLightLogoMutation()
  
  const [uploadDarkLogo, { isLoading: isUploadingDark }] = useUploadDarkLogoMutation()
  const [deleteDarkLogo, { isLoading: isDeletingDark }] = useDeleteDarkLogoMutation()
  
  const [uploadFavicon, { isLoading: isUploadingFavicon }] = useUploadFaviconMutation()
  const [deleteFavicon, { isLoading: isDeletingFavicon }] = useDeleteFaviconMutation()

  // States
  const [brandColorHex, setBrandColorHex] = useState('#7c3aed')

  const defaultLightColors = {
    primary: '#7c3aed',
    background: '#ffffff',
    foreground: '#0f172a',
    mutedForeground: '#71717a',
    card: '#ffffff'
  }
  
  const defaultDarkColors = {
    primary: '#8b5cf6',
    background: '#040b16',
    foreground: '#f8fafc',
    mutedForeground: '#a1a1aa',
    card: '#0a101d'
  }

  const [themeColors, setThemeColors] = useState({
    light: { ...defaultLightColors },
    dark: { ...defaultDarkColors }
  })
  
  const [company, setCompany] = useState({
    name: '', tagline: '', description: '', phone: '', email: '', address: '',
    lightLogo: null, darkLogo: null, favicon: null, defaultTheme: 'system'
  })

  const [business, setBusiness] = useState({
    currency: 'BDT', currencySymbol: '৳',
    deliveryChargeInsideDhaka: 60, deliveryChargeOutsideDhaka: 120, freeDeliveryAbove: 0,
    vatPercent: 0, maxOrderQuantityPerItem: 50,
    enableCOD: true, enableBkash: false, enableNagad: false, enableSSLCommerz: false,
    bkashAppKey: '', bkashAppSecret: '', bkashUsername: '', bkashPassword: '',
    sslStoreId: '', sslStorePassword: '', sslIsLive: false
  })

  const [social, setSocial] = useState({
    facebook: '', instagram: '', youtube: '', tiktok: '', whatsappLink: ''
  })

  const [seo, setSeo] = useState({
    defaultMetaTitle: '', defaultMetaDescription: '',
    googleAnalyticsId: '', facebookPixelId: ''
  })

  const [policies, setPolicies] = useState({
    about: '', refundPolicy: '', privacyPolicy: '', termsOfService: ''
  })

  const [loyalty, setLoyalty] = useState({
    silverThreshold: 5, silverDiscountPercent: 2.5,
    goldThreshold: 10, goldDiscountPercent: 5.0,
    vipThreshold: 15, vipDiscountPercent: 8.0,
  })

  const [campaign, setCampaign] = useState({
    isActive: false, name: '', startDate: '', endDate: '', discountPercent: 0
  })

  useEffect(() => {
    const s = data?.data?.settings
    if (s) {
      if (s.company) {
        setCompany(prev => ({ ...prev, ...s.company }))
        if (s.company.brandColor) setBrandColorHex(hslStringToHex(s.company.brandColor))
        if (s.company.themeColors) {
          setThemeColors({
            light: {
              primary: hslStringToHex(s.company.themeColors.light?.primary || '262 80% 50%'),
              background: hslStringToHex(s.company.themeColors.light?.background || '0 0% 100%'),
              foreground: hslStringToHex(s.company.themeColors.light?.foreground || '222 47% 11%'),
              mutedForeground: hslStringToHex(s.company.themeColors.light?.mutedForeground || '215.4 16.3% 46.9%'),
              card: hslStringToHex(s.company.themeColors.light?.card || '0 0% 100%'),
            },
            dark: {
              primary: hslStringToHex(s.company.themeColors.dark?.primary || '262 80% 55%'),
              background: hslStringToHex(s.company.themeColors.dark?.background || '224 71.4% 4.1%'),
              foreground: hslStringToHex(s.company.themeColors.dark?.foreground || '210 20% 98%'),
              mutedForeground: hslStringToHex(s.company.themeColors.dark?.mutedForeground || '217.9 10.6% 64.9%'),
              card: hslStringToHex(s.company.themeColors.dark?.card || '224 71.4% 6%'),
            }
          })
        }
      }
      if (s.business) setBusiness(prev => ({ ...prev, ...s.business }))
      if (s.social) setSocial(prev => ({ ...prev, ...s.social }))
      if (s.seo) setSeo(prev => ({ ...prev, ...s.seo }))
      if (s.policies) setPolicies(prev => ({ ...prev, ...s.policies }))
      if (s.loyalty) setLoyalty(prev => ({ ...prev, ...s.loyalty }))
      if (s.campaign) {
        setCampaign({
          ...s.campaign,
          startDate: s.campaign.startDate ? s.campaign.startDate.split('T')[0] : '',
          endDate: s.campaign.endDate ? s.campaign.endDate.split('T')[0] : ''
        })
      }
    }
  }, [data])

  // Handlers
  const handleSaveCompany = async () => {
    try {
      const hslString = hexToHslString(brandColorHex)
      
      const themeColorsHsl = {
        light: {
          primary: hexToHslString(themeColors.light.primary),
          background: hexToHslString(themeColors.light.background),
          foreground: hexToHslString(themeColors.light.foreground),
          mutedForeground: hexToHslString(themeColors.light.mutedForeground),
          card: hexToHslString(themeColors.light.card)
        },
        dark: {
          primary: hexToHslString(themeColors.dark.primary),
          background: hexToHslString(themeColors.dark.background),
          foreground: hexToHslString(themeColors.dark.foreground),
          mutedForeground: hexToHslString(themeColors.dark.mutedForeground),
          card: hexToHslString(themeColors.dark.card)
        }
      }

      await updateCompanyInfo({ company: { ...company, brandColor: hslString, themeColors: themeColorsHsl } }).unwrap()
      document.documentElement.style.setProperty('--primary', hslString)
      document.documentElement.style.setProperty('--ring', hslString)
      toast.success('Company info & Branding updated!')
      setTimeout(() => window.location.reload(), 1500) // Reload to apply CSS variables globally
    } catch (err) { toast.error('Failed to update company info') }
  }

  const handleResetColors = () => {
    setThemeColors({
      light: { ...defaultLightColors },
      dark: { ...defaultDarkColors }
    })
    setBrandColorHex('#7c3aed')
    toast.success('Colors reset to defaults! Click "Save General Info" to apply.')
  }

  const MAX_FILE_SIZE = 2 * 1024 * 1024 // 2MB

  const handleFileUpload = async (e, type) => {
    const file = e.target.files[0]
    if (!file) return

    if (file.size > MAX_FILE_SIZE) {
      toast.error('File size exceeds 2MB limit.')
      e.target.value = '' // reset input
      return
    }

    const formData = new FormData()
    formData.append('image', file)

    try {
      if (type === 'lightLogo') {
        await uploadLightLogo(formData).unwrap()
        toast.success('Light logo uploaded successfully!')
      } else if (type === 'darkLogo') {
        await uploadDarkLogo(formData).unwrap()
        toast.success('Dark logo uploaded successfully!')
      } else if (type === 'favicon') {
        await uploadFavicon(formData).unwrap()
        toast.success('Favicon uploaded successfully!')
      }
    } catch (err) {
      toast.error(`Failed to upload ${type}`)
    }
  }

  const handleDeleteFile = async (type) => {
    if (!confirm('Are you sure you want to permanently delete this image?')) return
    try {
      if (type === 'lightLogo') {
        await deleteLightLogo().unwrap()
        toast.success('Light logo deleted!')
      } else if (type === 'darkLogo') {
        await deleteDarkLogo().unwrap()
        toast.success('Dark logo deleted!')
      } else if (type === 'favicon') {
        await deleteFavicon().unwrap()
        toast.success('Favicon deleted!')
      }
    } catch (err) {
      toast.error(`Failed to delete ${type}`)
    }
  }

  const handleSaveBusiness = async () => {
    try {
      await updateBusinessSettings(business).unwrap()
      toast.success('Business settings updated!')
    } catch (err) { toast.error('Failed to update business settings') }
  }

  const handleSaveSocial = async () => {
    try {
      await updateSocialLinks(social).unwrap()
      toast.success('Social links updated!')
    } catch (err) { toast.error('Failed to update social links') }
  }

  const handleSaveSeo = async () => {
    try {
      await updateSeoSettings(seo).unwrap()
      toast.success('SEO & Analytics updated!')
    } catch (err) { toast.error('Failed to update SEO settings') }
  }

  const handleSavePolicies = async () => {
    try {
      await updatePolicies(policies).unwrap()
      toast.success('Policies updated successfully!')
    } catch (err) { toast.error('Failed to update policies') }
  }

  const handleSaveLoyalty = async () => {
    try {
      await updateLoyaltySettings(loyalty).unwrap()
      toast.success('Loyalty rules updated!')
    } catch (err) { toast.error('Failed to update loyalty rules') }
  }

  const handleSaveCampaign = async () => {
    try {
      await updateCampaignSettings(campaign).unwrap()
      toast.success('Campaign settings updated!')
    } catch (err) { toast.error('Failed to update campaign') }
  }

  if (isLoading) return <div className="animate-pulse p-6">Loading settings...</div>

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">{T.title}</h2>
        <p className="text-muted-foreground">{T.subtitle}</p>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
        <TabsList className="flex w-full justify-start overflow-x-auto bg-transparent border-b rounded-none h-12 mb-6">
          <TabsTrigger value="general" className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none shadow-none bg-transparent px-6 text-sm whitespace-nowrap">{T.tabs.general}</TabsTrigger>
          <TabsTrigger value="business" className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none shadow-none bg-transparent px-6 text-sm whitespace-nowrap">{T.tabs.business}</TabsTrigger>
          <TabsTrigger value="social" className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none shadow-none bg-transparent px-6 text-sm whitespace-nowrap">{T.tabs.social}</TabsTrigger>
          <TabsTrigger value="loyalty" className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none shadow-none bg-transparent px-6 text-sm whitespace-nowrap">{T.tabs.loyalty}</TabsTrigger>
          <TabsTrigger value="campaign" className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none shadow-none bg-transparent px-6 text-sm whitespace-nowrap">{T.tabs.campaign}</TabsTrigger>
          <TabsTrigger value="policies" className="data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none shadow-none bg-transparent px-6 text-sm whitespace-nowrap">{T.tabs.policies}</TabsTrigger>
        </TabsList>

        {/* ─── TAB: GENERAL & BRANDING ────────────────────────────────────────── */}
        <TabsContent value="general" className="space-y-6">
          <Card className="border-border/50 shadow-sm">
            <CardHeader>
              <CardTitle>{T.general.companyInfo}</CardTitle>
              <CardDescription>{T.general.companyInfoDesc}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{T.general.nameLabel}</Label>
                  <Input value={company.name} onChange={e => setCompany({...company, name: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>{T.general.taglineLabel}</Label>
                  <Input value={company.tagline} onChange={e => setCompany({...company, tagline: e.target.value})} placeholder={T.general.taglinePlaceholder} />
                </div>
                <div className="space-y-2">
                  <Label>{T.general.phoneLabel}</Label>
                  <Input value={company.phone} onChange={e => setCompany({...company, phone: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>{T.general.emailLabel}</Label>
                  <Input value={company.email} onChange={e => setCompany({...company, email: e.target.value})} />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>{T.general.addressLabel}</Label>
                  <Textarea value={company.address} onChange={e => setCompany({...company, address: e.target.value})} className="resize-none" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50 shadow-sm">
            <CardHeader>
              <CardTitle>{T.general.brandAppearance}</CardTitle>
              <CardDescription>{T.general.brandAppearanceDesc}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex flex-col gap-3">
                  <Label>{T.general.primaryColor}</Label>
                  <div className="flex items-center gap-4">
                    <div className="relative w-12 h-12 rounded-md overflow-hidden border shadow-sm">
                      <input type="color" value={brandColorHex} onChange={(e) => setBrandColorHex(e.target.value)} className="absolute -top-2 -left-2 w-20 h-20 cursor-pointer" />
                    </div>
                    <Input value={brandColorHex.toUpperCase()} onChange={(e) => setBrandColorHex(e.target.value)} className="w-32" />
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <div className="flex justify-between items-center">
                    <Label>{T.general.defaultTheme}</Label>
                    <Button variant="outline" size="sm" onClick={handleResetColors} className="h-7 text-xs">{T.general.resetColors}</Button>
                  </div>
                  <select 
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    value={company.defaultTheme || 'system'}
                    onChange={(e) => setCompany({...company, defaultTheme: e.target.value})}
                  >
                    <option value="system">{T.general.themeSystem}</option>
                    <option value="light">{T.general.themeLight}</option>
                    <option value="dark">{T.general.themeDark}</option>
                  </select>
                  <p className="text-xs text-muted-foreground">{T.general.themeDesc}</p>
                </div>
              </div>

              {/* Advanced Color Settings */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-border/50">
                {/* Light Mode Colors */}
                <div className="space-y-4">
                  <h4 className="font-semibold flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-yellow-400"></div> {T.general.lightCustomization}</h4>
                  <div className="space-y-3 bg-muted/20 p-4 rounded-xl border border-border/50">
                    <div className="flex items-center justify-between">
                      <Label className="text-sm">{T.general.primary}</Label>
                      <div className="flex items-center gap-2">
                        <Input value={themeColors.light.primary.toUpperCase()} onChange={(e) => setThemeColors({ ...themeColors, light: { ...themeColors.light, primary: e.target.value }})} className="w-24 h-8 text-xs" />
                        <div className="relative w-8 h-8 rounded border overflow-hidden"><input type="color" value={themeColors.light.primary} onChange={(e) => setThemeColors({ ...themeColors, light: { ...themeColors.light, primary: e.target.value }})} className="absolute -top-2 -left-2 w-16 h-16 cursor-pointer" /></div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <Label className="text-sm">{T.general.background}</Label>
                      <div className="flex items-center gap-2">
                        <Input value={themeColors.light.background.toUpperCase()} onChange={(e) => setThemeColors({ ...themeColors, light: { ...themeColors.light, background: e.target.value }})} className="w-24 h-8 text-xs" />
                        <div className="relative w-8 h-8 rounded border overflow-hidden"><input type="color" value={themeColors.light.background} onChange={(e) => setThemeColors({ ...themeColors, light: { ...themeColors.light, background: e.target.value }})} className="absolute -top-2 -left-2 w-16 h-16 cursor-pointer" /></div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <Label className="text-sm">{T.general.cardShadow}</Label>
                      <div className="flex items-center gap-2">
                        <Input value={themeColors.light.card.toUpperCase()} onChange={(e) => setThemeColors({ ...themeColors, light: { ...themeColors.light, card: e.target.value }})} className="w-24 h-8 text-xs" />
                        <div className="relative w-8 h-8 rounded border overflow-hidden"><input type="color" value={themeColors.light.card} onChange={(e) => setThemeColors({ ...themeColors, light: { ...themeColors.light, card: e.target.value }})} className="absolute -top-2 -left-2 w-16 h-16 cursor-pointer" /></div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <Label className="text-sm">{T.general.headingText}</Label>
                      <div className="flex items-center gap-2">
                        <Input value={themeColors.light.foreground.toUpperCase()} onChange={(e) => setThemeColors({ ...themeColors, light: { ...themeColors.light, foreground: e.target.value }})} className="w-24 h-8 text-xs" />
                        <div className="relative w-8 h-8 rounded border overflow-hidden"><input type="color" value={themeColors.light.foreground} onChange={(e) => setThemeColors({ ...themeColors, light: { ...themeColors.light, foreground: e.target.value }})} className="absolute -top-2 -left-2 w-16 h-16 cursor-pointer" /></div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <Label className="text-sm">{T.general.subText}</Label>
                      <div className="flex items-center gap-2">
                        <Input value={themeColors.light.mutedForeground.toUpperCase()} onChange={(e) => setThemeColors({ ...themeColors, light: { ...themeColors.light, mutedForeground: e.target.value }})} className="w-24 h-8 text-xs" />
                        <div className="relative w-8 h-8 rounded border overflow-hidden"><input type="color" value={themeColors.light.mutedForeground} onChange={(e) => setThemeColors({ ...themeColors, light: { ...themeColors.light, mutedForeground: e.target.value }})} className="absolute -top-2 -left-2 w-16 h-16 cursor-pointer" /></div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Dark Mode Colors */}
                <div className="space-y-4">
                  <h4 className="font-semibold flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-blue-500"></div> {T.general.darkCustomization}</h4>
                  <div className="space-y-3 bg-muted/20 p-4 rounded-xl border border-border/50">
                    <div className="flex items-center justify-between">
                      <Label className="text-sm">{T.general.primary}</Label>
                      <div className="flex items-center gap-2">
                        <Input value={themeColors.dark.primary.toUpperCase()} onChange={(e) => setThemeColors({ ...themeColors, dark: { ...themeColors.dark, primary: e.target.value }})} className="w-24 h-8 text-xs" />
                        <div className="relative w-8 h-8 rounded border overflow-hidden"><input type="color" value={themeColors.dark.primary} onChange={(e) => setThemeColors({ ...themeColors, dark: { ...themeColors.dark, primary: e.target.value }})} className="absolute -top-2 -left-2 w-16 h-16 cursor-pointer" /></div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <Label className="text-sm">{T.general.background}</Label>
                      <div className="flex items-center gap-2">
                        <Input value={themeColors.dark.background.toUpperCase()} onChange={(e) => setThemeColors({ ...themeColors, dark: { ...themeColors.dark, background: e.target.value }})} className="w-24 h-8 text-xs" />
                        <div className="relative w-8 h-8 rounded border overflow-hidden"><input type="color" value={themeColors.dark.background} onChange={(e) => setThemeColors({ ...themeColors, dark: { ...themeColors.dark, background: e.target.value }})} className="absolute -top-2 -left-2 w-16 h-16 cursor-pointer" /></div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <Label className="text-sm">{T.general.cardShadow}</Label>
                      <div className="flex items-center gap-2">
                        <Input value={themeColors.dark.card.toUpperCase()} onChange={(e) => setThemeColors({ ...themeColors, dark: { ...themeColors.dark, card: e.target.value }})} className="w-24 h-8 text-xs" />
                        <div className="relative w-8 h-8 rounded border overflow-hidden"><input type="color" value={themeColors.dark.card} onChange={(e) => setThemeColors({ ...themeColors, dark: { ...themeColors.dark, card: e.target.value }})} className="absolute -top-2 -left-2 w-16 h-16 cursor-pointer" /></div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <Label className="text-sm">{T.general.headingText}</Label>
                      <div className="flex items-center gap-2">
                        <Input value={themeColors.dark.foreground.toUpperCase()} onChange={(e) => setThemeColors({ ...themeColors, dark: { ...themeColors.dark, foreground: e.target.value }})} className="w-24 h-8 text-xs" />
                        <div className="relative w-8 h-8 rounded border overflow-hidden"><input type="color" value={themeColors.dark.foreground} onChange={(e) => setThemeColors({ ...themeColors, dark: { ...themeColors.dark, foreground: e.target.value }})} className="absolute -top-2 -left-2 w-16 h-16 cursor-pointer" /></div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <Label className="text-sm">{T.general.subText}</Label>
                      <div className="flex items-center gap-2">
                        <Input value={themeColors.dark.mutedForeground.toUpperCase()} onChange={(e) => setThemeColors({ ...themeColors, dark: { ...themeColors.dark, mutedForeground: e.target.value }})} className="w-24 h-8 text-xs" />
                        <div className="relative w-8 h-8 rounded border overflow-hidden"><input type="color" value={themeColors.dark.mutedForeground} onChange={(e) => setThemeColors({ ...themeColors, dark: { ...themeColors.dark, mutedForeground: e.target.value }})} className="absolute -top-2 -left-2 w-16 h-16 cursor-pointer" /></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-border/50">
                {/* Light Logo */}
                <div className="space-y-2">
                  <Label>{T.general.lightLogo} <span className="text-muted-foreground font-normal">{T.general.maxSize}</span></Label>
                  <div className="flex flex-col gap-2">
                    {company.lightLogo?.url && (
                      <div className="relative group w-full h-24 border rounded bg-white flex items-center justify-center p-2">
                        <img src={getImageUrl(company.lightLogo.url)} alt="Light Logo" className="max-h-full max-w-full object-contain" />
                        <button onClick={() => handleDeleteFile('lightLogo')} disabled={isDeletingLight} className="absolute top-2 right-2 p-1.5 bg-red-500/10 text-red-500 rounded hover:bg-red-500 hover:text-white transition-colors opacity-0 group-hover:opacity-100">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    )}
                    <Label htmlFor="light-logo-upload" className="cursor-pointer flex items-center justify-center gap-2 border-2 border-dashed border-border hover:border-primary/50 rounded-lg p-3 bg-muted/10">
                      {isUploadingLight ? <span className="animate-pulse">{T.general.uploading}</span> : <><UploadCloud size={18} className="text-muted-foreground" /><span className="text-sm">{T.general.uploadLight}</span></>}
                    </Label>
                    <input id="light-logo-upload" type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, 'lightLogo')} />
                  </div>
                </div>

                {/* Dark Logo */}
                <div className="space-y-2">
                  <Label>{T.general.darkLogo} <span className="text-muted-foreground font-normal">{T.general.maxSize}</span></Label>
                  <div className="flex flex-col gap-2">
                    {company.darkLogo?.url && (
                      <div className="relative group w-full h-24 border rounded bg-slate-900 flex items-center justify-center p-2">
                        <img src={getImageUrl(company.darkLogo.url)} alt="Dark Logo" className="max-h-full max-w-full object-contain" />
                        <button onClick={() => handleDeleteFile('darkLogo')} disabled={isDeletingDark} className="absolute top-2 right-2 p-1.5 bg-red-500/10 text-red-500 rounded hover:bg-red-500 hover:text-white transition-colors opacity-0 group-hover:opacity-100">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    )}
                    <Label htmlFor="dark-logo-upload" className="cursor-pointer flex items-center justify-center gap-2 border-2 border-dashed border-border hover:border-primary/50 rounded-lg p-3 bg-muted/10">
                      {isUploadingDark ? <span className="animate-pulse">{T.general.uploading}</span> : <><UploadCloud size={18} className="text-muted-foreground" /><span className="text-sm">{T.general.uploadDark}</span></>}
                    </Label>
                    <input id="dark-logo-upload" type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, 'darkLogo')} />
                  </div>
                </div>

                {/* Favicon */}
                <div className="space-y-2">
                  <Label>{T.general.favicon} <span className="text-muted-foreground font-normal">{T.general.squareSize}</span></Label>
                  <div className="flex flex-col gap-2">
                    {company.favicon?.url && (
                      <div className="relative group w-24 h-24 border rounded bg-muted/20 flex items-center justify-center p-2">
                        <img src={getImageUrl(company.favicon.url)} alt="Favicon" className="w-12 h-12 object-contain" />
                        <button onClick={() => handleDeleteFile('favicon')} disabled={isDeletingFavicon} className="absolute top-2 right-2 p-1.5 bg-red-500/10 text-red-500 rounded hover:bg-red-500 hover:text-white transition-colors opacity-0 group-hover:opacity-100">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    )}
                    <Label htmlFor="favicon-upload" className="cursor-pointer flex items-center justify-center gap-2 border-2 border-dashed border-border hover:border-primary/50 rounded-lg p-3 bg-muted/10 w-full">
                      {isUploadingFavicon ? <span className="animate-pulse">{T.general.uploading}</span> : <><UploadCloud size={18} className="text-muted-foreground" /><span className="text-sm">{T.general.uploadFavicon}</span></>}
                    </Label>
                    <input id="favicon-upload" type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, 'favicon')} />
                  </div>
                </div>
              </div>

              <div className="pt-4 flex justify-end">
                <Button onClick={handleSaveCompany} disabled={isUpdatingCompany}>
                  {isUpdatingCompany ? T.general.saving : T.general.saveInfo}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ─── TAB: BUSINESS & DELIVERY ─────────────────────────────────────── */}
        <TabsContent value="business" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Delivery Operations */}
            <div className="lg:col-span-5 space-y-6">
              <Card className="border-border/40 shadow-sm bg-card/60 backdrop-blur-xl">
                <CardHeader>
                  <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center mb-2">
                    <Truck size={20} className="text-blue-500" />
                  </div>
                  <CardTitle className="text-xl">{T.business.deliveryOps}</CardTitle>
                  <CardDescription>{T.business.deliveryOpsDesc}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-3">
                      <Label className="text-sm font-semibold text-foreground/80 flex items-center gap-2">
                        <Banknote size={16} className="text-muted-foreground" /> {T.business.insideDhaka}
                      </Label>
                      <div className="relative">
                        <Input 
                          type="number" 
                          value={business.deliveryChargeInsideDhaka} 
                          onChange={e => setBusiness({...business, deliveryChargeInsideDhaka: Number(e.target.value)})} 
                          className="pl-8 bg-background/50 h-11"
                        />
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">৳</span>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <Label className="text-sm font-semibold text-foreground/80 flex items-center gap-2">
                        <Banknote size={16} className="text-muted-foreground" /> {T.business.outsideDhaka}
                      </Label>
                      <div className="relative">
                        <Input 
                          type="number" 
                          value={business.deliveryChargeOutsideDhaka} 
                          onChange={e => setBusiness({...business, deliveryChargeOutsideDhaka: Number(e.target.value)})} 
                          className="pl-8 bg-background/50 h-11"
                        />
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">৳</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Label className="text-sm font-semibold text-foreground/80 flex items-center gap-2">
                      <BadgePercent size={16} className="text-muted-foreground" /> {T.business.freeDeliveryThreshold}
                    </Label>
                    <div className="relative">
                      <Input 
                        type="number" 
                        value={business.freeDeliveryAbove} 
                        onChange={e => setBusiness({...business, freeDeliveryAbove: Number(e.target.value)})} 
                        placeholder={T.business.disableZero} 
                        className="pl-8 bg-background/50 h-11"
                      />
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">৳</span>
                    </div>
                    <p className="text-[13px] text-muted-foreground leading-relaxed p-3 bg-muted/30 rounded-md border border-border/50">
                      {T.business.freeDeliveryDesc}
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-border/40 shadow-sm bg-card/60 backdrop-blur-xl">
                <CardHeader>
                  <div className="w-10 h-10 rounded-lg bg-orange-500/10 flex items-center justify-center mb-2">
                    <ShieldCheck size={20} className="text-orange-500" />
                  </div>
                  <CardTitle className="text-xl">{T.business.taxLimits}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-3">
                    <Label className="text-sm font-semibold">{T.business.vatPercent}</Label>
                    <Input 
                      type="number" 
                      value={business.vatPercent} 
                      onChange={e => setBusiness({...business, vatPercent: Number(e.target.value)})} 
                      className="bg-background/50 h-11"
                    />
                  </div>
                  <div className="space-y-3">
                    <Label className="text-sm font-semibold">{T.business.maxQuantity}</Label>
                    <Input 
                      type="number" 
                      value={business.maxOrderQuantityPerItem} 
                      onChange={e => setBusiness({...business, maxOrderQuantityPerItem: Number(e.target.value)})} 
                      className="bg-background/50 h-11"
                    />
                    <p className="text-xs text-muted-foreground">{T.business.preventAbuse}</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Payment Gateways */}
            <div className="lg:col-span-7">
              <Card className="border-border/40 shadow-sm bg-card/60 backdrop-blur-xl h-full flex flex-col">
                <CardHeader>
                  <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center mb-2">
                    <CreditCard size={20} className="text-emerald-500" />
                  </div>
                  <CardTitle className="text-xl">{T.business.paymentProc}</CardTitle>
                  <CardDescription>{T.business.paymentProcDesc}</CardDescription>
                </CardHeader>
                
                <CardContent className="space-y-4 flex-1">
                  {/* COD */}
                  <div className={`relative overflow-hidden flex items-center justify-between p-5 border rounded-xl transition-all duration-300 ${business.enableCOD ? 'bg-primary/5 border-primary/20 shadow-[0_0_15px_rgba(var(--primary),0.05)]' : 'bg-muted/10 border-border/40 hover:bg-muted/20'}`}>
                    {business.enableCOD && <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary"></div>}
                    <div className="flex gap-4">
                      <div className={`mt-1 w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${business.enableCOD ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>
                        <Wallet size={20} />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-base font-semibold cursor-pointer">{T.business.cod}</Label>
                        <p className="text-sm text-muted-foreground leading-snug max-w-sm">
                          {T.business.codDesc}
                        </p>
                        <div className="mt-2 flex items-center gap-2">
                          <span className={`w-2 h-2 rounded-full ${business.enableCOD ? 'bg-green-500 shadow-[0_0_8px_#22c55e]' : 'bg-slate-400'}`}></span>
                          <span className="text-xs font-medium text-muted-foreground">{business.enableCOD ? T.business.active : T.business.inactive}</span>
                        </div>
                      </div>
                    </div>
                    <Switch checked={business.enableCOD} onCheckedChange={val => setBusiness({...business, enableCOD: val})} className="data-[state=checked]:bg-primary" />
                  </div>
                  
                  {/* bKash */}
                  <div className={`relative overflow-hidden flex flex-col p-5 border rounded-xl transition-all duration-300 ${business.enableBkash ? 'bg-[#E2136E]/5 border-[#E2136E]/20 shadow-[0_0_15px_rgba(226,19,110,0.05)]' : 'bg-muted/10 border-border/40 hover:bg-muted/20'}`}>
                    {business.enableBkash && <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#E2136E]"></div>}
                    <div className="flex items-center justify-between w-full">
                      <div className="flex gap-4">
                        <div className={`mt-1 w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${business.enableBkash ? 'bg-[#E2136E]/10' : 'bg-muted grayscale'}`}>
                          <div className={`font-bold text-lg ${business.enableBkash ? 'text-[#E2136E]' : 'text-muted-foreground'}`}>b</div>
                        </div>
                        <div className="space-y-1">
                          <Label className="text-base font-semibold cursor-pointer">{T.business.bkash}</Label>
                          <p className="text-sm text-muted-foreground leading-snug max-w-sm">
                            {T.business.bkashDesc}
                          </p>
                          <div className="mt-2 flex items-center gap-2">
                            <span className={`w-2 h-2 rounded-full ${business.enableBkash ? 'bg-green-500 shadow-[0_0_8px_#22c55e]' : 'bg-slate-400'}`}></span>
                            <span className="text-xs font-medium text-muted-foreground">{business.enableBkash ? T.business.active : T.business.inactive}</span>
                          </div>
                        </div>
                      </div>
                      <Switch checked={business.enableBkash} onCheckedChange={val => setBusiness({...business, enableBkash: val})} className="data-[state=checked]:bg-[#E2136E]" />
                    </div>

                    {/* bKash Credentials Form */}
                    {business.enableBkash && (
                      <div className="mt-6 pt-5 border-t border-[#E2136E]/10 grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label className="text-xs text-foreground/70">{T.business.appKey}</Label>
                          <Input type="text" value={business.bkashAppKey} onChange={e => setBusiness({...business, bkashAppKey: e.target.value})} className="h-9 bg-background/60" />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-xs text-foreground/70">{T.business.appSecret}</Label>
                          <Input type="password" value={business.bkashAppSecret} onChange={e => setBusiness({...business, bkashAppSecret: e.target.value})} className="h-9 bg-background/60" />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-xs text-foreground/70">{T.business.username}</Label>
                          <Input type="text" value={business.bkashUsername} onChange={e => setBusiness({...business, bkashUsername: e.target.value})} className="h-9 bg-background/60" />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-xs text-foreground/70">{T.business.password}</Label>
                          <Input type="password" value={business.bkashPassword} onChange={e => setBusiness({...business, bkashPassword: e.target.value})} className="h-9 bg-background/60" />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* SSLCommerz */}
                  <div className={`relative overflow-hidden flex flex-col p-5 border rounded-xl transition-all duration-300 ${business.enableSSLCommerz ? 'bg-blue-600/5 border-blue-600/20 shadow-[0_0_15px_rgba(37,99,235,0.05)]' : 'bg-muted/10 border-border/40 hover:bg-muted/20'}`}>
                    {business.enableSSLCommerz && <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-600"></div>}
                    <div className="flex items-center justify-between w-full">
                      <div className="flex gap-4">
                        <div className={`mt-1 w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${business.enableSSLCommerz ? 'bg-blue-600/10 text-blue-600' : 'bg-muted text-muted-foreground'}`}>
                          <CreditCard size={20} />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-base font-semibold cursor-pointer">{T.business.sslcommerz}</Label>
                          <p className="text-sm text-muted-foreground leading-snug max-w-sm">
                            {T.business.sslcommerzDesc}
                          </p>
                          <div className="mt-2 flex items-center gap-2">
                            <span className={`w-2 h-2 rounded-full ${business.enableSSLCommerz ? 'bg-green-500 shadow-[0_0_8px_#22c55e]' : 'bg-slate-400'}`}></span>
                            <span className="text-xs font-medium text-muted-foreground">{business.enableSSLCommerz ? T.business.active : T.business.inactive}</span>
                          </div>
                        </div>
                      </div>
                      <Switch checked={business.enableSSLCommerz} onCheckedChange={val => setBusiness({...business, enableSSLCommerz: val})} className="data-[state=checked]:bg-blue-600" />
                    </div>

                    {/* SSLCommerz Credentials Form */}
                    {business.enableSSLCommerz && (
                      <div className="mt-6 pt-5 border-t border-blue-600/10 grid grid-cols-1 gap-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label className="text-xs text-foreground/70">{T.business.storeId}</Label>
                            <Input type="text" value={business.sslStoreId} onChange={e => setBusiness({...business, sslStoreId: e.target.value})} className="h-9 bg-background/60" />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-xs text-foreground/70">{T.business.storePassword}</Label>
                            <Input type="password" value={business.sslStorePassword} onChange={e => setBusiness({...business, sslStorePassword: e.target.value})} className="h-9 bg-background/60" />
                          </div>
                        </div>
                        <div className="flex items-center gap-3 pt-2">
                          <Switch id="sslLive" checked={business.sslIsLive} onCheckedChange={val => setBusiness({...business, sslIsLive: val})} className="data-[state=checked]:bg-blue-600 scale-75" />
                          <Label htmlFor="sslLive" className="text-sm cursor-pointer">{T.business.liveMode} <span className="text-muted-foreground font-normal">{T.business.sandboxDesc}</span></Label>
                        </div>
                      </div>
                    )}
                  </div>

                </CardContent>
                <CardFooter className="bg-muted/10 border-t border-border/40 px-6 py-4 flex justify-between items-center rounded-b-xl">
                  <p className="text-xs text-muted-foreground hidden sm:block">{T.business.changesApply}</p>
                  <Button onClick={handleSaveBusiness} disabled={isUpdatingBusiness} size="lg" className="px-8 shadow-lg shadow-primary/20 hover:-translate-y-0.5 transition-all w-full sm:w-auto">
                    {isUpdatingBusiness ? T.general.saving : T.business.saveOps}
                  </Button>
                </CardFooter>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* ─── TAB: SOCIAL & SEO ──────────────────────────────────────────────── */}
        <TabsContent value="social" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="border-border/50 shadow-sm h-fit">
              <CardHeader>
                <CardTitle>{T.social.linksTitle}</CardTitle>
                <CardDescription>{T.social.linksDesc}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>{T.social.facebook}</Label>
                  <Input value={social.facebook} onChange={e => setSocial({...social, facebook: e.target.value})} placeholder="https://facebook.com/yourpage" />
                </div>
                <div className="space-y-2">
                  <Label>{T.social.instagram}</Label>
                  <Input value={social.instagram} onChange={e => setSocial({...social, instagram: e.target.value})} placeholder="https://instagram.com/yourpage" />
                </div>
                <div className="space-y-2">
                  <Label>{T.social.youtube}</Label>
                  <Input value={social.youtube} onChange={e => setSocial({...social, youtube: e.target.value})} placeholder="https://youtube.com/@yourchannel" />
                </div>
                <div className="space-y-2">
                  <Label>TikTok</Label>
                  <Input value={social.tiktok} onChange={e => setSocial({...social, tiktok: e.target.value})} placeholder="https://tiktok.com/@yourpage" />
                </div>
                <div className="space-y-2">
                  <Label>{T.social.whatsapp}</Label>
                  <Input value={social.whatsappLink} onChange={e => setSocial({...social, whatsappLink: e.target.value})} placeholder="https://wa.me/8801700000000" />
                </div>
                <Button onClick={handleSaveSocial} disabled={isUpdatingSocial} className="w-full mt-2">
                  {isUpdatingSocial ? T.general.saving : T.social.saveLinks}
                </Button>
              </CardContent>
            </Card>

            <Card className="border-border/50 shadow-sm h-fit">
              <CardHeader>
                <CardTitle>{T.social.seoTitle}</CardTitle>
                <CardDescription>{T.social.seoDesc}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>{T.social.metaTitle}</Label>
                  <Input value={seo.defaultMetaTitle} onChange={e => setSeo({...seo, defaultMetaTitle: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label>{T.social.metaDesc}</Label>
                  <Textarea value={seo.defaultMetaDescription} onChange={e => setSeo({...seo, defaultMetaDescription: e.target.value})} className="resize-none" />
                </div>
                <div className="space-y-2">
                  <Label>{T.social.googleId}</Label>
                  <Input value={seo.googleAnalyticsId} onChange={e => setSeo({...seo, googleAnalyticsId: e.target.value})} placeholder="G-XXXXXXXXXX" />
                </div>
                <div className="space-y-2">
                  <Label>{T.social.pixelId}</Label>
                  <Input value={seo.facebookPixelId} onChange={e => setSeo({...seo, facebookPixelId: e.target.value})} />
                </div>
                <Button onClick={handleSaveSeo} disabled={isUpdatingSeo} className="w-full mt-2" variant="outline">
                  {isUpdatingSeo ? T.general.saving : T.social.saveSeo}
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* ─── TAB: LOYALTY & CAMPAIGNS ───────────────────────────────────────── */}
        <TabsContent value="loyalty" className="space-y-6">
           <Card className="border-border/50 shadow-sm">
            <CardHeader>
              <CardTitle>{T.loyalty.tierTitle}</CardTitle>
              <CardDescription>{T.loyalty.tierDesc}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-3 p-4 border rounded-md bg-muted/20">
                  <h4 className="font-semibold text-slate-700 dark:text-slate-300">Silver Badge</h4>
                  <div><Label>{T.loyalty.silverThreshold}</Label><Input type="number" value={loyalty.silverThreshold} onChange={(e) => setLoyalty({...loyalty, silverThreshold: Number(e.target.value)})} /></div>
                  <div><Label>{T.loyalty.silverDiscount}</Label><Input type="number" step="0.1" value={loyalty.silverDiscountPercent} onChange={(e) => setLoyalty({...loyalty, silverDiscountPercent: Number(e.target.value)})} /></div>
                </div>
                <div className="space-y-3 p-4 border rounded-md bg-yellow-500/10 border-yellow-500/20">
                  <h4 className="font-semibold text-yellow-700 dark:text-yellow-500">Gold Badge</h4>
                  <div><Label>{T.loyalty.goldThreshold}</Label><Input type="number" value={loyalty.goldThreshold} onChange={(e) => setLoyalty({...loyalty, goldThreshold: Number(e.target.value)})} /></div>
                  <div><Label>{T.loyalty.goldDiscount}</Label><Input type="number" step="0.1" value={loyalty.goldDiscountPercent} onChange={(e) => setLoyalty({...loyalty, goldDiscountPercent: Number(e.target.value)})} /></div>
                </div>
                <div className="space-y-3 p-4 border rounded-md bg-purple-500/10 border-purple-500/20">
                  <h4 className="font-semibold text-purple-700 dark:text-purple-400">VIP Badge</h4>
                  <div><Label>{T.loyalty.vipThreshold}</Label><Input type="number" value={loyalty.vipThreshold} onChange={(e) => setLoyalty({...loyalty, vipThreshold: Number(e.target.value)})} /></div>
                  <div><Label>{T.loyalty.vipDiscount}</Label><Input type="number" step="0.1" value={loyalty.vipDiscountPercent} onChange={(e) => setLoyalty({...loyalty, vipDiscountPercent: Number(e.target.value)})} /></div>
                </div>
              </div>
              <Button onClick={handleSaveLoyalty} disabled={isUpdatingLoyalty} className="mt-4">
                {isUpdatingLoyalty ? T.general.saving : T.loyalty.saveLoyalty}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ─── TAB: CAMPAIGNS ───────────────────────────────────────── */}
        <TabsContent value="campaign" className="space-y-6">
          <Card className="border-border/50 shadow-sm">
            <CardHeader>
              <CardTitle>{T.loyalty.campaignTitle}</CardTitle>
              <CardDescription>{T.loyalty.campaignDesc}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-2 mb-4">
                <input type="checkbox" id="campaign-active" className="w-5 h-5 rounded border-gray-300 text-primary" checked={campaign.isActive} onChange={(e) => setCampaign({...campaign, isActive: e.target.checked})} />
                <Label htmlFor="campaign-active" className="font-semibold cursor-pointer text-base">{T.loyalty.enableCampaign}</Label>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div><Label>{T.loyalty.campaignName}</Label><Input value={campaign.name} onChange={(e) => setCampaign({...campaign, name: e.target.value})} disabled={!campaign.isActive} placeholder="e.g. Eid Flash Sale" /></div>
                <div><Label>{T.loyalty.discountPercent}</Label><Input type="number" value={campaign.discountPercent} onChange={(e) => setCampaign({...campaign, discountPercent: Number(e.target.value)})} disabled={!campaign.isActive} /></div>
                <div><Label>{T.loyalty.startDate}</Label><Input type="date" value={campaign.startDate} onChange={(e) => setCampaign({...campaign, startDate: e.target.value})} disabled={!campaign.isActive} /></div>
                <div><Label>{T.loyalty.endDate}</Label><Input type="date" value={campaign.endDate} onChange={(e) => setCampaign({...campaign, endDate: e.target.value})} disabled={!campaign.isActive} /></div>
              </div>
              <Button onClick={handleSaveCampaign} disabled={isUpdatingCampaign} className="mt-4">
                {isUpdatingCampaign ? T.general.saving : T.loyalty.saveCampaign}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ─── TAB: LEGAL POLICIES ────────────────────────────────────────────── */}
        <TabsContent value="policies" className="space-y-6">
          <Card className="border-border/50 shadow-sm">
            <CardHeader>
              <CardTitle>{T.policies.title}</CardTitle>
              <CardDescription>{T.policies.desc}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">
              
              <div className="space-y-2">
                <Label className="text-base font-semibold">{T.policies.aboutUs}</Label>
                <div className="bg-background rounded-md border"><ReactQuill theme="snow" value={policies.about} onChange={(v) => setPolicies({...policies, about: v})} className="h-40 mb-12" /></div>
              </div>

              <div className="space-y-2">
                <Label className="text-base font-semibold">{T.policies.refundPolicy}</Label>
                <div className="bg-background rounded-md border"><ReactQuill theme="snow" value={policies.refundPolicy} onChange={(v) => setPolicies({...policies, refundPolicy: v})} className="h-40 mb-12" /></div>
              </div>

              <div className="space-y-2">
                <Label className="text-base font-semibold">{T.policies.privacyPolicy}</Label>
                <div className="bg-background rounded-md border"><ReactQuill theme="snow" value={policies.privacyPolicy} onChange={(v) => setPolicies({...policies, privacyPolicy: v})} className="h-40 mb-12" /></div>
              </div>

              <div className="space-y-2">
                <Label className="text-base font-semibold">{T.policies.termsOfService}</Label>
                <div className="bg-background rounded-md border"><ReactQuill theme="snow" value={policies.termsOfService} onChange={(v) => setPolicies({...policies, termsOfService: v})} className="h-40 mb-12" /></div>
              </div>

              <div className="pt-4 flex justify-end">
                <Button onClick={handleSavePolicies} disabled={isUpdatingPolicies} size="lg">
                  {isUpdatingPolicies ? T.general.saving : T.policies.savePolicies}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

      </Tabs>
    </div>
  )
}
