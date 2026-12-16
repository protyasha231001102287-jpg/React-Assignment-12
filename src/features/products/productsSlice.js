import { createAsyncThunk, createEntityAdapter, createSlice, createSelector } from '@reduxjs/toolkit'
import axios from 'axios'
import { PREFERENCES_STORAGE_KEY, readStorage } from '../../app/storage.js'

const productAdapter = createEntityAdapter()
const savedPreferences = readStorage(PREFERENCES_STORAGE_KEY, {})

export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get('https://fakestoreapi.com/products', { timeout: 12000 })
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message || 'Unable to load products.')
    }
  },
  {
    condition: (_, { getState }) => ['idle', 'failed'].includes(getState().products.status),
  },
)

const productsSlice = createSlice({
  name: 'products',
  initialState: productAdapter.getInitialState({
    status: 'idle',
    error: null,
    category: savedPreferences.category || 'all',
    search: savedPreferences.search || '',
    sortBy: savedPreferences.sortBy || 'featured',
  }),
  reducers: {
    setCategory(state, action) {
      state.category = action.payload
    },
    setSearch(state, action) {
      state.search = action.payload
    },
    setSortBy(state, action) {
      state.sortBy = action.payload
    },
    clearFilters(state) {
      state.category = 'all'
      state.search = ''
      state.sortBy = 'featured'
    },
  },
  extraReducers(builder) {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = 'succeeded'
        productAdapter.setAll(state, action.payload)
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload || action.error.message || 'Unable to load products.'
      })
  },
})

export const { setCategory, setSearch, setSortBy, clearFilters } = productsSlice.actions
export const productSelectors = productAdapter.getSelectors((state) => state.products)
export const selectCategories = createSelector([productSelectors.selectAll], (products) => [
  ...new Set(products.map((product) => product.category)),
])

export const selectVisibleProducts = createSelector(
  [
    productSelectors.selectAll,
    (state) => state.products.category,
    (state) => state.products.search,
    (state) => state.products.sortBy,
  ],
  (products, category, search, sortBy) => {
    const query = search.trim().toLowerCase()
    const visible = products.filter((product) => {
      const matchesCategory = category === 'all' || product.category === category
      const matchesSearch = !query || `${product.title} ${product.description} ${product.category}`.toLowerCase().includes(query)
      return matchesCategory && matchesSearch
    })

    if (sortBy === 'price-low') return [...visible].sort((a, b) => a.price - b.price)
    if (sortBy === 'price-high') return [...visible].sort((a, b) => b.price - a.price)
    if (sortBy === 'rating') return [...visible].sort((a, b) => b.rating.rate - a.rating.rate)
    return visible
  },
)

export default productsSlice.reducer
