import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchProducts, productSelectors, selectCategories, selectVisibleProducts, setCategory, setSearch, setSortBy } from './features/products/productsSlice.js'
import { addToCart, clearCart, removeFromCart, setQuantity } from './features/cart/cartSlice.js'
import { selectCartCount, selectCartItems, selectCartTotals } from './features/cart/cartSelectors.js'
import { login, logout } from './features/auth/authSlice.js'
import { placeOrder } from './features/orders/ordersSlice.js'

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
const formatMoney = (value) => money.format(value)
const prettify = (value) => value.replace(/(^\w|\s\w)/g, (letter) => letter.toUpperCase())

function Brand() {
  return <Link className="brand" to="/" aria-label="Forma home">forma<span>.</span></Link>
}

function Header() {
  const dispatch = useDispatch()
  const location = useLocation()
  const navigate = useNavigate()
  const user = useSelector((state) => state.auth.user)
  const count = useSelector(selectCartCount)
  const [query, setQuery] = useState('')

  useEffect(() => setQuery(''), [location.pathname])

  const submitSearch = (event) => {
    event.preventDefault()
    dispatch(setSearch(query))
    navigate('/shop')
  }

  return (
    <header className="site-header">
      <div className="header-inner">
        <Brand />
        <nav className="main-nav" aria-label="Main navigation">
          <Link to="/shop">Shop all</Link>
          <Link to="/shop?category=electronics">Objects</Link>
          <a href="#our-story">Our story</a>
        </nav>
        <form className="header-search" onSubmit={submitSearch}>
          <span aria-hidden="true" className="search-glyph">⌕</span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} aria-label="Search products" placeholder="Search the collection" />
          <button type="submit" aria-label="Submit search">↗</button>
        </form>
        <div className="header-actions">
          {user ? (
            <div className="signed-in-actions">
              <Link className="account-link" to="/orders" title="Order history">
                <span className="account-dot">{user.name?.slice(0, 1).toUpperCase()}</span>
                <span className="account-name">Orders</span>
              </Link>
              <button className="account-signout" onClick={() => dispatch(logout())} title="Sign out">Sign out</button>
            </div>
          ) : <Link className="account-link" to="/login" aria-label="Sign in">Sign in</Link>}
          <Link className="bag-link" to="/cart" aria-label={`Shopping bag, ${count} items`}>
            Bag <span className="bag-count">{count}</span>
          </Link>
        </div>
      </div>
    </header>
  )
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div><Brand /><p>Thoughtful things for<br />the everyday ritual.</p></div>
        <div className="footer-note"><span>GOOD THINGS, CONSIDERED.</span><span>Made for living well.</span></div>
      </div>
      <div className="footer-bottom">
        <span>© 2025 Forma Studio</span>
        <span>Footer credit: Protyasha Mukherjee | ID: 231001102287</span>
        <span>Designed with intention</span>
      </div>
    </footer>
  )
}

function ProductCard({ product, index = 0 }) {
  const dispatch = useDispatch()
  return (
    <article className="product-card" style={{ '--card-index': index }}>
      <Link to={`/products/${product.id}`} className="product-image-wrap">
        <span className="product-tag">{product.rating?.rate >= 4.5 ? 'BEST LOVED' : prettify(product.category)}</span>
        <img src={product.image} alt={product.title} loading="lazy" />
      </Link>
      <div className="product-card-info">
        <div>
          <Link to={`/products/${product.id}`} className="product-title">{product.title}</Link>
          <span className="product-category">{prettify(product.category)}</span>
        </div>
        <div className="product-card-bottom">
          <span className="product-price">{formatMoney(product.price)}</span>
          <button className="quick-add" onClick={() => dispatch(addToCart(product))} aria-label={`Add ${product.title} to bag`}>+</button>
        </div>
      </div>
    </article>
  )
}

function LoadingGrid() {
  return <div className="product-grid" aria-label="Loading products">{[0, 1, 2, 3].map((item) => <div className="skeleton-card" key={item}><div className="skeleton-image" /><div className="skeleton-line" /><div className="skeleton-line short" /></div>)}</div>
}

