import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQueryWithReauth } from '@/app/baseQuery'
export const couponsApi = createApi({ reducerPath: 'couponsApi', baseQuery: baseQueryWithReauth, tagTypes: ['Coupons'],
  endpoints: (builder) => ({
    validateCoupon: builder.mutation({ query: (data) => ({ url: '/coupons/validate', method: 'POST', body: data }) }),
  }),
})
export const { useValidateCouponMutation } = couponsApi
