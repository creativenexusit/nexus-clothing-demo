import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

/**
 * Base API configuration shared by all RTK Query APIs.
 * All APIs use this base query with JWT from store.
 */
export const baseQuery = fetchBaseQuery({
  baseUrl: '/api',
  credentials: 'include', // send httpOnly cookies automatically
  prepareHeaders: (headers, { getState }) => {
    const token = getState().auth?.accessToken
    if (token) {
      headers.set('authorization', `Bearer ${token}`)
    }
    return headers
  },
})

/**
 * Base query with automatic token refresh on 401
 */
import { authApi } from '@features/auth/authApi'

export const baseQueryWithReauth = async (args, api, extraOptions) => {
  let result = await baseQuery(args, api, extraOptions)

  if (result?.error?.status === 401) {
    // Try to refresh token
    const refreshResult = await baseQuery(
      { url: '/auth/refresh', method: 'POST' },
      api,
      extraOptions
    )
    if (refreshResult?.data?.success) {
      const { accessToken } = refreshResult.data.data
      api.dispatch({ type: 'auth/setAccessToken', payload: accessToken })
      // Retry original request
      result = await baseQuery(args, api, extraOptions)
    } else {
      // Refresh failed → logout
      api.dispatch({ type: 'auth/logout' })
    }
  }

  return result
}
