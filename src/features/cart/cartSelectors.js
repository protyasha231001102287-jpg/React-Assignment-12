import { createSelector } from '@reduxjs/toolkit'

export const selectCartItems = (state) => state.cart.items

export const selectCartCount = createSelector([selectCartItems], (items) =>
  items.reduce((count, item) => count + item.quantity, 0),
)

const roundCurrency = (value) => Math.round((value + Number.EPSILON) * 100) / 100

export const selectCartTotals = createSelector([selectCartItems], (items) => {
  const subtotal = roundCurrency(items.reduce((sum, item) => sum + item.price * item.quantity, 0))
  const discount = subtotal >= 100 ? roundCurrency(subtotal * 0.1) : 0
  const taxableAmount = roundCurrency(subtotal - discount)
  const tax = roundCurrency(taxableAmount * 0.05)
  const shipping = subtotal === 0 || subtotal >= 50 ? 0 : 6

  return {
    subtotal,
    discount,
    tax,
    shipping,
    total: roundCurrency(taxableAmount + tax + shipping),
  }
})
