import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQueryWithReauth } from '@/app/baseQuery'
export const wishlistApi = createApi({
  reducerPath: 'wishlistApi', baseQuery: baseQueryWithReauth, tagTypes: ['Wishlist'],
  endpoints: (builder) => ({
    getWishlist: builder.query({ query: () => '/wishlist', providesTags: ['Wishlist'] }),
    addToWishlist: builder.mutation({ query: (productId) => ({ url: '/wishlist', method: 'POST', body: { productId } }), invalidatesTags: ['Wishlist'] }),
    removeFromWishlist: builder.mutation({ query: (productId) => ({ url: `/wishlist/${productId}`, method: 'DELETE' }), invalidatesTags: ['Wishlist'] }),
    moveToCart: builder.mutation({ query: (productId) => ({ url: `/wishlist/${productId}/move-to-cart`, method: 'POST' }), invalidatesTags: ['Wishlist', 'Cart'] }),
  }),
})
export const { useGetWishlistQuery, useAddToWishlistMutation, useRemoveFromWishlistMutation, useMoveToCartMutation } = wishlistApi
