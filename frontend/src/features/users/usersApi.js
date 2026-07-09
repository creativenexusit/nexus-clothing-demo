import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQueryWithReauth } from '@/app/baseQuery'

export const usersApi = createApi({
  reducerPath: 'usersApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Profile'],
  endpoints: (builder) => ({
    // GET /api/users/profile
    getProfile: builder.query({ query: () => '/users/profile', providesTags: ['Profile'] }),
    // PUT /api/users/profile
    updateProfile: builder.mutation({ query: (data) => ({ url: '/users/profile', method: 'PUT', body: data }), invalidatesTags: ['Profile'] }),
    // POST /api/users/addresses
    addAddress: builder.mutation({ query: (data) => ({ url: '/users/addresses', method: 'POST', body: data }), invalidatesTags: ['Profile'] }),
    // PUT /api/users/addresses/:id
    updateAddress: builder.mutation({ query: ({ id, ...data }) => ({ url: `/users/addresses/${id}`, method: 'PUT', body: data }), invalidatesTags: ['Profile'] }),
    // DELETE /api/users/addresses/:id
    deleteAddress: builder.mutation({ query: (id) => ({ url: `/users/addresses/${id}`, method: 'DELETE' }), invalidatesTags: ['Profile'] }),
    // PATCH /api/users/addresses/:id/default
    setDefaultAddress: builder.mutation({ query: (id) => ({ url: `/users/addresses/${id}/default`, method: 'PATCH' }), invalidatesTags: ['Profile'] }),
  }),
})

export const { useGetProfileQuery, useUpdateProfileMutation, useAddAddressMutation, useUpdateAddressMutation, useDeleteAddressMutation, useSetDefaultAddressMutation } = usersApi
