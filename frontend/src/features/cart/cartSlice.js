import { createSlice } from '@reduxjs/toolkit'

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: [],       // { productId, variantId, name, image, size, color, unitPrice, quantity }
    coupon: null,    // { code, discount, discountAmount }
  },
  reducers: {
    addItem: (state, action) => {
      const existing = state.items.find(
        (i) => i.productId === action.payload.productId && i.variantId === action.payload.variantId
      )
      if (existing) {
        existing.quantity = Math.min(existing.quantity + action.payload.quantity, 50)
      } else {
        state.items.push(action.payload)
      }
    },
    removeItem: (state, action) => {
      state.items = state.items.filter(
        (i) => !(i.productId === action.payload.productId && i.variantId === action.payload.variantId)
      )
    },
    updateQuantity: (state, action) => {
      const item = state.items.find(
        (i) => i.productId === action.payload.productId && i.variantId === action.payload.variantId
      )
      if (item) item.quantity = Math.max(1, Math.min(action.payload.quantity, 50))
    },
    clearCart: (state) => {
      state.items = []
      state.coupon = null
    },
    setCoupon: (state, action) => {
      state.coupon = action.payload
    },
    removeCoupon: (state) => {
      state.coupon = null
    },
  },
})

export const { addItem, removeItem, updateQuantity, clearCart, setCoupon, removeCoupon } = cartSlice.actions
export default cartSlice.reducer

// Selectors
export const selectCartItems = (state) => state.cart.items
export const selectCartCount = (state) => state.cart.items.reduce((sum, i) => sum + i.quantity, 0)
export const selectCartSubtotal = (state) =>
  state.cart.items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0)
export const selectCartCoupon = (state) => state.cart.coupon
export const selectCartTotal = (state) => {
  const sub = selectCartSubtotal(state)
  const disc = state.cart.coupon?.discountAmount || 0
  return Math.max(0, sub - disc)
}
