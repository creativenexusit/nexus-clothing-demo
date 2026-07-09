import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQueryWithReauth } from '@/app/baseQuery'

export const adminDeliveryApi = createApi({
  reducerPath: 'adminDeliveryApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Delivery', 'CourierConfig', 'COD'],
  endpoints: (builder) => ({
    // GET /api/admin/delivery/couriers
    getCourierConfig: builder.query({
      query: () => '/admin/delivery/couriers',
      providesTags: ['CourierConfig'],
    }),
    // PUT /api/admin/delivery/couriers
    updateCourierConfig: builder.mutation({
      query: (data) => ({ url: '/admin/delivery/couriers', method: 'PUT', body: data }),
      invalidatesTags: ['CourierConfig'],
    }),
    // GET /api/admin/delivery/tracking?courier=&page=
    getTrackingOrders: builder.query({
      query: (params = {}) => ({ url: '/admin/delivery/tracking', params }),
      providesTags: ['Delivery'],
    }),
    // GET /api/admin/delivery/cod?page=
    getCodOrders: builder.query({
      query: (params = {}) => ({ url: '/admin/delivery/cod', params }),
      providesTags: ['COD'],
    }),
    // PATCH /api/admin/delivery/cod/:id/collect
    markCodCollected: builder.mutation({
      query: (id) => ({ url: `/admin/delivery/cod/${id}/collect`, method: 'PATCH' }),
      invalidatesTags: ['COD'],
    }),
    // POST /api/admin/delivery/book/:id
    bookOrder: builder.mutation({
      query: (id) => ({ url: `/admin/delivery/book/${id}`, method: 'POST' }),
      invalidatesTags: ['Delivery', 'COD'],
    }),
  }),
})

export const {
  useGetCourierConfigQuery,
  useUpdateCourierConfigMutation,
  useGetTrackingOrdersQuery,
  useGetCodOrdersQuery,
  useMarkCodCollectedMutation,
  useBookOrderMutation,
} = adminDeliveryApi
