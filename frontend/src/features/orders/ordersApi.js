import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQueryWithReauth } from '@/app/baseQuery'

export const ordersApi = createApi({
  reducerPath: 'ordersApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Orders', 'Order'],
  endpoints: (builder) => ({
    // POST /api/orders
    placeOrder: builder.mutation({
      query: (data) => ({ url: '/orders', method: 'POST', body: data }),
      invalidatesTags: ['Orders'],
    }),
    // GET /api/orders?status=&page=&limit=
    getMyOrders: builder.query({
      query: (params = {}) => ({ url: '/orders', params }),
      providesTags: ['Orders'],
    }),
    // GET /api/orders/:id
    getOrderDetail: builder.query({
      query: (id) => `/orders/${id}`,
      providesTags: (result, error, id) => [{ type: 'Order', id }],
    }),
    // PATCH /api/orders/:id/cancel
    cancelOrder: builder.mutation({
      query: ({ id, ...data }) => ({ url: `/orders/${id}/cancel`, method: 'PATCH', body: data }),
      invalidatesTags: ['Orders'],
    }),
    // POST /api/orders/:id/return
    requestReturn: builder.mutation({
      query: ({ id, ...data }) => ({ url: `/orders/${id}/return`, method: 'POST', body: data }),
      invalidatesTags: (result, error, { id }) => ['Orders', { type: 'Order', id }],
    }),
  }),
})

export const {
  usePlaceOrderMutation,
  useGetMyOrdersQuery,
  useGetOrderDetailQuery,
  useCancelOrderMutation,
  useRequestReturnMutation,
} = ordersApi
