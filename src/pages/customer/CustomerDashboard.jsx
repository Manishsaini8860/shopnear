import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../useAuth'
import { dataService } from '../../services/dataService'

export function CustomerDashboard() {
  const { profile } = useAuth()
  const [, setTick] = useState(0)

  useEffect(() => {
    return dataService.subscribe(() => setTick((t) => t + 1))
  }, [])

  const approvedProducts = dataService.getProducts({ onlyApproved: true })
  const approvedSellers = dataService.getApprovedSellers()
  const customerOrders = dataService.getOrdersForCustomer(profile?.user_id || profile?.id)

  const featured = approvedProducts.slice(0, 4)

  return (
    <div className="portal-content-container">
      {/* Customer Welcome Header */}
      <div className="customer-welcome-hero">
        <div className="welcome-hero-content">
          <span className="location-chip">📍 Noida Community Marketplace • Within 10 km</span>
          <h1>Welcome back, {profile?.full_name?.split(' ')[0] || 'Shopper'}</h1>
          <p>
            Discover nearby shops, compare prices, and decide whether to order Cash on Delivery or visit the store physically.
          </p>
        </div>

        <div className="welcome-hero-search">
          <Link to="/customer/compare" className="btn btn-primary btn-lg">
            ⚖️ Compare Nearby Sellers →
          </Link>
          <Link to="/customer/products" className="btn btn-outline btn-lg">
            Browse All Products
          </Link>
        </div>
      </div>

      {/* Quick Navigation Cards */}
      <div className="quick-access-grid">
        <Link to="/customer/products" className="quick-card">
          <span className="quick-card-icon">📍</span>
          <div>
            <h3>Nearby Products</h3>
            <p>{approvedProducts.length} verified items in stock</p>
          </div>
        </Link>

        <Link to="/customer/compare" className="quick-card">
          <span className="quick-card-icon">⚖️</span>
          <div>
            <h3>Compare Shops</h3>
            <p>Side-by-side local price check</p>
          </div>
        </Link>

        <Link to="/customer/sellers" className="quick-card">
          <span className="quick-card-icon">🏪</span>
          <div>
            <h3>Local Stores</h3>
            <p>{approvedSellers.length} verified neighborhood shops</p>
          </div>
        </Link>

        <Link to="/customer/orders" className="quick-card">
          <span className="quick-card-icon">📦</span>
          <div>
            <h3>My Orders</h3>
            <p>{customerOrders.length} active order history</p>
          </div>
        </Link>
      </div>

      {/* Featured Community Products */}
      <section className="dashboard-section" style={{ marginTop: '36px' }}>
        <div className="section-header-row">
          <div>
            <h2>Featured Local Products</h2>
            <p className="subtext">Available right now from verified neighborhood merchants</p>
          </div>
          <Link to="/customer/products" className="auth-link">
            View All Catalog →
          </Link>
        </div>

        <div className="product-catalog-grid">
          {featured.map((p) => (
            <div key={p.id} className="customer-product-card">
              <div className="card-thumb-wrap">
                <img
                  src={p.image_url}
                  alt={p.name}
                  className="card-image"
                  onError={(e) => {
                    e.currentTarget.onerror = null
                    e.currentTarget.src =
                      'https://images.unsplash.com/photo-1550524514-e659b862957b?w=600&auto=format&fit=crop&q=80'
                  }}
                />
                {p.distance_km && (
                  <span className="distance-badge">📍 {p.distance_km} km away</span>
                )}
              </div>

              <div className="card-content">
                <span className="card-category-label">{p.category}</span>
                <Link to={`/customer/product/${p.id}`} className="card-title-link">
                  <h3>{p.name}</h3>
                </Link>

                <div className="seller-attribution">
                  <span>Sold by </span>
                  <Link to={`/customer/seller/${p.seller_id}`} className="seller-name-link">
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
                  <span className="stock-tag in-stock">● In Stock</span>
                </div>

                <div className="card-actions-row">
                  <Link to={`/customer/product/${p.id}`} className="btn btn-outline btn-sm" style={{ flex: 1, textAlign: 'center' }}>
                    View &amp; Compare
                  </Link>
                  <Link to={`/customer/compare?category=${encodeURIComponent(p.category)}`} className="btn btn-ghost btn-sm" title="Compare against other sellers">
                    ⚖️ Compare
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Verified Local Stores Showcase */}
      <section className="dashboard-section" style={{ marginTop: '40px', paddingBottom: '30px' }}>
        <div className="section-header-row">
          <div>
            <h2>Verified Neighborhood Stores</h2>
            <p className="subtext">Physically inspected storefronts with authentic local warranties</p>
          </div>
          <Link to="/customer/sellers" className="auth-link">
            Explore All Shops →
          </Link>
        </div>

        <div className="sellers-directory-grid">
          {approvedSellers.map((seller) => (
            <div key={seller.id} className="seller-directory-card">
              <div className="seller-header-flex">
                <div className="store-avatar">🏪</div>
                <div>
                  <Link to={`/customer/seller/${seller.id}`}>
                    <h3 className="store-name">{seller.name}</h3>
                  </Link>
                  <p className="store-category">{seller.category}</p>
                </div>
              </div>

              <p className="store-address">📍 {seller.address}, {seller.city}</p>

              <div className="store-rating-row">
                <span className="star-rating">⭐ {seller.rating} / 5</span>
                <span className="reviews-count">({seller.reviews_count} reviews)</span>
                <span className="badge badge-success">✓ Verified</span>
              </div>

              <div className="store-card-actions">
                <Link to={`/customer/seller/${seller.id}`} className="btn btn-primary btn-sm" style={{ flex: 1, textAlign: 'center' }}>
                  Visit Store Catalog ({seller.product_count} items)
                </Link>
                <a href={`tel:${seller.phone}`} className="btn btn-outline btn-sm">
                  📞 Call Store
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