function ProductStatus({ status, error, onRetry }) {
  if (status === 'loading' || status === 'idle') return <LoadingGrid />
  if (status === 'failed') {
    return <div className="status-card"><span className="eyebrow">A LITTLE PAUSE</span><h2>We couldn’t load the collection.</h2><p>{error}</p><button className="button button-dark" onClick={onRetry}>Try again</button></div>
  }
  return null
}

function HomePage() {
  const dispatch = useDispatch()
  const products = useSelector(productSelectors.selectAll)
  const status = useSelector((state) => state.products.status)
  const error = useSelector((state) => state.products.error)
  const categories = useSelector(selectCategories)
  const featured = products[3] || products[0]

  return (
    <>
      <main>
        <section className="hero">
          <div className="hero-copy">
            <span className="eyebrow"><span className="eyebrow-mark" />A more considered everyday</span>
            <h1>Small rituals.<br /><em>Better living.</em></h1>
            <p>Objects with a little more thought behind them. Made to be used, loved, and kept close.</p>
            <Link to="/shop" className="button button-dark">Explore the collection <span>↗</span></Link>
            <div className="hero-footnote"><span>01 — 04</span><span>NEW SEASON / 2025</span></div>
          </div>
          <div className="hero-visual">
            <div className="hero-photo">
              <img src={featured?.image || 'https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?auto=format&fit=crop&w=1200&q=85'} alt={featured?.title || 'Carefully considered everyday objects'} />
              <span className="photo-caption">FORM, FUNCTION, FEELING.</span>
            </div>
            <div className="hero-sticker"><span>Made for</span><strong>the slow<br />moments</strong><span>✳  EST. 2025</span></div>
          </div>
          <div className="hero-scroll"><span /> SCROLL TO EXPLORE</div>
        </section>

        <section className="category-strip">
          <div className="section-kicker"><span>01</span><span>SHOP BY MOOD</span></div>
          <div className="category-links">
            {categories.slice(0, 4).map((category, index) => (
              <Link key={category} to={`/shop?category=${encodeURIComponent(category)}`} onClick={() => dispatch(setCategory(category))}>
                <span>0{index + 1}</span>{prettify(category)}<b>↗</b>
              </Link>
            ))}
          </div>
        </section>

        <section className="featured-section">
          <div className="section-heading">
            <div><span className="eyebrow">THE GOOD THINGS EDIT</span><h2>Collected with care.</h2></div>
            <Link to="/shop" className="text-link">View the collection <span>↗</span></Link>
          </div>
          {status === 'succeeded' && products.length > 0
            ? <div className="product-grid">{products.slice(0, 4).map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}</div>
            : <ProductStatus status={status} error={error} onRetry={() => dispatch(fetchProducts())} />}
        </section>

        <section id="our-story" className="story-banner">
          <div className="story-image"><span className="story-stamp">USE IT<br />EVERY DAY</span></div>
          <div className="story-copy">
            <span className="eyebrow">A NOTE ON BUYING LESS, BETTER</span>
            <h2>Less, but<br /><em>lovelier.</em></h2>
            <p>We believe the things you live with should earn their place. So we look for honest materials, useful forms, and details that make the everyday feel a little more special.</p>
            <Link to="/shop" className="text-link">Find your everyday favorite <span>↗</span></Link>
            <span className="story-index">F. / 001</span>
          </div>
        </section>

        <section className="newsletter">
          <span className="eyebrow">A LETTER, NOW AND THEN</span>
          <h2>Good things take<br /><em>a little time.</em></h2>
          <p>New finds, thoughtful notes, and 10% off your first order.</p>
          <NewsletterForm />
        </section>
      </main>
      <Footer />
    </>
  )
}

