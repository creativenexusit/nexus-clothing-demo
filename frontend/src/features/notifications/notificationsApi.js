import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQueryWithReauth } from '@/app/baseQuery'
export const notificationsApi = createApi({ reducerPath: 'notificationsApi', baseQuery: baseQueryWithReauth, tagTypes: ['Notifications'],
  endpoints: (builder) => ({
    getNotifications: builder.query({ query: () => '/notifications', providesTags: ['Notifications'] }),
    markRead: builder.mutation({ query: (id) => ({ url: `/notifications/${id}/read`, method: 'PATCH' }), invalidatesTags: ['Notifications'] }),
    markAllRead: builder.mutation({ query: () => ({ url: '/notifications/read-all', method: 'PATCH' }), invalidatesTags: ['Notifications'] }),
  }),
})
export const { useGetNotificationsQuery, useMarkReadMutation, useMarkAllReadMutation } = notificationsApi
