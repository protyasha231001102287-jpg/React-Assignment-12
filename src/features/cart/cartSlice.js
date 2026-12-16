import { createSlice } from '@reduxjs/toolkit'
import { CART_STORAGE_KEY, readStorage } from '../../app/storage.js'

const savedItems = readStorage(CART_STORAGE_KEY, [])

const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: Array.isArray(savedItems) ? savedItems : [] },
  reducers: {
    addToCart(state, action) {
      const product = action.payload
      const existing = state.items.find((item) => item.id === product.id)
      if (existing) existing.quantity += 1
      else state.items.push({ ...product, quantity: 1 })
    },
    setQuantity(state, action) {
      const { id, quantity } = action.payload
      const item = state.items.find((entry) => entry.id === id)
      if (item) item.quantity = Math.max(1, Math.floor(Number(quantity) || 1))
    },
    removeFromCart(state, action) {
      state.items = state.items.filter((item) => item.id !== action.payload)
    },
    clearCart(state) {
      state.items = []
    },
  },
})

export const { addToCart, setQuantity, removeFromCart, clearCart } = cartSlice.actions
export default cartSlice.reducer
