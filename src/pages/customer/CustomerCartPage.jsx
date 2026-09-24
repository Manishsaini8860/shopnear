import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../../useCart'

export function CustomerCartPage() {
  const { items, increaseQuantity, decreaseQuantity, removeItem, cartTotal } = useCart()
  const navigate = useNavigate()

  if (items.length === 0) {
    return (
      <div className="portal-content-container">
        <div className="empty-state-card" style={{ padding: '60px 20px' }}>
          <span className="empty-icon">🛒</span>
          <h2>Your shopping bag is empty</h2>
          <p>Discover products in stock from shops right in your neighborhood.</p>
          <Link to="/customer/products" className="btn btn-primary" style={{ marginTop: '20px' }}>
            Explore Nearby Products →
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="portal-content-container">
      <div className="portal-page-header">
        <div>
          <h1>Shopping Cart ({items.length} item{items.length === 1 ? '' : 's'})</h1>
          <p className="portal-header-subtitle">
            Items from verified local merchants. Eligible for free community delivery and Cash on Delivery.
          </p>
        </div>
      </div>

      <div className="cart-page-layout">
        {/* Items List */}
        <div className="cart-items-column">
          {items.map((item) => (
            <div key={item.product_id} className="cart-item-row-card">
              <img
                src={item.image_url || 'https://via.placeholder.com/80'}
                alt={item.product_name}
                className="cart-item-thumb"
              />

              <div className="cart-item-info">
                <Link to={`/customer/product/${item.product_id}`} className="cart-item-title">
                  {item.product_name}
                </Link>
                <p className="cart-item-seller">
                  Sold by: <strong>{item.seller_name}</strong>
                </p>
                <span className="cart-item-price">₹{item.price} each</span>
              </div>

              <div className="cart-qty-stepper">
                <button
                  type="button"
                  className="qty-btn"
                  onClick={() => decreaseQuantity(item.product_id)}
                  aria-label="Decrease quantity"
                >
                  -
                </button>
                <span className="qty-number">{item.quantity}</span>
                <button
                  type="button"
                  className="qty-btn"
                  onClick={() => increaseQuantity(item.product_id)}
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <div className="cart-subtotal-column">
                <span className="cart-item-total">₹{item.price * item.quantity}</span>
                <button
                  type="button"
                  className="cart-remove-btn"
                  onClick={() => removeItem(item.product_id)}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary Sidebar */}
        <div className="cart-summary-sidebar">
          <div className="stat-card" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--ink)', marginBottom: '16px' }}>
              Order Summary
            </h3>

            <div className="summary-breakdown-list">
              <div className="summary-line">
                <span>Items Subtotal:</span>
                <strong>₹{cartTotal}</strong>
              </div>
              <div className="summary-line">
                <span>Estimated Local Delivery:</span>
                <span className="text-success">FREE</span>
              </div>
              <div className="summary-line">
                <span>Payment Method:</span>
                <span>Cash on Delivery (COD)</span>
              </div>
              <div className="summary-line total-line">
                <span>Total Amount:</span>
                <span className="total-price-large">₹{cartTotal}</span>
              </div>
            </div>

            <button
              type="button"
              className="btn btn-primary btn-lg"
              style={{ width: '100%', marginTop: '20px' }}
              onClick={() => navigate('/customer/checkout')}
            >
              Proceed to Checkout →
            </button>

            <Link
              to="/customer/products"
              className="btn btn-outline"
              style={{ width: '100%', marginTop: '10px', textAlign: 'center' }}
            >
              ← Continue Shopping
            </Link>

            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: '12px' }}>
              🔒 Zero upfront payment • Inspect products on delivery
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

