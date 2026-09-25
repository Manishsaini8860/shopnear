import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { dataService } from '../../services/dataService'
import { useCart } from '../../useCart'
import {
  SearchIcon,
  CloseIcon,
  CompareIcon,
  ArrowRightIcon,
  HeartIcon,
  PinIcon,
  WalkinIcon,
  CheckIcon,
  CartIcon,
} from '../../components/common/Icons'

export function CustomerProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialCategory = searchParams.get('category') || 'All Categories'
  const initialQuery = searchParams.get('q') || ''

  const [search, setSearch] = useState(initialQuery)
  const [category, setCategory] = useState(initialCategory)
  const [sortBy, setSortBy] = useState('featured')
  const [inStockOnly, setInStockOnly] = useState(false)
  const [addedMessage, setAddedMessage] = useState('')
  const [, setTick] = useState(0)
  const { addItem } = useCart()

  useEffect(() => {
    return dataService.subscribe(() => setTick((t) => t + 1))
  }, [])

  useEffect(() => {
    const q = searchParams.get('q') || ''
    const cat = searchParams.get('category') || 'All Categories'
    setSearch(q)
    setCategory(cat)
  }, [searchParams])

  const categories = dataService.getState().categories
  let products = dataService.getProducts({
    category,
    search,
    onlyApproved: true,
  })

  if (inStockOnly) {
    products = products.filter((p) => p.is_in_stock)
  }

  if (sortBy === 'price_asc') {
    products = [...products].sort((a, b) => a.price - b.price)
  } else if (sortBy === 'price_desc') {
    products = [...products].sort((a, b) => b.price - a.price)
  } else if (sortBy === 'distance_asc') {
    products = [...products].sort((a, b) => (a.distance_km || 99) - (b.distance_km || 99))
  }

  function handleAddToCart(product) {
    addItem(product)
    setAddedMessage(`✓ Added "${product.name}" to your cart!`)
    setTimeout(() => setAddedMessage(''), 2500)
  }

  function handleToggleWishlist(product) {
    if (dataService.isInWishlist(product.id)) {
      dataService.removeFromWishlist(product.id)
      setAddedMessage(`Removed "${product.name}" from wishlist.`)
    } else {
      dataService.addToWishlist(product.id)
      setAddedMessage(`❤️ Saved "${product.name}" to your wishlist!`)
    }
    setTick((t) => t + 1)
    setTimeout(() => setAddedMessage(''), 2500)
  }

  function handleCategoryChange(newCat) {
    setCategory(newCat)
    setSearchParams(newCat === 'All Categories' ? {} : { category: newCat })
  }

  return (
    <div className="portal-content-container">
      <div className="portal-page-header">
        <div>
          <h1>Nearby Products Catalog</h1>
          <p className="portal-header-subtitle">
            Browse verified products in stock right now from neighborhood merchants within 10 km.
          </p>
        </div>
      </div>

      {addedMessage && <div className="toast-notification">{addedMessage}</div>}

      {/* Filter Toolbar */}
      <div className="catalog-filter-bar" style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
        <div className="search-input-wrap" style={{ flex: '1 1 260px' }}>
          <span className="search-icon">
            <SearchIcon size={16} />
          </span>
          <input
            type="text"
            placeholder="Search products by title, category, or seller..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="catalog-search-input"
            aria-label="Search products by title, category, or seller"
          />
          {search && (
            <button type="button" className="clear-btn" onClick={() => setSearch('')} aria-label="Clear search">
              <CloseIcon size={12} />
            </button>
          )}
        </div>

        <div className="category-select-wrap">
          <label htmlFor="cat-filter" className="sr-only">Category</label>
          <select
            id="cat-filter"
            value={category}
            onChange={(e) => handleCategoryChange(e.target.value)}
            className="category-dropdown"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-controls-group">
          <div className="sort-select-wrap">
            <label htmlFor="sort-filter" className="sr-only">Sort by</label>
            <select
              id="sort-filter"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="category-dropdown"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="distance_asc">Distance: Nearest First</option>
            </select>
          </div>

          <label className="instock-checkbox-label">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
            />
            <span>In Stock Only</span>
          </label>
        </div>
      </div>

      {/* Results Count & Comparison CTA */}
      <div className="results-summary-row">
        <span>Showing {products.length} verified item{products.length === 1 ? '' : 's'} in your local radius</span>
        <Link to="/customer/compare" className="btn btn-outline btn-sm" style={{ gap: '6px' }}>
          <CompareIcon size={15} />
          <span>Compare Shops</span>
          <ArrowRightIcon size={13} />
        </Link>
      </div>

      {products.length === 0 ? (
        <div className="empty-state-card" style={{ marginTop: '24px' }}>
          <span className="empty-icon" style={{ display: 'inline-flex', justifyContent: 'center', alignItems: 'center' }}>
            <SearchIcon size={36} />
          </span>
          <h3>No matching products found</h3>
          <p>Try clearing your search term or switching categories to find other nearby items.</p>
          <button
            type="button"
            className="btn btn-outline"
            style={{ marginTop: '16px' }}
            onClick={() => {
              setSearch('')
              setCategory('All Categories')
              setInStockOnly(false)
              setSortBy('featured')
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="product-catalog-grid" style={{ marginTop: '20px' }}>
          {products.map((p) => {
            const discountPercent = p.original_price && p.original_price > p.price
              ? Math.round(((p.original_price - p.price) / p.original_price) * 100)
              : null
            const inWishlist = dataService.isInWishlist(p.id)

            return (
              <div key={p.id} className="customer-product-card">
                <div className="card-thumb-wrap">
                  <img
                    src={p.image_url && p.image_url.trim() ? p.image_url : 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80'}
                    alt={p.name}
                    className="card-image"
                    onError={(e) => {
                      e.currentTarget.onerror = null
                      e.currentTarget.src =
                        'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80'
                    }}
                  />
                  {discountPercent && (
                    <span className="card-discount-badge">{discountPercent}% OFF</span>
                  )}
                  <button
                    type="button"
                    className={`card-wishlist-btn ${inWishlist ? 'active' : ''}`}
                    onClick={() => handleToggleWishlist(p)}
                    aria-label={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
                    title={inWishlist ? 'In Wishlist' : 'Add to Wishlist'}
                  >
                    <HeartIcon size={16} filled={inWishlist} />
                  </button>
                  {p.distance_km && (
                    <span className="distance-badge" style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                      <PinIcon size={11} /> {p.distance_km} km
                    </span>
                  )}
                  {p.offline_available && (
                    <span className="walkin-badge" title="Walk-in store pickup available" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <WalkinIcon size={13} /> Walk-in Available
                    </span>
                  )}
                </div>

                <div className="card-content">
                  <span className="card-category-label">{p.category}</span>
                  <Link to={`/customer/products/${p.id}`} className="card-title-link">
                    <h3>{p.name}</h3>
                  </Link>

                  <div className="seller-attribution">
                    <span>Sold by </span>
                    <Link to={`/customer/sellers/${p.seller_id}`} className="seller-name-link">
                      {p.seller_name}
                    </Link>
                    <span className="badge badge-success" style={{ marginLeft: '4px', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                      <CheckIcon size={11} strokeWidth={2.4} /> Verified
                    </span>
                  </div>

                  <div className="card-price-row">
                    <div>
                      <span className="price-main">₹{p.price}</span>
                      {p.original_price && (
                        <span className="price-struck">₹{p.original_price}</span>
                      )}
                    </div>
                    <span className="stock-tag in-stock">● In Stock ({p.stock_quantity})</span>
                  </div>

                  <div className="card-actions-row">
                    <button
                      type="button"
                      className="btn btn-primary btn-sm portal-btn-primary"
                      onClick={() => handleAddToCart(p)}
                    >
                      <CartIcon size={14} />
                      <span>Add to Cart</span>
                    </button>
                    <Link
                      to={`/customer/compare?category=${encodeURIComponent(p.category)}`}
                      className="btn btn-compare btn-sm"
                      title="Compare with other neighborhood sellers"
                    >
                      <CompareIcon size={14} />
                      <span>Compare</span>
                    </Link>
                    <Link
                      to={`/customer/products/${p.id}`}
                      className="btn btn-ghost btn-sm"
                      title="View details & offline address"
                    >
                      Details
                    </Link>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