function NewsletterForm() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  return sent
    ? <p className="newsletter-success">You’re on the list. Keep an eye on your inbox.</p>
    : <form className="newsletter-form" onSubmit={(event) => { event.preventDefault(); setSent(true) }}>
      <label className="sr-only" htmlFor="newsletter-email">Your email address</label>
      <input id="newsletter-email" type="email" placeholder="Your email address" value={email} onChange={(event) => setEmail(event.target.value)} required />
      <button aria-label="Subscribe">↗</button>
    </form>
}

function ShopPage() {
  const dispatch = useDispatch()
  const products = useSelector(selectVisibleProducts)
  const categories = useSelector(selectCategories)
  const category = useSelector((state) => state.products.category)
  const search = useSelector((state) => state.products.search)
  const sortBy = useSelector((state) => state.products.sortBy)
  const status = useSelector((state) => state.products.status)
  const error = useSelector((state) => state.products.error)
  const { search: params } = useLocation()

  useEffect(() => {
    const categoryParam = new URLSearchParams(params).get('category')
    if (categoryParam) dispatch(setCategory(categoryParam))
  }, [dispatch, params])

  return (
    <>
      <main className="shop-page page-shell">
        <div className="shop-intro">
          <span className="eyebrow">THE FORMA COLLECTION / 2025</span>
          <h1>Good things,<br /><em>well chosen.</em></h1>
          <p>A considered collection of useful things for your everyday.</p>
        </div>
        <div className="shop-toolbar">
          <div className="filter-tabs" aria-label="Filter by category">
            <button className={category === 'all' ? 'active' : ''} onClick={() => dispatch(setCategory('all'))}>Everything</button>
            {categories.map((item) => <button key={item} className={category === item ? 'active' : ''} onClick={() => dispatch(setCategory(item))}>{prettify(item)}</button>)}
          </div>
          <label className="sort-control">SORT BY
            <select value={sortBy} onChange={(event) => dispatch(setSortBy(event.target.value))}>
              <option value="featured">Featured</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="rating">Top rated</option>
            </select>
          </label>
        </div>
        {search && <div className="search-result-note">Showing results for “{search}” <button onClick={() => dispatch(setSearch(''))}>Clear ×</button></div>}
        {status === 'loading' || status === 'idle'
          ? <LoadingGrid />
          : status === 'failed'
            ? <ProductStatus status={status} error={error} onRetry={() => dispatch(fetchProducts())} />
            : products.length
              ? <div className="product-grid shop-grid">{products.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}</div>
              : <div className="empty-search"><span className="eyebrow">NOTHING HERE JUST YET</span><h2>No matches this time.</h2><p>Try a different search or browse the full collection.</p><button className="button button-outline" onClick={() => { dispatch(setSearch('')); dispatch(setCategory('all')) }}>Clear filters</button></div>}
        {status === 'succeeded' && <p className="results-count">{products.length} considered {products.length === 1 ? 'piece' : 'pieces'}</p>}
      </main>
      <Footer />
    </>
  )
}

