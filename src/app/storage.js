export const CART_STORAGE_KEY = 'atelier-cart'
export const PREFERENCES_STORAGE_KEY = 'atelier-preferences'
export const ORDERS_STORAGE_KEY = 'atelier-orders'

export function readStorage(key, fallback) {
  if (typeof window === 'undefined') return fallback

  try {
    const stored = window.localStorage.getItem(key)
    return stored ? JSON.parse(stored) : fallback
  } catch (error) {
    console.warn(`Could not read ${key} from localStorage.`, error)
    return fallback
  }
}

export function writeStorage(key, value) {
  if (typeof window === 'undefined') return

  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch (error) {
    console.warn(`Could not save ${key} to localStorage.`, error)
  }
}
