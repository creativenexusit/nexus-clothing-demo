import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQueryWithReauth } from '@/app/baseQuery'

export const adminCategoriesApi = createApi({
  reducerPath: 'adminCategoriesApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['AdminCategories'],
  endpoints: (builder) => ({
    
    // GET /api/categories
    getAdminCategories: builder.query({
      query: () => '/categories',
      providesTags: ['AdminCategories'],
    }),

    // GET /api/categories/tree
    getAdminCategoryTree: builder.query({
      query: () => '/categories/tree',
      providesTags: ['AdminCategories'],
    }),

    // POST /api/categories (FormData)
    createCategory: builder.mutation({
      query: (formData) => ({
        url: '/categories',
        method: 'POST',
        body: formData,
      }),
      invalidatesTags: ['AdminCategories'],
    }),

    // PUT /api/categories/:id (FormData)
    updateCategory: builder.mutation({
      query: ({ id, formData }) => ({
        url: `/categories/${id}`,
        method: 'PUT',
        body: formData,
      }),
      invalidatesTags: ['AdminCategories'],
    }),

    // DELETE /api/categories/:id
    deleteCategory: builder.mutation({
      query: (id) => ({
        url: `/categories/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['AdminCategories'],
    }),
  }),
})

export const {
  useGetAdminCategoriesQuery,
  useGetAdminCategoryTreeQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
} = adminCategoriesApi
