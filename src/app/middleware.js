import { CART_STORAGE_KEY, ORDERS_STORAGE_KEY, PREFERENCES_STORAGE_KEY, writeStorage } from './storage.js'

export const analyticsMiddleware = (store) => (next) => (action) => {
  const result = next(action)

  if (typeof action === 'object' && action !== null && typeof action.type === 'string') {
    console.info('[analytics]', {
      event: 'redux_action',
      actionType: action.type,
      timestamp: new Date().toISOString(),
    })
  }

  return result
}

export const persistenceMiddleware = (store) => (next) => (action) => {
  const result = next(action)
  const state = store.getState()

  if (['cart/addToCart', 'cart/setQuantity', 'cart/removeFromCart', 'cart/clearCart'].includes(action.type)) {
    writeStorage(CART_STORAGE_KEY, state.cart.items)
  }
  if (['products/setCategory', 'products/setSearch', 'products/setSortBy', 'products/clearFilters'].includes(action.type)) {
    writeStorage(PREFERENCES_STORAGE_KEY, {
      category: state.products.category,
      search: state.products.search,
      sortBy: state.products.sortBy,
    })
  }
  if (action.type === 'orders/placeOrder') {
    writeStorage(ORDERS_STORAGE_KEY, state.orders.items)
  }

  return result
}
