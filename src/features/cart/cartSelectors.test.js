import { configureStore } from '@reduxjs/toolkit'
import axios from 'axios'
import { describe, expect, it, vi } from 'vitest'
import cartReducer, { addToCart, setQuantity } from './cartSlice.js'
import { selectCartCount, selectCartTotals } from './cartSelectors.js'
import productsReducer, { fetchProducts, selectVisibleProducts, setCategory, setSearch, setSortBy } from '../products/productsSlice.js'

const sampleProduct = { id: 1, title: 'Desk lamp', category: 'home', price: 60, image: '/lamp.png', description: 'A small brass lamp', rating: { rate: 4.8, count: 10 } }

describe('cart slice and selectors', () => {
  it('adds matching products as quantities and prevents a zero quantity', () => {
    let state = cartReducer(undefined, addToCart(sampleProduct))
    state = cartReducer(state, addToCart(sampleProduct))
    state = cartReducer(state, setQuantity({ id: 1, quantity: 0 }))

    expect(state.items[0].quantity).toBe(1)
    expect(selectCartCount({ cart: state })).toBe(1)
  })

  it('calculates bulk discount, GST, delivery, and final total', () => {
    const state = { cart: { items: [{ ...sampleProduct, quantity: 2 }] } }

    expect(selectCartTotals(state)).toEqual({
      subtotal: 120,
      discount: 12,
      tax: 5.4,
      shipping: 0,
      total: 113.4,
    })
  })
})

describe('products slice', () => {
  it('filters by category and search, then sorts by price', () => {
    let state = productsReducer(undefined, fetchProducts.fulfilled([
      sampleProduct,
      { ...sampleProduct, id: 2, title: 'Travel mug', category: 'kitchen', price: 25 },
      { ...sampleProduct, id: 3, title: 'Reading light', price: 35 },
    ], 'request-id'))
    state = productsReducer(state, setCategory('home'))
    state = productsReducer(state, setSearch('light'))
    state = productsReducer(state, setSortBy('price-low'))

    expect(selectVisibleProducts({ products: state }).map((product) => product.id)).toEqual([3])
  })

  it('tracks pending, successful, and failed async fetch states', () => {
    let state = productsReducer(undefined, fetchProducts.pending('request-id'))
    expect(state.status).toBe('loading')
    state = productsReducer(state, fetchProducts.fulfilled([sampleProduct], 'request-id'))
    expect(state.status).toBe('succeeded')
    expect(state.ids).toEqual([1])
    state = productsReducer(state, fetchProducts.rejected(new Error('offline'), 'request-id', undefined, 'Network unavailable'))
    expect(state.status).toBe('failed')
    expect(state.error).toBe('Network unavailable')
  })

  it('dispatches the API thunk and exposes fulfilled product data', async () => {
    const products = [sampleProduct]
    const request = vi.spyOn(axios, 'get').mockResolvedValue({ data: products })
    const store = configureStore({ reducer: { products: productsReducer } })

    await store.dispatch(fetchProducts())

    expect(request).toHaveBeenCalledWith('https://fakestoreapi.com/products', { timeout: 12000 })
    expect(store.getState().products.status).toBe('succeeded')
    expect(store.getState().products.entities[1]).toEqual(sampleProduct)
    request.mockRestore()
  })

  it('converts an API rejection into a visible error state', async () => {
    const request = vi.spyOn(axios, 'get').mockRejectedValue(new Error('offline'))
    const store = configureStore({ reducer: { products: productsReducer } })

    await store.dispatch(fetchProducts())

    expect(store.getState().products.status).toBe('failed')
    expect(store.getState().products.error).toBe('offline')
    request.mockRestore()
  })
})
