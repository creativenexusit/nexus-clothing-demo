import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQueryWithReauth } from '@/app/baseQuery'

export const adminAnalyticsApi = createApi({
  reducerPath: 'adminAnalyticsApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Analytics'],
  endpoints: (builder) => ({
    // GET /api/admin/analytics/dashboard
    getDashboardStats: builder.query({ query: () => '/admin/analytics/dashboard', providesTags: ['Analytics'] }),
    // GET /api/admin/analytics/sales?period=30
    getSalesAnalytics: builder.query({ query: (params = {}) => ({ url: '/admin/analytics/sales', params }) }),
    // GET /api/admin/analytics/customers
    getCustomerAnalytics: builder.query({ query: () => '/admin/analytics/customers' }),
    // GET /api/admin/analytics/products
    getProductPerformance: builder.query({ query: () => '/admin/analytics/products' }),
    // GET /api/admin/analytics/campaign
    getCampaignAnalytics: builder.query({ query: () => '/admin/analytics/campaign' }),
    // GET /api/admin/analytics/distribution
    getDistributionAnalytics: builder.query({ query: () => '/admin/analytics/distribution', providesTags: ['Analytics'] }),
  }),
})

export const { 
  useGetDashboardStatsQuery, 
  useGetSalesAnalyticsQuery, 
  useGetCustomerAnalyticsQuery, 
  useGetProductPerformanceQuery, 
  useGetCampaignAnalyticsQuery,
  useGetDistributionAnalyticsQuery
} = adminAnalyticsApi
