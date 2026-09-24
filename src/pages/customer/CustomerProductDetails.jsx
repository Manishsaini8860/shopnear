import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { dataService } from '../../services/dataService'
import { useCart } from '../../useCart'

export function CustomerProductDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const product = dataService.getProductById(id)
  const { addItem, startCheckout } = useCart()
  const [toast, setToast] = useState('')
  const [, setTick] = useState(0)

  if (!product) {
    return (
      <div className="portal-content-container">
        <div className="empty-state-card">
          <span className="empty-icon">📦</span>
          <h3>Product Not Found</h3>
          <p>This item may have been unlisted or is currently out of stock.</p>
          <Link to="/customer/products" className="btn btn-primary" style={{ marginTop: '16px' }}>
            Back to Products Catalog
          </Link>
        </div>
      </div>
    )
  }

  function handleAddToCart() {
    addItem(product)
    setToast(`✓ Added "${product.name}" to cart!`)
    setTimeout(() => setToast(''), 2500)
  }

  function handleBuyNow() {
    startCheckout(product)
    navigate('/customer/checkout')
  }

  const isWishlisted = dataService.isInWishlist(product.id)

  function handleToggleWishlist() {
    if (isWishlisted) {
      dataService.removeFromWishlist(product.id)
      setToast(`Removed "${product.name}" from wishlist.`)
    } else {
      dataService.addToWishlist(product.id)
      setToast(`❤️ Saved "${product.name}" to your wishlist!`)
    }
    setTick((t) => t + 1)
    setTimeout(() => setToast(''), 2500)
  }

  return (
    <div className="portal-content-container">
      {toast && <div className="toast-notification">{toast}</div>}

      <div className="breadcrumb-bar" style={{ marginBottom: '16px' }}>
        <Link to="/customer/products">← Back to Products</Link>
        <span style={{ margin: '0 8px', color: 'var(--text-muted)' }}>/</span>
        <span>{product.category}</span>
      </div>

      <div className="product-details-layout">
        {/* Left Column: Image */}
        <div className="details-gallery-card">
          <img
            src={product.image_url && product.image_url.trim() ? product.image_url : 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80'}
            alt={product.name}
            className="main-product-image"
            onError={(e) => {
              e.currentTarget.onerror = null
              e.currentTarget.src = 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80'
            }}
          />
          {product.distance_km && (
            <div className="details-distance-tag">
              📍 Available at a physical shop {product.distance_km} km away
            </div>
          )}
        </div>

        {/* Right Column: Info & Buy Options */}
        <div className="details-summary-card">
          <div className="category-pill-wrap">
            <span className="card-category-label">{product.category}</span>
            <span className="badge badge-success">✓ Verified Local Stock</span>
          </div>

          <h1 className="details-title">{product.name}</h1>

          <div className="details-pricing-row">
            <span className="details-price-primary">₹{product.price}</span>
            {product.original_price && (
              <>
                <span className="details-price-mrp">MRP ₹{product.original_price}</span>
                <span className="discount-tag">
                  {Math.round(((product.original_price - product.price) / product.original_price) * 100)}% OFF
                </span>
              </>
            )}
          </div>

          <div className="stock-delivery-row">
            <span className="stock-tag in-stock">● In Stock ({product.stock_quantity} available)</span>
            <span className="delivery-method-tag">💵 Cash on Delivery (COD)</span>
          </div>

          <p className="details-desc-paragraph">{product.description}</p>

          {/* Seller Information Card */}
          <div className="details-seller-box">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <span className="seller-box-label">Sold &amp; Verified By:</span>
                <Link to={`/customer/seller/${product.seller_id}`} className="seller-box-name">
                  {product.seller_name}
                </Link>
                <p className="seller-box-address">📍 Physical Store: {product.seller_location}</p>
                {product.seller_phone && (
                  <p className="seller-box-phone">📞 Phone: {product.seller_phone}</p>
                )}
              </div>
              <span className="badge badge-success">✓ Verified</span>
            </div>

            <div className="seller-box-actions">
              <Link to={`/customer/seller/${product.seller_id}`} className="btn btn-ghost btn-xs">
                Visit Shop Profile ↗
              </Link>
              <a
                href={`https://maps.google.com/?q=${encodeURIComponent(`${product.seller_name} ${product.seller_location}`)}`}
                target="_blank"
                rel="noreferrer"
                className="btn btn-ghost btn-xs"
              >
                🗺️ Google Maps
              </a>
            </div>
          </div>

          <div className="product-trust-callout" style={{ margin: '18px 0', padding: '12px 16px', background: '#f0fdf4', borderRadius: '10px', border: '1px solid #bbf7d0', display: 'flex', gap: '12px', alignItems: 'center' }}>
            <span style={{ fontSize: '1.4rem' }}>🛡️</span>
            <div>
              <strong style={{ fontSize: '0.88rem', color: '#166534', display: 'block' }}>ShopNear Open-Box Inspection Guarantee</strong>
              <p style={{ fontSize: '0.8rem', color: '#15803d', margin: 0 }}>
                Inspect this item in person upon Cash on Delivery. Pay only after verifying authenticity.
              </p>
            </div>
          </div>

          {/* Customer Decision Actions */}
          <div className="details-buy-action-buttons">
            <button
              type="button"
              className="btn btn-primary btn-lg"
              style={{ flex: 1 }}
              onClick={handleAddToCart}
            >
              Add to Cart 🛒
            </button>
            <button
              type="button"
              className="btn btn-accent btn-lg"
              style={{ flex: 1 }}
              onClick={handleBuyNow}
            >
              Buy Now (COD) ⚡
            </button>
          </div>

          <div className="details-secondary-actions" style={{ marginTop: '14px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className={isWishlisted ? 'btn btn-secondary' : 'btn btn-outline'}
              style={{ flex: 1, minWidth: '160px' }}
              onClick={handleToggleWishlist}
            >
              {isWishlisted ? '❤️ In Wishlist' : '♡ Save to Wishlist'}
            </button>
            <Link
              to={`/customer/compare?category=${encodeURIComponent(product.category)}`}
              className="btn btn-outline"
              style={{ flex: 1, minWidth: '180px', textAlign: 'center' }}
            >
              ⚖️ Compare with Nearby Sellers
            </Link>
          </div>
        </div>
      </div>

      {/* Specifications Table */}
      {product.specs && (
        <div className="stat-card" style={{ padding: '24px', marginTop: '32px' }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--ink)', marginBottom: '16px' }}>
            Product Specifications
          </h3>
          <div className="specs-table-grid">
            {Object.entries(product.specs).map(([k, v]) => (
              <div key={k} className="spec-row">
                <span className="spec-key">{k}</span>
                <span className="spec-val">{v}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

