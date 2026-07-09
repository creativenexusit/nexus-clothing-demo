import { createSlice } from '@reduxjs/toolkit'
const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    cartOpen: false,
    searchOpen: false,
    mobileMenuOpen: false,
    otpModalOpen: false,
    sizeChartOpen: false,
    globalLoading: false,
  },
  reducers: {
    toggleCart: (state) => { state.cartOpen = !state.cartOpen },
    setCartOpen: (state, action) => { state.cartOpen = action.payload },
    toggleSearch: (state) => { state.searchOpen = !state.searchOpen },
    toggleMobileMenu: (state) => { state.mobileMenuOpen = !state.mobileMenuOpen },
    closeMobileMenu: (state) => { state.mobileMenuOpen = false },
    setOTPModal: (state, action) => { state.otpModalOpen = action.payload },
    setSizeChart: (state, action) => { state.sizeChartOpen = action.payload },
    setGlobalLoading: (state, action) => { state.globalLoading = action.payload },
  },
})
export const { toggleCart, setCartOpen, toggleSearch, toggleMobileMenu, closeMobileMenu, setOTPModal, setSizeChart, setGlobalLoading } = uiSlice.actions
export default uiSlice.reducer
