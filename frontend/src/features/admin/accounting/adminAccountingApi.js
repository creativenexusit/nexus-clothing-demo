import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQueryWithReauth } from '@/app/baseQuery'
export const adminAccountingApi = createApi({ reducerPath: 'adminAccountingApi', baseQuery: baseQueryWithReauth, tagTypes: ['Accounting'],
  endpoints: (builder) => ({
    getProductFinancials: builder.query({ query: () => '/admin/accounting/product-financials', providesTags: ['Accounting'] }),
    getPLReport: builder.query({ query: (params) => ({ url: '/admin/accounting/pl-report', params }) }),
    getExpenses: builder.query({ query: () => '/admin/accounting/expenses', providesTags: ['Accounting'] }),
    addExpense: builder.mutation({ query: (data) => ({ url: '/admin/accounting/expenses', method: 'POST', body: data }), invalidatesTags: ['Accounting'] }),
    getBatchHistory: builder.query({ query: (params) => ({ url: '/admin/accounting/batches', params }), providesTags: ['Accounting'] }),
    addBatch: builder.mutation({ query: (data) => ({ url: '/admin/accounting/batches', method: 'POST', body: data }), invalidatesTags: ['Accounting'] }),
  }),
})
export const { useGetProductFinancialsQuery, useGetPLReportQuery, useGetExpensesQuery, useAddExpenseMutation, useGetBatchHistoryQuery, useAddBatchMutation } = adminAccountingApi
