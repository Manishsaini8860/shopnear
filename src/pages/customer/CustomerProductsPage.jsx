import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { dataService } from '../../services/dataService'
import { useCart } from '../../useCart'

export function CustomerProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialCategory = searchParams.get('category') || 'All Categories'
  const initialQuery = searchParams.get('q') || ''

  const [search, setSearch] = useState(initialQuery)
  const [category, setCategory] = useState(initialCategory)
  const [addedMessage, setAddedMessage] = useState('')
  const [, setTick] = useState(0)
  const { addItem } = useCart()

  useEffect(() => {
    return dataService.subscribe(() => setTick((t) => t + 1))
  }, [])

  const categories = dataService.getState().categories
  const products = dataService.getProducts({
    category,
    search,
    onlyApproved: true,
  })

  function handleAddToCart(product) {
    addItem(product)
    setAddedMessage(`✓ Added "${product.name}" to your cart!`)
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
      <div className="catalog-filter-bar">
        <div className="search-input-wrap">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="Search products by title, category, or seller..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="catalog-search-input"
          />
          {search && (
            <button type="button" className="clear-btn" onClick={() => setSearch('')}>
              ✕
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
      </div>

      {/* Results Count & Comparison CTA */}
      <div className="results-summary-row">
        <span>Showing {products.length} verified item{products.length === 1 ? '' : 's'} in your local radius</span>
        <Link to="/customer/compare" className="auth-link" style={{ fontSize: '0.9rem' }}>
          ⚖️ Open Side-by-Side Shop Comparison →
        </Link>
      </div>

      {products.length === 0 ? (
        <div className="empty-state-card" style={{ marginTop: '24px' }}>
          <span className="empty-icon">🔍</span>
          <h3>No matching products found</h3>
          <p>Try clearing your search term or switching categories to find other nearby items.</p>
          <button
            type="button"
            className="btn btn-outline"
            style={{ marginTop: '16px' }}
            onClick={() => {
              setSearch('')
              setCategory('All Categories')
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="product-catalog-grid" style={{ marginTop: '20px' }}>
          {products.map((p) => (
            <div key={p.id} className="customer-product-card">
              <div className="card-thumb-wrap">
                <img
                  src={p.image_url}
                  alt={p.name}
                  className="card-image"
                  onError={(e) => {
                    e.currentTarget.onerror = null
                    e.currentTarget.src = 'https://images.unsplash.com/photo-1550524514-e659b862957b?w=600&auto=format&fit=crop&q=80'
                  }}
                />
                {p.distance_km && (
                  <span className="distance-badge">📍 {p.distance_km} km</span>
                )}
                {p.offline_available && (
                  <span className="walkin-badge" title="Walk-in store pickup available">
                    🚶 Walk-in Available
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
                  <span className="badge badge-success" style={{ marginLeft: '4px' }}>✓ Verified</span>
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
                    style={{ flex: 1 }}
                    onClick={() => handleAddToCart(p)}
                  >
                    Add to Cart 🛒
                  </button>
                  <Link
                    to={`/customer/compare?category=${encodeURIComponent(p.category)}`}
                    className="btn btn-outline btn-sm"
                    title="Compare with other neighborhood sellers"
                  >
                    ⚖️
                  </Link>
                  <Link
                    to={`/customer/product/${p.id}`}
                    className="btn btn-ghost btn-sm"
                    title="View details & offline address"
                  >
                    Details
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

