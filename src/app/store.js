import { configureStore } from '@reduxjs/toolkit'
import productsReducer from '../features/products/productsSlice.js'
import cartReducer from '../features/cart/cartSlice.js'
import authReducer from '../features/auth/authSlice.js'
import ordersReducer from '../features/orders/ordersSlice.js'
import { analyticsMiddleware, persistenceMiddleware } from './middleware.js'

export const store = configureStore({
  reducer: {
    products: productsReducer,
    cart: cartReducer,
    auth: authReducer,
    orders: ordersReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(persistenceMiddleware, analyticsMiddleware),
})
