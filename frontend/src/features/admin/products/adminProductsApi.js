import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQueryWithReauth } from '@/app/baseQuery'

// ─── Backend routes: routes/admin/adminProduct.routes.js ─────────────────────
// GET    /api/admin/products                → list with filters
// POST   /api/admin/products                → create (multipart)
// PUT    /api/admin/products/:id            → update (multipart)
// DELETE /api/admin/products/:id            → soft delete
// DELETE /api/admin/products/:id/permanent  → hard delete (Cloudinary + DB)
// PATCH  /api/admin/products/:id/stock      → update variant stock
// PATCH  /api/admin/products/:id/toggle-active → activate/deactivate

export const adminProductsApi = createApi({
  reducerPath: 'adminProductsApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['AdminProducts', 'StockLogs', 'Brands'],
  endpoints: (builder) => ({
    
    // ─── BRANDS ─────────────────────────────────────────────────────────────
    getAdminBrands: builder.query({
      query: () => '/admin/brands',
      providesTags: ['Brands'],
    }),
    createBrand: builder.mutation({
      query: (formData) => ({ url: '/admin/brands', method: 'POST', body: formData }),
      invalidatesTags: ['Brands'],
    }),
    updateBrand: builder.mutation({
      query: ({ id, formData }) => ({ url: `/admin/brands/${id}`, method: 'PUT', body: formData }),
      invalidatesTags: ['Brands'],
    }),
    deleteBrand: builder.mutation({
      query: (id) => ({ url: `/admin/brands/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Brands'],
    }),

    // GET /api/admin/products?search=&category=&isActive=&page=&limit=
    getAdminProducts: builder.query({
      query: (params = {}) => ({ url: '/admin/products', params }),
      providesTags: ['AdminProducts'],
    }),

    // GET /api/admin/products/:id
    getAdminProductById: builder.query({
      query: (id) => `/admin/products/${id}`,
      providesTags: ['AdminProducts'],
    }),

    // POST /api/admin/products  (FormData — images field)
    createProduct: builder.mutation({
      query: (formData) => ({ url: '/admin/products', method: 'POST', body: formData }),
      invalidatesTags: ['AdminProducts'],
    }),

    // PUT /api/admin/products/:id  (FormData)
    updateProduct: builder.mutation({
      query: ({ id, formData }) => ({ url: `/admin/products/${id}`, method: 'PUT', body: formData }),
      invalidatesTags: ['AdminProducts'],
    }),

    // DELETE /api/admin/products/:id  → soft delete (product hidden, DB doc kept)
    deleteProduct: builder.mutation({
      query: (id) => ({ url: `/admin/products/${id}`, method: 'DELETE' }),
      invalidatesTags: ['AdminProducts'],
    }),

    // DELETE /api/admin/products/:id/permanent → hard delete (removes Cloudinary + wishlist refs)
    permanentDeleteProduct: builder.mutation({
      query: (id) => ({ url: `/admin/products/${id}/permanent`, method: 'DELETE' }),
      invalidatesTags: ['AdminProducts'],
    }),

    // PATCH /api/admin/products/:id/stock  body: { variantId, stockChange }
    updateStock: builder.mutation({
      query: ({ id, ...data }) => ({ url: `/admin/products/${id}/stock`, method: 'PATCH', body: data }),
      invalidatesTags: ['AdminProducts'],
    }),

    // PATCH /api/admin/products/:id/toggle-active
    toggleProductActive: builder.mutation({
      query: (id) => ({ url: `/admin/products/${id}/toggle-active`, method: 'PATCH' }),
      invalidatesTags: ['AdminProducts'],
    }),

    // GET /api/admin/products/category-counts
    getAdminCategoryCounts: builder.query({
      query: () => '/admin/products/category-counts',
      providesTags: ['AdminProducts'],
    }),

    // PATCH /api/admin/products/:id/display-order
    updateDisplayOrder: builder.mutation({
      query: ({ id, displayOrder }) => ({
        url: `/admin/products/${id}/display-order`,
        method: 'PATCH',
        body: { displayOrder },
      }),
      invalidatesTags: ['AdminProducts'],
    }),

    // GET /api/admin/products/dead-stock/list
    getDeadStock: builder.query({
      query: (params = {}) => ({ url: '/admin/products/dead-stock/list', params }),
      providesTags: ['AdminProducts'],
    }),

    // PATCH /api/admin/products/:id/remove-dead-stock
    removeDeadStock: builder.mutation({
      query: (id) => ({ url: `/admin/products/${id}/remove-dead-stock`, method: 'PATCH' }),
      invalidatesTags: ['AdminProducts'],
    }),

    // GET /api/admin/products/inventory/logs
    getStockLogs: builder.query({
      query: (params = {}) => ({ url: '/admin/products/inventory/logs', params }),
      providesTags: ['StockLogs'],
    }),

  }),
})

export const {
  useGetAdminProductsQuery,
  useGetAdminProductByIdQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
  usePermanentDeleteProductMutation,
  useUpdateStockMutation,
  useToggleProductActiveMutation,
  useGetDeadStockQuery,
  useRemoveDeadStockMutation,
  useGetAdminCategoryCountsQuery,
  useUpdateDisplayOrderMutation,
  useGetStockLogsQuery,
  useGetAdminBrandsQuery,
  useCreateBrandMutation,
  useUpdateBrandMutation,
  useDeleteBrandMutation,
} = adminProductsApi
