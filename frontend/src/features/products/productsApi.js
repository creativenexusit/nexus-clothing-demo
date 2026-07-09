import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQueryWithReauth } from '@/app/baseQuery'

export const productsApi = createApi({
  reducerPath: 'productsApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Products', 'Product'],
  endpoints: (builder) => ({
    // GET /api/products?category=&search=&page=&limit=&sort=&minPrice=&maxPrice=&size=&color=
    getProducts: builder.query({
      query: (params = {}) => ({ url: '/products', params }),
      providesTags: ['Products'],
    }),
    // GET /api/products/featured
    getFeaturedProducts: builder.query({
      query: () => '/products/featured',
      providesTags: ['Products'],
    }),
    // GET /api/products/new-arrivals
    getNewArrivals: builder.query({
      query: () => '/products/new-arrivals',
      providesTags: ['Products'],
    }),
    // GET /api/products/:slug
    getProductBySlug: builder.query({
      query: (slug) => `/products/${slug}`,
      providesTags: (result, error, slug) => [{ type: 'Product', id: slug }],
    }),
    // GET /api/products/:slug/related
    getRelatedProducts: builder.query({
      query: (slug) => `/products/${slug}/related`,
    }),
    // PATCH /api/products/:id/view
    incrementProductView: builder.mutation({
      query: (id) => ({ url: `/products/${id}/view`, method: 'PATCH' }),
    }),
  }),
})

export const {
  useGetProductsQuery,
  useGetFeaturedProductsQuery,
  useGetNewArrivalsQuery,
  useGetProductBySlugQuery,
  useGetRelatedProductsQuery,
  useIncrementProductViewMutation,
} = productsApi
