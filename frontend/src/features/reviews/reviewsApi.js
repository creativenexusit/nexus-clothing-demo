import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQueryWithReauth } from '@/app/baseQuery'

export const reviewsApi = createApi({
  reducerPath: 'reviewsApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Reviews', 'Product'],
  endpoints: (builder) => ({
    getReviews: builder.query({
      query: (params = {}) => ({ url: '/reviews', params }),
      providesTags: ['Reviews'],
    }),
    createReview: builder.mutation({
      query: (data) => ({
        url: '/reviews',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Reviews', 'Product'],
    }),
    deleteReview: builder.mutation({
      query: (id) => ({
        url: `/reviews/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Reviews', 'Product'],
    }),
  }),
})

export const { useGetReviewsQuery, useCreateReviewMutation, useDeleteReviewMutation } = reviewsApi
