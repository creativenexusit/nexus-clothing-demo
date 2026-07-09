import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQueryWithReauth } from '@/app/baseQuery'

export const cartApi = createApi({
  reducerPath: 'cartApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Cart'],
  endpoints: (builder) => ({
    // GET /api/cart
    getCart: builder.query({
      query: () => '/cart',
      providesTags: ['Cart'],
    }),
    // POST /api/cart/add
    addToCart: builder.mutation({
      query: (data) => ({ url: '/cart/add', method: 'POST', body: data }),
      invalidatesTags: ['Cart'],
    }),
    // PATCH /api/cart/item/:itemId
    updateCartItem: builder.mutation({
      query: ({ itemId, ...data }) => ({ url: `/cart/item/${itemId}`, method: 'PATCH', body: data }),
      invalidatesTags: ['Cart'],
    }),
    // DELETE /api/cart/item/:itemId
    removeCartItem: builder.mutation({
      query: (itemId) => ({ url: `/cart/item/${itemId}`, method: 'DELETE' }),
      invalidatesTags: ['Cart'],
    }),
    // DELETE /api/cart/clear
    clearCart: builder.mutation({
      query: () => ({ url: '/cart/clear', method: 'DELETE' }),
      invalidatesTags: ['Cart'],
    }),
    // POST /api/cart/coupon
    applyCoupon: builder.mutation({
      query: (data) => ({ url: '/cart/coupon', method: 'POST', body: data }),
      invalidatesTags: ['Cart'],
    }),
    // DELETE /api/cart/coupon
    removeCoupon: builder.mutation({
      query: () => ({ url: '/cart/coupon', method: 'DELETE' }),
      invalidatesTags: ['Cart'],
    }),
  }),
})

export const {
  useGetCartQuery,
  useAddToCartMutation,
  useUpdateCartItemMutation,
  useRemoveCartItemMutation,
  useClearCartMutation,
  useApplyCouponMutation,
  useRemoveCouponMutation,
} = cartApi
