import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQueryWithReauth } from '@/app/baseQuery'

// Endpoints:
// GET  /api/banners              → public active banners
// GET  /api/banners/admin        → admin: all banners
// POST /api/banners/admin        → create (FormData)
// PUT  /api/banners/admin/:id    → update (FormData)
// PATCH /api/banners/admin/:id/toggle → toggle active
// DELETE /api/banners/admin/:id  → delete

export const bannerApi = createApi({
  reducerPath: 'bannerApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Banner'],
  endpoints: (builder) => ({

    // Public
    getPublicBanners: builder.query({
      query: () => '/banners',
      providesTags: ['Banner'],
    }),

    // Admin
    getAllBanners: builder.query({
      query: () => '/banners/admin',
      providesTags: ['Banner'],
    }),

    createBanner: builder.mutation({
      query: (formData) => ({
        url: '/banners/admin',
        method: 'POST',
        body: formData,
      }),
      invalidatesTags: ['Banner'],
    }),

    updateBanner: builder.mutation({
      query: ({ id, formData }) => ({
        url: `/banners/admin/${id}`,
        method: 'PUT',
        body: formData,
      }),
      invalidatesTags: ['Banner'],
    }),

    toggleBanner: builder.mutation({
      query: (id) => ({
        url: `/banners/admin/${id}/toggle`,
        method: 'PATCH',
      }),
      invalidatesTags: ['Banner'],
    }),

    deleteBanner: builder.mutation({
      query: (id) => ({
        url: `/banners/admin/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Banner'],
    }),

  }),
})

export const {
  useGetPublicBannersQuery,
  useGetAllBannersQuery,
  useCreateBannerMutation,
  useUpdateBannerMutation,
  useToggleBannerMutation,
  useDeleteBannerMutation,
} = bannerApi
