import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../useAuth'
import { dataService } from '../../services/dataService'
import {
  PinIcon,
  CompareIcon,
  StoreIcon,
  PhoneIcon,
  StarIcon,
  CheckIcon,
} from '../../components/common/Icons'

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

  const firstName = profile?.full_name?.trim()
    ? profile.full_name.trim().split(' ')[0]
    : profile?.name?.trim()
      ? profile.name.trim().split(' ')[0]
      : 'Shopper'

  return (
    <div className="portal-content-container customer-dashboard-page">
      {/* 2-Column Balanced Customer Hero */}
      <section className="customer-welcome-hero" aria-label="Customer Overview">
        <div className="welcome-hero-content">
          <div className="location-chip">
            <PinIcon size={13} />
            <span>Noida Sector 18 • 10 km Neighborhood Network</span>
          </div>

          <h1 className="hero-title">Welcome back, {firstName}</h1>

          <p className="hero-description">
            Discover nearby verified shops, compare live prices, and choose instant Cash on Delivery with open-box verification or visit physical stores.
          </p>

          <div className="hero-actions-row">
            <Link to="/customer/compare" className="btn btn-primary btn-md">
              <CompareIcon size={16} />
              <span>Compare Nearby Sellers</span>
              <span className="cta-arrow">→</span>
            </Link>
            <Link to="/customer/products" className="btn btn-outline btn-md">
              Browse All Products
            </Link>
          </div>
        </div>

        {/* Live Marketplace Snapshot Card (Right Column) */}
        <div className="hero-snapshot-card">
          <div className="snapshot-card-header">
            <div className="live-indicator">
              <span className="live-pulse"></span>
              <span className="live-label">Neighborhood Live Pulse</span>
            </div>
            <span className="badge-radius-tag">10 km Radius</span>
          </div>

          <div className="snapshot-grid">
            <div className="snapshot-metric-item">
              <div className="metric-icon-box blue-tint">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" />
                </svg>
              </div>
              <div className="metric-details">
                <span className="metric-number">{approvedProducts.length} Items</span>
                <span className="metric-caption">In-Stock Nearby</span>
              </div>
            </div>

            <div className="snapshot-metric-item">
              <div className="metric-icon-box emerald-tint">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 9l1-5h16l1 5M21 9v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9M9 21V12h6v9M3 9h18" />
                </svg>
              </div>
              <div className="metric-details">
                <span className="metric-number">{approvedSellers.length} Stores</span>
                <span className="metric-caption">Verified Physical Shops</span>
              </div>
            </div>

            <div className="snapshot-metric-item">
              <div className="metric-icon-box amber-tint">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="6" width="20" height="12" rx="2" />
                  <circle cx="12" cy="12" r="2" />
                  <path d="M6 12h.01M18 12h.01" />
                </svg>
              </div>
              <div className="metric-details">
                <span className="metric-number">Cash on Delivery</span>
                <span className="metric-caption">Zero Upfront Risk</span>
              </div>
            </div>

            <div className="snapshot-metric-item">
              <div className="metric-icon-box purple-tint">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  <polyline points="9 12 11 14 15 10" />
                </svg>
              </div>
              <div className="metric-details">
                <span className="metric-number">Open-Box Audit</span>
                <span className="metric-caption">Inspect Before Paying</span>
              </div>
            </div>
          </div>

          <div className="snapshot-trust-footer">
            <span className="trust-check-badge"><CheckIcon size={12} strokeWidth={2.5} /></span>
            <span>100% On-Site Warranty Accountability &amp; Offline Visit Option</span>
          </div>
        </div>
      </section>

      {/* Quick Navigation Cards */}
      <div className="quick-access-grid">
        <Link to="/customer/products" className="quick-card">
          <div className="quick-card-icon blue-tint">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" />
            </svg>
          </div>
          <div className="quick-card-text">
            <h3>Nearby Products</h3>
            <p>{approvedProducts.length} verified items in stock</p>
          </div>
          <span className="quick-card-arrow">→</span>
        </Link>

        <Link to="/customer/compare" className="quick-card">
          <div className="quick-card-icon amber-tint">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M16 16l3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1zM2 16l3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1zM7 21h10M12 3v18M3 7h18" />
            </svg>
          </div>
          <div className="quick-card-text">
            <h3>Compare Shops</h3>
            <p>Side-by-side local price check</p>
          </div>
          <span className="quick-card-arrow">→</span>
        </Link>

        <Link to="/customer/sellers" className="quick-card">
          <div className="quick-card-icon emerald-tint">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 9l1-5h16l1 5M21 9v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9M9 21V12h6v9M3 9h18" />
            </svg>
          </div>
          <div className="quick-card-text">
            <h3>Local Stores</h3>
            <p>{approvedSellers.length} verified neighborhood shops</p>
          </div>
          <span className="quick-card-arrow">→</span>
        </Link>

        <Link to="/customer/orders" className="quick-card">
          <div className="quick-card-icon purple-tint">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
              <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
              <line x1="12" y1="22.08" x2="12" y2="12" />
            </svg>
          </div>
          <div className="quick-card-text">
            <h3>My Orders</h3>
            <p>{customerOrders.length} active order history</p>
          </div>
          <span className="quick-card-arrow">→</span>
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
                  src={p.image_url && p.image_url.trim() ? p.image_url : 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80'}
                  alt={p.name}
                  className="card-image"
                  onError={(e) => {
                    e.currentTarget.onerror = null
                    e.currentTarget.src =
                      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80'
                  }}
                />
                {p.distance_km && (
                  <span className="distance-badge" style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                    <PinIcon size={11} /> {p.distance_km} km away
                  </span>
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
                  <span className="stock-tag in-stock">● In Stock</span>
                </div>

                <div className="card-actions-row">
                  <Link to={`/customer/product/${p.id}`} className="btn btn-outline btn-sm" style={{ flex: 1, textAlign: 'center' }}>
                    View Details
                  </Link>
                  <Link
                    to={`/customer/compare?category=${encodeURIComponent(p.category)}`}
                    className="btn btn-compare btn-sm"
                    title="Compare against other neighborhood sellers"
                  >
                    <CompareIcon size={14} />
                    <span>Compare</span>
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
                <div className="store-avatar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <StoreIcon size={20} />
                </div>
                <div>
                  <Link to={`/customer/seller/${seller.id}`}>
                    <h3 className="store-name">{seller.name}</h3>
                  </Link>
                  <p className="store-category">{seller.category}</p>
                </div>
              </div>

              <p className="store-address" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <PinIcon size={13} /> {seller.address}, {seller.city}
              </p>

              <div className="store-rating-row">
                <span className="star-rating" style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                  <StarIcon size={13} filled={true} /> {seller.rating} / 5
                </span>
                <span className="reviews-count">({seller.reviews_count} reviews)</span>
                <span className="badge badge-success" style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                  <CheckIcon size={11} strokeWidth={2.4} /> Verified
                </span>
              </div>

              <div className="store-card-actions">
                <Link to={`/customer/seller/${seller.id}`} className="btn btn-primary btn-sm" style={{ flex: 1, textAlign: 'center' }}>
                  Visit Store Catalog ({seller.product_count} items)
                </Link>
                <a href={`tel:${seller.phone}`} className="btn btn-outline btn-sm">
                  <PhoneIcon size={13} />
                  <span>Call Store</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

