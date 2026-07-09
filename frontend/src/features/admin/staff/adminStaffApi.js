import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQueryWithReauth } from '@/app/baseQuery'

export const adminStaffApi = createApi({
  reducerPath: 'adminStaffApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Staff'],
  endpoints: (builder) => ({
    getStaff: builder.query({
      query: () => '/admin/staff',
      providesTags: ['Staff'],
    }),

    createStaff: builder.mutation({
      query: (data) => ({
        url: '/admin/staff',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Staff'],
    }),

    updateStaff: builder.mutation({
      query: ({ id, ...data }) => ({
        url: `/admin/staff/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['Staff'],
    }),

    deleteStaff: builder.mutation({
      query: (id) => ({
        url: `/admin/staff/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Staff'],
    }),
  }),
})

export const {
  useGetStaffQuery,
  useCreateStaffMutation,
  useUpdateStaffMutation,
  useDeleteStaffMutation,
} = adminStaffApi

// trigger vite reload
