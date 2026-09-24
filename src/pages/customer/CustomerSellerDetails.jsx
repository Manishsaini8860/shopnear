import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { dataService } from '../../services/dataService'
import { useCart } from '../../useCart'

export function CustomerSellerDetails() {
  const { id } = useParams()
  const seller = dataService.getSellerById(id)
  const { addItem } = useCart()
  const [toast, setToast] = useState('')

  if (!seller) {
    return (
      <div className="portal-content-container">
        <div className="empty-state-card">
          <span className="empty-icon">🏪</span>
          <h3>Seller Storefront Not Found</h3>
          <p>The shop you requested does not exist or may not have been verified yet.</p>
          <Link to="/customer/sellers" className="btn btn-primary" style={{ marginTop: '16px' }}>
            Back to All Stores
          </Link>
        </div>
      </div>
    )
  }

  function handleAddToCart(p) {
    addItem(p)
    setToast(`✓ Added "${p.name}" to cart!`)
    setTimeout(() => setToast(''), 2500)
  }

  return (
    <div className="portal-content-container">
      {toast && <div className="toast-notification">{toast}</div>}

      <div className="breadcrumb-bar" style={{ marginBottom: '16px' }}>
        <Link to="/customer/sellers">← Back to Verified Merchants</Link>
      </div>

      {/* Seller Header Profile Card */}
      <div className="seller-hero-profile-card">
        <div className="seller-profile-main">
          <div className="seller-avatar-large">🏪</div>
          <div>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap', marginBottom: '4px' }}>
              <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#ffffff' }}>{seller.name}</h1>
              <span className="badge badge-success">✓ Verified Local Merchant</span>
              {seller.is_premium && (
                <span className="badge badge-warning">⭐ Featured Store</span>
              )}
            </div>
            <p style={{ color: '#99f6e4', fontWeight: 600, fontSize: '0.95rem' }}>{seller.category}</p>
            <p style={{ color: 'rgba(255, 255, 255, 0.92)', fontSize: '0.92rem', marginTop: '6px' }}>
              📍 <strong style={{ color: '#ffffff' }}>Physical Address:</strong> {seller.address}, {seller.city}
            </p>
            <p style={{ color: 'rgba(255, 255, 255, 0.88)', fontSize: '0.9rem', marginTop: '4px' }}>
              Proprietor: {seller.owner_name} • ⭐ {seller.rating} ({seller.reviews_count} reviews)
            </p>
          </div>
        </div>

        <div className="seller-profile-contacts">
          <a href={`tel:${seller.phone}`} className="btn btn-outline-light" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>📞</span> Call Store: {seller.phone}
          </a>
          <a
            href={`https://wa.me/91${seller.whatsapp}`}
            target="_blank"
            rel="noreferrer"
            className="btn btn-primary"
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <span>💬</span> Order on WhatsApp
          </a>
          <a
            href={`https://maps.google.com/?q=${encodeURIComponent(`${seller.name} ${seller.address} ${seller.city}`)}`}
            target="_blank"
            rel="noreferrer"
            className="btn btn-outline-light"
            style={{ fontSize: '0.85rem' }}
          >
            🗺️ Open in Google Maps
          </a>
        </div>
      </div>

      {/* Store description & policies */}
      {seller.description && (
        <div className="stat-card" style={{ padding: '20px', margin: '20px 0' }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--ink)', marginBottom: '8px' }}>
            About {seller.name}
          </h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: 1.6 }}>
            {seller.description}
          </p>
        </div>
      )}

      {/* In-Stock Catalog by this seller */}
      <div className="store-products-section" style={{ marginTop: '32px' }}>
        <div className="section-header-row">
          <div>
            <h2>In-Stock Products from {seller.name}</h2>
            <p className="subtext">Compare prices, inspect specs, or order for local delivery</p>
          </div>
          <span className="pill-tag">{seller.products?.length || 0} Listed Items</span>
        </div>

        {seller.products?.length === 0 ? (
          <div className="empty-state-card">
            <span className="empty-icon">📦</span>
            <h3>No products listed currently</h3>
            <p>This seller is currently restocking their inventory.</p>
          </div>
        ) : (
          <div className="product-catalog-grid" style={{ marginTop: '20px' }}>
            {seller.products?.map((p) => (
              <div key={p.id} className="customer-product-card">
                <div className="card-thumb-wrap">
                  <img src={p.image_url} alt={p.name} className="card-image" />
                  {p.offline_available && (
                    <span className="walkin-badge">🚶 Walk-in Available</span>
                  )}
                </div>

                <div className="card-content">
                  <span className="card-category-label">{p.category}</span>
                  <Link to={`/customer/product/${p.id}`} className="card-title-link">
                    <h3>{p.name}</h3>
                  </Link>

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
                      className="btn btn-primary btn-sm"
                      style={{ flex: 1 }}
                      onClick={() => handleAddToCart(p)}
                    >
                      Add to Cart 🛒
                    </button>
                    <Link to={`/customer/product/${p.id}`} className="btn btn-outline btn-sm">
                      Details
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

