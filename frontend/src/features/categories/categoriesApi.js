import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQueryWithReauth } from '@/app/baseQuery'

// ─── Backend routes: routes/catalog/category.routes.js ───────────────────────
// GET    /api/categories          → public
// GET    /api/categories/tree     → public
// GET    /api/categories/:slug    → public
// POST   /api/categories          → admin only
// PUT    /api/categories/:id      → admin only
// DELETE /api/categories/:id      → admin only (soft delete)

export const categoriesApi = createApi({
  reducerPath: 'categoriesApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Categories'],
  endpoints: (builder) => ({

    // ── Public ────────────────────────────────────────────────────────────────
    getCategories: builder.query({
      query: () => '/categories',
      providesTags: ['Categories'],
    }),

    getCategoryTree: builder.query({
      query: () => '/categories/tree',
      providesTags: ['Categories'],
    }),

    getCategoryBySlug: builder.query({
      query: (slug) => `/categories/${slug}`,
      providesTags: (result, error, slug) => [{ type: 'Categories', id: slug }],
    }),

    // ── Admin ─────────────────────────────────────────────────────────────────
    // POST /api/categories  (multipart — image upload)
    createCategory: builder.mutation({
      query: (formData) => ({ url: '/categories', method: 'POST', body: formData }),
      invalidatesTags: ['Categories'],
    }),

    // PUT /api/categories/:id  (multipart — image upload)
    updateCategory: builder.mutation({
      query: ({ id, formData }) => ({ url: `/categories/${id}`, method: 'PUT', body: formData }),
      invalidatesTags: ['Categories'],
    }),

    // DELETE /api/categories/:id  (soft delete)
    deleteCategory: builder.mutation({
      query: (id) => ({ url: `/categories/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Categories'],
    }),

  }),
})

export const {
  useGetCategoriesQuery,
  useGetCategoryTreeQuery,
  useGetCategoryBySlugQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
} = categoriesApi
