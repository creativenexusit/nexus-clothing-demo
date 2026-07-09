import { createSlice } from '@reduxjs/toolkit'
import { authApi } from './authApi'

const initialState = {
  user: null,
  accessToken: null,
  isAuthenticated: false,
  isLoading: false,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (state, action) => {
      const { user, accessToken } = action.payload
      state.user = user
      state.accessToken = accessToken
      state.isAuthenticated = true
    },
    setAccessToken: (state, action) => {
      state.accessToken = action.payload
    },
    logout: (state) => {
      state.user = null
      state.accessToken = null
      state.isAuthenticated = false
    },
  },
  extraReducers: (builder) => {
    // Auto update state on successful OTP verify
    builder.addMatcher(authApi.endpoints.verifyOTP.matchFulfilled, (state, action) => {
      if (action.payload.success) {
        state.user = action.payload.data.user
        state.accessToken = action.payload.data.accessToken
        state.isAuthenticated = true
      }
    })
    
    // Auto update state on successful admin login
    builder.addMatcher(authApi.endpoints.adminLogin.matchFulfilled, (state, action) => {
      if (action.payload.success) {
        state.user = action.payload.data.user
        state.accessToken = action.payload.data.accessToken
        state.isAuthenticated = true
      }
    })

    // Auto update state on autoLogin without OTP
    builder.addMatcher(authApi.endpoints.sendOTP.matchFulfilled, (state, action) => {
      if (action.payload.success && action.payload.autoLogin) {
        state.user = action.payload.data.user
        state.accessToken = action.payload.data.accessToken
        state.isAuthenticated = true
      }
    })
    builder.addMatcher(authApi.endpoints.logout.matchFulfilled, (state) => {
      state.user = null
      state.accessToken = null
      state.isAuthenticated = false
    })
  },
})

export const { setCredentials, setAccessToken, logout } = authSlice.actions
export default authSlice.reducer

// Selectors
export const selectCurrentUser = (state) => state.auth.user
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated
export const selectUserRole = (state) => state.auth.user?.role
