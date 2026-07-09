import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQueryWithReauth } from '@/app/baseQuery'

export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Auth'],
  endpoints: (builder) => ({

    // ── Customer: Phone + OTP / Auto-login ───────────────────────────────────
    // POST /api/auth/send-otp
    // Response: { autoLogin: true/false }
    // If autoLogin === true → user is already logged in, skip verifyOTP
    // If autoLogin === false → show OTP input, call verifyOTP next
    sendOTP: builder.mutation({
      query: (data) => ({ url: '/auth/send-otp', method: 'POST', body: data }),
    }),

    // POST /api/auth/verify-otp  — only needed if autoLogin === false
    verifyOTP: builder.mutation({
      query: (data) => ({ url: '/auth/verify-otp', method: 'POST', body: data }),
      invalidatesTags: ['Auth'],
    }),

    // ── Admin / Staff: Phone + Password ──────────────────────────────────────
    // POST /api/auth/admin-login
    adminLogin: builder.mutation({
      query: (data) => ({ url: '/auth/admin-login', method: 'POST', body: data }),
      invalidatesTags: ['Auth'],
    }),

    // ── Password (Admin/Staff only) ───────────────────────────────────────────
    // PATCH /api/auth/change-password
    changePassword: builder.mutation({
      query: (data) => ({ url: '/auth/change-password', method: 'PATCH', body: data }),
    }),

    // ── Token & Session ───────────────────────────────────────────────────────
    // POST /api/auth/refresh — called automatically by baseQuery on 401
    refreshToken: builder.mutation({
      query: () => ({ url: '/auth/refresh', method: 'POST' }),
    }),

    // POST /api/auth/logout — current device
    logout: builder.mutation({
      query: () => ({ url: '/auth/logout', method: 'POST' }),
      invalidatesTags: ['Auth'],
    }),

    // POST /api/auth/logout-all — all devices
    logoutAll: builder.mutation({
      query: () => ({ url: '/auth/logout-all', method: 'POST' }),
      invalidatesTags: ['Auth'],
    }),

    // GET /api/auth/me
    getMe: builder.query({
      query: () => '/auth/me',
      providesTags: ['Auth'],
    }),

  }),
})

export const {
  useSendOTPMutation,
  useVerifyOTPMutation,
  useAdminLoginMutation,
  useChangePasswordMutation,
  useRefreshTokenMutation,
  useLogoutMutation,
  useLogoutAllMutation,
  useGetMeQuery,
} = authApi
