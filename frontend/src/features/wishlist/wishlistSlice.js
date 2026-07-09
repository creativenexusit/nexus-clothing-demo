import { createSlice } from '@reduxjs/toolkit'
const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: { items: [] },
  reducers: {
    toggleWishlistItem: (state, action) => {
      const idx = state.items.findIndex((id) => id === action.payload)
      if (idx >= 0) state.items.splice(idx, 1)
      else state.items.push(action.payload)
    },
    setWishlistItems: (state, action) => { state.items = action.payload },
  },
})
export const { toggleWishlistItem, setWishlistItems } = wishlistSlice.actions
export default wishlistSlice.reducer
export const selectWishlistIds = (state) => state.wishlist.items
export const selectIsWishlisted = (productId) => (state) => state.wishlist.items.includes(productId)
