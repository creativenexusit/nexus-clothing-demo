import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQueryWithReauth } from '@/app/baseQuery'

export const adminLogsApi = createApi({
  reducerPath: 'adminLogsApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['AuditLogs'],
  endpoints: (builder) => ({
    // GET /api/admin/logs?page=1&limit=20&search=...
    getAdminLogs: builder.query({
      query: (params = {}) => ({ url: '/admin/logs', params }),
      providesTags: ['AuditLogs'],
    }),
    // GET /api/admin/logs/stats
    getLogStats: builder.query({
      query: () => '/admin/logs/stats',
      providesTags: ['AuditLogs'],
    }),
  }),
})

export const { useGetAdminLogsQuery, useGetLogStatsQuery } = adminLogsApi
