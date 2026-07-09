import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQueryWithReauth } from '@/app/baseQuery'

export const adminOrdersApi = createApi({
  reducerPath: 'adminOrdersApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['AdminOrders'],
  endpoints: (builder) => ({
    // GET /api/admin/orders?status=&paymentStatus=&search=&page=&limit=
    getAllOrders: builder.query({ query: (params = {}) => ({ url: '/admin/orders', params }), providesTags: ['AdminOrders'] }),
    // GET /api/admin/orders/:id
    getAdminOrderDetail: builder.query({ query: (id) => `/admin/orders/${id}`, providesTags: (r, e, id) => [{ type: 'AdminOrders', id }] }),
    // PATCH /api/admin/orders/:id/status
    updateOrderStatus: builder.mutation({ query: ({ id, ...data }) => ({ url: `/admin/orders/${id}/status`, method: 'PATCH', body: data }), invalidatesTags: ['AdminOrders'] }),
    // PATCH /api/admin/orders/bulk-status
    updateBulkOrderStatus: builder.mutation({ query: (data) => ({ url: `/admin/orders/bulk-status`, method: 'PATCH', body: data }), invalidatesTags: ['AdminOrders'] }),
    // PATCH /api/admin/orders/:id/assign
    assignStaff: builder.mutation({ query: ({ id, ...data }) => ({ url: `/admin/orders/${id}/assign`, method: 'PATCH', body: data }), invalidatesTags: ['AdminOrders'] }),
    // POST /api/admin/orders
    createManualOrder: builder.mutation({ query: (data) => ({ url: '/admin/orders', method: 'POST', body: data }), invalidatesTags: ['AdminOrders'] }),
    // GET /api/admin/orders/returns/list
    getReturnedOrders: builder.query({ query: (params = {}) => ({ url: '/admin/orders/returns/list', params }), providesTags: ['AdminOrders'] }),
    // PATCH /api/admin/orders/:id/return-process
    processReturn: builder.mutation({ query: ({ id, ...data }) => ({ url: `/admin/orders/${id}/return-process`, method: 'PATCH', body: data }), invalidatesTags: ['AdminOrders'] }),
    // PATCH /api/admin/orders/:id/items/:itemId
    updateOrderItem: builder.mutation({ query: ({ id, itemId, ...data }) => ({ url: `/admin/orders/${id}/items/${itemId}`, method: 'PATCH', body: data }), invalidatesTags: ['AdminOrders'] }),
  }),
})

export const { useGetAllOrdersQuery, useGetAdminOrderDetailQuery, useUpdateOrderStatusMutation, useUpdateBulkOrderStatusMutation, useAssignStaffMutation, useCreateManualOrderMutation, useGetReturnedOrdersQuery, useProcessReturnMutation, useUpdateOrderItemMutation } = adminOrdersApi