function ProductPage() {
  const { id } = useParams()
  const product = useSelector((state) => productSelectors.selectById(state, Number(id)))
  const status = useSelector((state) => state.products.status)
  const dispatch = useDispatch()
  const [added, setAdded] = useState(false)

  if (!product && (status === 'loading' || status === 'idle')) return <main className="page-shell detail-loading"><LoadingGrid /></main>
  if (!product) return <main className="page-shell status-card"><h2>We couldn’t find that piece.</h2><Link to="/shop" className="text-link">Back to the collection ↗</Link></main>

  return (
    <>
      <main className="page-shell product-detail">
        <div className="breadcrumbs"><Link to="/">Home</Link><span>/</span><Link to="/shop">Collection</Link><span>/</span><span>{prettify(product.category)}</span></div>
        <div className="detail-layout">
          <div className="detail-image"><span className="product-tag">CONSIDERED GOODS / 0{product.id}</span><img src={product.image} alt={product.title} /></div>
          <div className="detail-copy">
            <span className="eyebrow">{prettify(product.category)} / ITEM NO. {String(product.id).padStart(3, '0')}</span>
            <h1>{product.title}</h1>
            <div className="detail-rating"><span>★ {product.rating?.rate?.toFixed(1) || '—'}</span><span>{product.rating?.count || 0} thoughtful reviews</span></div>
            <p className="detail-description">{product.description}</p>
            <div className="detail-price">{formatMoney(product.price)} <span>USD</span></div>
            <button className="button button-dark add-button" onClick={() => { dispatch(addToCart(product)); setAdded(true) }}>{added ? 'Added to your bag ✓' : 'Add to bag'} <span>↗</span></button>
            <p className="detail-shipping">Complimentary delivery on orders over $50.</p>
            <div className="detail-accordions"><details><summary>Materials & details <span>+</span></summary><p>Selected for a balance of lasting quality, thoughtful design, and everyday usefulness.</p></details><details><summary>Delivery & returns <span>+</span></summary><p>Carefully packed and dispatched within 2–3 working days. Easy returns within 30 days.</p></details></div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}

function OrderSummary({ totals, items }) {
  return (
    <aside className="order-summary">
      <h2>Your order</h2>
      <div className="summary-items">{items.map((item) => <div className="summary-item" key={item.id}><img src={item.image} alt="" /><span>{item.title}<small>Qty {item.quantity}</small></span><b>{formatMoney(item.price * item.quantity)}</b></div>)}</div>
      <div className="summary-line"><span>Subtotal</span><span>{formatMoney(totals.subtotal)}</span></div>
      {totals.discount > 0 && <div className="summary-line discount"><span>Considered saving (10%)</span><span>−{formatMoney(totals.discount)}</span></div>}
      <div className="summary-line"><span>Delivery</span><span>{totals.shipping ? formatMoney(totals.shipping) : 'Complimentary'}</span></div>
      <div className="summary-line"><span>GST (5%)</span><span>{formatMoney(totals.tax)}</span></div>
      <div className="summary-total"><span>Total</span><strong>{formatMoney(totals.total)}</strong></div>
      <p className="tax-note">Inclusive of applicable taxes.</p>
    </aside>
  )
}

function CartPage() {
  const dispatch = useDispatch()
  const items = useSelector(selectCartItems)
  const totals = useSelector(selectCartTotals)

  return (
    <>
      <main className="page-shell cart-page">
        <div className="breadcrumbs"><Link to="/">Home</Link><span>/</span><span>Your bag</span></div>
        <div className="cart-heading"><div><span className="eyebrow">A FEW GOOD THINGS</span><h1>Your bag<span className="heading-dot">.</span></h1></div><span>{items.length} {items.length === 1 ? 'piece' : 'pieces'}</span></div>
        {!items.length ? <div className="empty-cart"><span className="empty-bag">○</span><h2>Nothing in your bag, just yet.</h2><p>Good things are waiting to be found.</p><Link className="button button-dark" to="/shop">Explore the collection <span>↗</span></Link></div> : (
          <div className="cart-layout">
            <div className="cart-list">
              {items.map((item) => <article className="cart-item" key={item.id}>
                <Link to={`/products/${item.id}`} className="cart-product-image"><img src={item.image} alt={item.title} /></Link>
                <div className="cart-item-info"><span className="eyebrow">{prettify(item.category)}</span><Link to={`/products/${item.id}`} className="cart-item-title">{item.title}</Link><span className="cart-item-price">{formatMoney(item.price)}</span><div className="quantity-control"><button aria-label={`Decrease ${item.title} quantity`} disabled={item.quantity <= 1} onClick={() => dispatch(setQuantity({ id: item.id, quantity: item.quantity - 1 }))}>−</button><span>{item.quantity}</span><button aria-label={`Increase ${item.title} quantity`} onClick={() => dispatch(setQuantity({ id: item.id, quantity: item.quantity + 1 }))}>+</button></div></div>
                <div className="cart-item-end"><strong>{formatMoney(item.price * item.quantity)}</strong><button className="remove-link" onClick={() => dispatch(removeFromCart(item.id))}>Remove</button></div>
              </article>)}
              <Link to="/shop" className="continue-link">← Continue browsing</Link>
            </div>
            <div className="cart-summary-wrap"><OrderSummary totals={totals} items={[]} /><Link to="/checkout" className="button button-dark checkout-button">Continue to checkout <span>↗</span></Link><p className="secure-note">Secure checkout · Complimentary delivery over $50</p></div>
          </div>
        )}
      </main>
      <Footer />
    </>
  )
}

function ProtectedRoute({ children }) {
  const user = useSelector((state) => state.auth.user)
  const location = useLocation()
  return user ? children : <Navigate to="/login" replace state={{ from: location }} />
}

function LoginPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const returnTo = location.state?.from?.pathname || '/checkout'
  const submit = (event) => {
    event.preventDefault()
    dispatch(login({ name: name.trim(), email: email.trim() }))
    navigate(returnTo, { replace: true })
  }

  return (
    <>
      <main className="login-page page-shell">
        <div className="login-aside"><span className="eyebrow">A GOOD PLACE TO BEGIN</span><h1>Make room<br />for <em>the good.</em></h1><p>Sign in to finish your order and keep all your considered finds in one place.</p><span className="login-aside-mark">F— / 2025</span></div>
        <form className="login-form" onSubmit={submit}>
          <span className="eyebrow">WELCOME TO FORMA</span><h2>Let’s get acquainted.</h2><p>No password needed for this little demo.</p>
          <label>Your name<input value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" required /></label>
          <label>Email address<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required /></label>
          <button className="button button-dark" type="submit">Continue <span>↗</span></button>
          <Link to="/shop" className="text-link login-back">Back to browsing</Link>
        </form>
      </main>
      <Footer />
    </>
  )
}

function CheckoutPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const user = useSelector((state) => state.auth.user)
  const items = useSelector(selectCartItems)
  const totals = useSelector(selectCartTotals)
  const [submitting, setSubmitting] = useState(false)

  if (!items.length && !submitting) return <Navigate to="/cart" replace />
  const submit = (event) => {
    event.preventDefault()
    setSubmitting(true)
    const data = new FormData(event.currentTarget)
    const orderId = `FM-${Date.now().toString().slice(-8)}`
    dispatch(placeOrder({
      id: orderId,
      createdAt: new Date().toISOString(),
      customer: user,
      items: items.map(({ id, title, image, price, quantity }) => ({ id, title, image, price, quantity })),
      totals,
      shippingAddress: {
        name: data.get('fullName'),
        address: data.get('address'),
        city: data.get('city'),
        postalCode: data.get('postalCode'),
      },
    }))
    navigate(`/order-confirmation/${orderId}`)
    dispatch(clearCart())
  }

  return (
    <>
      <main className="page-shell checkout-page">
        <div className="breadcrumbs"><Link to="/">Home</Link><span>/</span><Link to="/cart">Your bag</Link><span>/</span><span>Checkout</span></div>
        <div className="checkout-heading"><span className="eyebrow">ALMOST YOURS</span><h1>Let’s make it <em>official.</em></h1></div>
        <div className="checkout-layout">
          <form className="checkout-form" onSubmit={submit}>
            <div className="checkout-step"><span>01</span><div><h2>Delivery details</h2><p>Where should we send your good things?</p></div></div>
            <label>Full name<input name="fullName" defaultValue={user?.name || ''} autoComplete="name" required /></label>
            <label>Email address<input type="email" defaultValue={user?.email || ''} autoComplete="email" required /></label>
            <label>Street address<input name="address" autoComplete="street-address" required /></label>
            <div className="form-row"><label>City<input name="city" autoComplete="address-level2" required /></label><label>Postal code<input name="postalCode" autoComplete="postal-code" required /></label></div>
            <div className="checkout-step payment-step"><span>02</span><div><h2>Payment</h2><p>Demo checkout — no payment will be collected.</p></div></div>
            <div className="payment-placeholder"><span>○</span><div><strong>Pay on delivery</strong><small>Simple, secure, and ready to go.</small></div><span className="radio-selected" /></div>
            <button className="button button-dark place-order-button" type="submit">Place your order <span>↗</span></button>
            <p className="secure-note">By placing your order, you agree to our terms of service.</p>
          </form>
          <OrderSummary totals={totals} items={items} />
        </div>
      </main>
      <Footer />
    </>
  )
}

