import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { dataService } from '../../services/dataService'
import { useCart } from '../../useCart'
import { HeartIcon, StoreIcon, PinIcon, CartIcon, TrashIcon } from '../../components/common/Icons'

export function CustomerWishlistPage() {
  const [items, setItems] = useState([])
  const [message, setMessage] = useState('')
  const { addItem } = useCart()

  function loadWishlist() {
    setItems(dataService.getWishlist())
  }

  useEffect(() => {
    loadWishlist()
  }, [])

  function handleRemove(productId, productName) {
    dataService.removeFromWishlist(productId)
    loadWishlist()
    setMessage(`Removed "${productName}" from your wishlist.`)
    setTimeout(() => setMessage(''), 3000)
  }

  function handleMoveToCart(product) {
    addItem(product)
    dataService.removeFromWishlist(product.id)
    loadWishlist()
    setMessage(`Moved "${product.name}" to your cart!`)
    setTimeout(() => setMessage(''), 3000)
  }

  return (
    <div className="portal-content-container">
      <div className="portal-page-header">
        <div>
          <h1>Saved Items & Wishlist</h1>
          <p className="portal-header-subtitle">
            Keep track of neighborhood items you love, check price changes, or purchase when ready.
          </p>
        </div>
        <Link to="/customer/products" className="btn btn-outline">
          + Explore Catalog
        </Link>
      </div>

      {message && <div className="toast-notification">{message}</div>}

      {items.length === 0 ? (
        <div className="empty-state-box">
          <div className="empty-state-icon" style={{ display: 'flex', justifyContent: 'center' }}>
            <HeartIcon size={38} filled={false} />
          </div>
          <h3>Your wishlist is empty</h3>
          <p>
            Explore nearby products from verified local sellers and save items you want to keep an eye on.
          </p>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center', margin: '14px 0 20px' }}>
            <Link to="/customer/products?category=Electronics" className="chip">Electronics</Link>
            <Link to="/customer/products?category=Groceries" className="chip">Groceries</Link>
            <Link to="/customer/products?category=Hardware" className="chip">Hardware</Link>
            <Link to="/customer/products?category=Mobiles" className="chip">Mobiles</Link>
          </div>
          <Link to="/customer/products" className="btn btn-primary">
            Browse All Products
          </Link>
        </div>
      ) : (
        <div className="product-cards-grid">
          {items.map((item) => (
            <div key={item.id} className="catalog-product-card">
              <div className="product-card-media">
                <img
                  src={item.image_url && item.image_url.trim() ? item.image_url : 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80'}
                  alt={item.name}
                  className="product-card-img"
                  onError={(e) => {
                    e.currentTarget.onerror = null
                    e.currentTarget.src = 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80'
                  }}
                />
                <span className="product-category-tag">{item.category}</span>
              </div>

              <div className="product-card-body">
                <h3 className="product-title">
                  <Link to={`/customer/products/${item.id}`}>{item.name}</Link>
                </h3>
                <div className="product-seller-meta">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <StoreIcon size={13} /> {item.seller_name}
                  </span>
                  <span className="product-distance" style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                    <PinIcon size={11} /> {item.distance_km || 1.8} km
                  </span>
                </div>
                <p className="product-desc-snippet">{item.description}</p>

                <div className="product-card-footer">
                  <div className="product-price-box">
                    <span className="product-price">₹{item.price}</span>
                    <span className="product-stock-tag in-stock">In Stock</span>
                  </div>
                  <div className="product-card-actions" style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => handleMoveToCart(item)}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                    >
                      <CartIcon size={14} />
                      <span>Move to Cart</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => handleRemove(item.id, item.name)}
                      title="Remove from wishlist"
                      aria-label="Remove from wishlist"
                    >
                      <TrashIcon size={13} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
          {items.length === 1 && (
            <div className="catalog-product-card wishlist-suggestion-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', padding: '32px 20px', border: '2px dashed var(--border-color)', background: 'var(--bg-muted)', borderRadius: 'var(--radius-lg)' }}>
              <span style={{ marginBottom: '10px' }}>
                <StoreIcon size={32} />
              </span>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--ink)', marginBottom: '8px' }}>Explore Nearby Stores</h3>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: '16px', maxWidth: '240px' }}>Save more neighborhood items to compare prices or order locally.</p>
              <Link to="/customer/products" className="btn btn-primary btn-sm">Browse Catalog</Link>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

