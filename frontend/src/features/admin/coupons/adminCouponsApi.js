import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQueryWithReauth } from '@/app/baseQuery'
export const adminCouponsApi = createApi({ reducerPath: 'adminCouponsApi', baseQuery: baseQueryWithReauth, tagTypes: ['AdminCoupons'],
  endpoints: (builder) => ({
    getCoupons: builder.query({ query: () => '/admin/coupons', providesTags: ['AdminCoupons'] }),
    createCoupon: builder.mutation({ query: (data) => ({ url: '/admin/coupons', method: 'POST', body: data }), invalidatesTags: ['AdminCoupons'] }),
    updateCoupon: builder.mutation({ query: ({ id, ...data }) => ({ url: `/admin/coupons/${id}`, method: 'PUT', body: data }), invalidatesTags: ['AdminCoupons'] }),
    deleteCoupon: builder.mutation({ query: (id) => ({ url: `/admin/coupons/${id}`, method: 'DELETE' }), invalidatesTags: ['AdminCoupons'] }),
  }),
})
export const { useGetCouponsQuery, useCreateCouponMutation, useUpdateCouponMutation, useDeleteCouponMutation } = adminCouponsApi
