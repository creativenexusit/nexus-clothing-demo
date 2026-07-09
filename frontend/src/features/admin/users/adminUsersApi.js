import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQueryWithReauth } from '@/app/baseQuery'

export const adminUsersApi = createApi({
  reducerPath: 'adminUsersApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['AdminUsers'],
  endpoints: (builder) => ({
    // GET /api/admin/users?role=&isVIP=&search=&page=&limit=
    getUsers: builder.query({ query: (params = {}) => ({ url: '/admin/users', params }), providesTags: ['AdminUsers'] }),
    // GET /api/admin/users/:id
    getUserDetail: builder.query({ query: (id) => `/admin/users/${id}`, providesTags: (r, e, id) => [{ type: 'AdminUsers', id }] }),
    // PATCH /api/admin/users/:id/block
    blockUser: builder.mutation({ query: (id) => ({ url: `/admin/users/${id}/block`, method: 'PATCH' }), invalidatesTags: ['AdminUsers'] }),
    // PATCH /api/admin/users/:id/unblock
    unblockUser: builder.mutation({ query: (id) => ({ url: `/admin/users/${id}/unblock`, method: 'PATCH' }), invalidatesTags: ['AdminUsers'] }),
    // PATCH /api/admin/users/:id/vip
    tagVIP: builder.mutation({ query: ({ id, ...data }) => ({ url: `/admin/users/${id}/vip`, method: 'PATCH', body: data }), invalidatesTags: ['AdminUsers'] }),
    // PATCH /api/admin/users/:id/role
    changeRole: builder.mutation({ query: ({ id, ...data }) => ({ url: `/admin/users/${id}/role`, method: 'PATCH', body: data }), invalidatesTags: ['AdminUsers'] }),
    // GET /api/admin/users/fraud/list
    getFraudulentUsers: builder.query({ query: (params = {}) => ({ url: '/admin/users/fraud/list', params }), providesTags: ['AdminUsers'] }),
    // POST /api/admin/users/:id/fraud-check
    checkThirdPartyFraud: builder.mutation({ query: (id) => ({ url: `/admin/users/${id}/fraud-check`, method: 'POST' }), invalidatesTags: ['AdminUsers'] }),
  }),
})

export const { useGetUsersQuery, useGetUserDetailQuery, useBlockUserMutation, useUnblockUserMutation, useTagVIPMutation, useChangeRoleMutation, useGetFraudulentUsersQuery, useCheckThirdPartyFraudMutation } = adminUsersApi
