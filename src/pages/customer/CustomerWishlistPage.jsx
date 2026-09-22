import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { dataService } from '../../services/dataService'
import { useCart } from '../../useCart'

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
        <Link to="/customer/products" className="portal-btn portal-btn-secondary">
          + Explore Catalog
        </Link>
      </div>

      {message && <div className="toast-notification">{message}</div>}

      {items.length === 0 ? (
        <div className="empty-state-box">
          <div className="empty-state-icon">❤️</div>
          <h3>Your wishlist is empty</h3>
          <p>
            Explore nearby products from verified local sellers and save items you want to keep an eye on.
          </p>
          <Link to="/customer/products" className="portal-btn portal-btn-primary">
            Browse Products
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
                  <span>🏪 {item.seller_name}</span>
                  <span className="product-distance">📍 {item.distance_km || 1.8} km</span>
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
                      className="portal-btn portal-btn-primary portal-btn-sm"
                      onClick={() => handleMoveToCart(item)}
                    >
                      Move to Cart
                    </button>
                    <button
                      type="button"
                      className="portal-btn portal-btn-secondary portal-btn-sm"
                      onClick={() => handleRemove(item.id, item.name)}
                      title="Remove from wishlist"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

