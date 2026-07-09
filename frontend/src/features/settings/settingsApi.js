import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQueryWithReauth } from '@/app/baseQuery'

// ─── Backend routes: routes/system/settings.routes.js ────────────────────────
// GET  /api/settings              → all settings (public)
// GET  /api/settings/seo          → seo settings only (public, for head injection)
// PUT  /api/admin/settings/company    → admin
// PUT  /api/admin/settings/social     → admin
// PUT  /api/admin/settings/policies   → admin
// PUT  /api/admin/settings/seo        → admin (GTM, GA, Google Console, custom scripts)
// PUT  /api/admin/settings/business   → admin (delivery, payment methods)
// POST /api/admin/settings/logo       → admin (multipart)
// POST /api/admin/settings/favicon    → admin (multipart)

export const settingsApi = createApi({
  reducerPath: 'settingsApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Settings'],
  endpoints: (builder) => ({

    // ── Public ────────────────────────────────────────────────────────────────
    getSettings: builder.query({
      query: () => '/settings',
      providesTags: ['Settings'],
    }),

    getSeoSettings: builder.query({
      query: () => '/settings/seo',
      providesTags: ['Settings'],
    }),

    // ── Admin: Company Info ───────────────────────────────────────────────────
    // body: { company: { name, tagline, phone, email, address, city, district, googleMapsEmbed, ... } }
    updateCompanyInfo: builder.mutation({
      query: (data) => ({ url: '/admin/settings/company', method: 'PUT', body: data }),
      invalidatesTags: ['Settings'],
    }),

    // ── Admin: Social Links ───────────────────────────────────────────────────
    // body: { facebook, instagram, youtube, tiktok, twitter, whatsappLink, ... }
    updateSocialLinks: builder.mutation({
      query: (data) => ({ url: '/admin/settings/social', method: 'PUT', body: data }),
      invalidatesTags: ['Settings'],
    }),

    // ── Admin: Policies ───────────────────────────────────────────────────────
    // body: { about, refundPolicy, privacyPolicy, termsOfService, shippingPolicy, exchangePolicy }
    updatePolicies: builder.mutation({
      query: (data) => ({ url: '/admin/settings/policies', method: 'PUT', body: data }),
      invalidatesTags: ['Settings'],
    }),

    // ── Admin: SEO / Head Scripts ─────────────────────────────────────────────
    // body: { googleTagManagerId, googleVerificationCode, googleAnalyticsId,
    //         facebookPixelId, customHeadScripts, customBodyScripts, ... }
    updateSeoSettings: builder.mutation({
      query: (data) => ({ url: '/admin/settings/seo', method: 'PUT', body: data }),
      invalidatesTags: ['Settings'],
    }),

    // ── Admin: Business Rules ─────────────────────────────────────────────────
    // body: { defaultDeliveryCharge, freeDeliveryAbove, enableCOD, enableBkash, ... }
    updateBusinessSettings: builder.mutation({
      query: (data) => ({ url: '/admin/settings/business', method: 'PUT', body: data }),
      invalidatesTags: ['Settings'],
    }),

    // ── Admin: Loyalty Program ────────────────────────────────────────────────
    updateLoyaltySettings: builder.mutation({
      query: (data) => ({ url: '/admin/settings/loyalty', method: 'PUT', body: data }),
      invalidatesTags: ['Settings'],
    }),

    // ── Admin: Campaign Offers ────────────────────────────────────────────────
    updateCampaignSettings: builder.mutation({
      query: (data) => ({ url: '/admin/settings/campaign', method: 'PUT', body: data }),
      invalidatesTags: ['Settings'],
    }),

    // ── Admin: Logo & Favicon (FormData) ─────────────────────────────────────
    uploadLightLogo: builder.mutation({
      query: (formData) => ({ url: '/admin/settings/light-logo', method: 'POST', body: formData }),
      invalidatesTags: ['Settings'],
    }),
    deleteLightLogo: builder.mutation({
      query: () => ({ url: '/admin/settings/light-logo', method: 'DELETE' }),
      invalidatesTags: ['Settings'],
    }),

    uploadDarkLogo: builder.mutation({
      query: (formData) => ({ url: '/admin/settings/dark-logo', method: 'POST', body: formData }),
      invalidatesTags: ['Settings'],
    }),
    deleteDarkLogo: builder.mutation({
      query: () => ({ url: '/admin/settings/dark-logo', method: 'DELETE' }),
      invalidatesTags: ['Settings'],
    }),

    uploadFavicon: builder.mutation({
      query: (formData) => ({ url: '/admin/settings/favicon', method: 'POST', body: formData }),
      invalidatesTags: ['Settings'],
    }),
    deleteFavicon: builder.mutation({
      query: () => ({ url: '/admin/settings/favicon', method: 'DELETE' }),
      invalidatesTags: ['Settings'],
    }),

  }),
})

export const {
  useGetSettingsQuery,
  useGetSeoSettingsQuery,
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
  useDeleteFaviconMutation,
} = settingsApi
