import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQueryWithReauth } from '@/app/baseQuery'
export const staffOrdersApi = createApi({ reducerPath: 'staffOrdersApi', baseQuery: baseQueryWithReauth, tagTypes: ['StaffOrders'],
  endpoints: (builder) => ({
    getAssignedOrders: builder.query({ query: (params) => ({ url: '/staff/orders', params }), providesTags: ['StaffOrders'] }),
    updateStaffOrderStatus: builder.mutation({ query: ({ id, ...data }) => ({ url: `/staff/orders/${id}/status`, method: 'PATCH', body: data }), invalidatesTags: ['StaffOrders'] }),
    addTracking: builder.mutation({ query: ({ id, ...data }) => ({ url: `/staff/orders/${id}/tracking`, method: 'PATCH', body: data }), invalidatesTags: ['StaffOrders'] }),
  }),
})
export const { useGetAssignedOrdersQuery, useUpdateStaffOrderStatusMutation, useAddTrackingMutation } = staffOrdersApi
