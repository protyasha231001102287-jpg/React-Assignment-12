import { createSlice } from '@reduxjs/toolkit'
import { ORDERS_STORAGE_KEY, readStorage } from '../../app/storage.js'

const savedOrders = readStorage(ORDERS_STORAGE_KEY, [])

const ordersSlice = createSlice({
  name: 'orders',
  initialState: { items: Array.isArray(savedOrders) ? savedOrders : [] },
  reducers: {
    placeOrder(state, action) {
      state.items.unshift(action.payload)
    },
  },
})

export const { placeOrder } = ordersSlice.actions
export default ordersSlice.reducer