function OrdersPage() {
  const user = useSelector((state) => state.auth.user)
  const orders = useSelector((state) => state.orders.items)
  const myOrders = useMemo(() => orders.filter((order) => order.customer?.email === user?.email), [orders, user])

  return (
    <>
      <main className="page-shell orders-page">
        <span className="eyebrow">THE GOOD THINGS YOU CHOSE</span><h1>Your orders<span className="heading-dot">.</span></h1>
        {myOrders.length ? <div className="orders-list">{myOrders.map((order) => <article className="order-card" key={order.id}>
          <div className="order-card-heading"><div><span className="eyebrow">ORDER / {order.id}</span><h2>Placed {new Date(order.createdAt).toLocaleDateString()}</h2></div><strong>{formatMoney(order.totals.total)}</strong></div>
          <div className="order-thumbnails">{order.items.map((item) => <img src={item.image} alt={item.title} title={item.title} key={item.id} />)}<span>{order.items.reduce((sum, item) => sum + item.quantity, 0)} {order.items.reduce((sum, item) => sum + item.quantity, 0) === 1 ? 'piece' : 'pieces'}</span></div>
          <Link to={`/order-confirmation/${order.id}`} className="text-link">View order details ↗</Link>
        </article>)}</div> : <div className="empty-search"><span className="eyebrow">NOTHING ON THE WAY</span><h2>Your first good thing is out there.</h2><p>Your orders will find a home here.</p><Link to="/shop" className="button button-dark">Explore the collection <span>↗</span></Link></div>}
      </main>
      <Footer />
    </>
  )
}

function OrderConfirmationPage() {
  const { id } = useParams()
  const order = useSelector((state) => state.orders.items.find((item) => item.id === id))
  if (!order) return <main className="page-shell status-card"><h2>We couldn’t find that order.</h2><Link to="/orders" className="text-link">View your orders ↗</Link></main>

  return (
    <>
      <main className="page-shell confirmation-page">
        <span className="confirmation-check">✓</span><span className="eyebrow">IT’S A GOOD DAY</span><h1>Consider it <em>yours.</em></h1>
        <p>Your order is confirmed. We’ll take good care of it from here.</p>
        <div className="confirmation-card"><div><span>ORDER NUMBER</span><strong>{order.id}</strong></div><div><span>ORDER TOTAL</span><strong>{formatMoney(order.totals.total)}</strong></div><div><span>DELIVERING TO</span><strong>{order.shippingAddress?.name}<br />{order.shippingAddress?.address}, {order.shippingAddress?.city}</strong></div></div>
        <div className="confirmation-actions"><Link to="/orders" className="button button-dark">View your orders <span>↗</span></Link><Link to="/shop" className="text-link">Keep exploring</Link></div>
      </main>
      <Footer />
    </>
  )
}

function App() {
  const dispatch = useDispatch()
  const status = useSelector((state) => state.products.status)

  useEffect(() => {
    if (status === 'idle') dispatch(fetchProducts())
  }, [dispatch, status])

  return (
    <div className="app-shell">
      <div className="announcement"><span>COMPLIMENTARY DELIVERY ON ORDERS OVER $50</span><span>THOUGHTFUL THINGS, THOUGHTFULLY MADE</span></div>
      <Header />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/shop" element={<ShopPage />} />
        <Route path="/products/:id" element={<ProductPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/checkout" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
        <Route path="/orders" element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
        <Route path="/order-confirmation/:id" element={<ProtectedRoute><OrderConfirmationPage /></ProtectedRoute>} />
        <Route path="*" element={<main className="page-shell not-found"><span className="eyebrow">LOST IN THE DETAILS?</span><h1>That page isn’t here.</h1><Link to="/" className="button button-dark">Back to the beginning ↗</Link></main>} />
      </Routes>
    </div>
  )
}

export default App
