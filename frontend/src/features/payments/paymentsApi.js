import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQueryWithReauth } from '@/app/baseQuery'
export const paymentsApi = createApi({ reducerPath: 'paymentsApi', baseQuery: baseQueryWithReauth,
  endpoints: (builder) => ({
    initiateBkash: builder.mutation({ query: (data) => ({ url: '/payments/bkash/create', method: 'POST', body: data }) }),
  }),
})
export const { useInitiateBkashMutation } = paymentsApi
