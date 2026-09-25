import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../useAuth'
import { useCart } from '../../useCart'
import { dataService } from '../../services/dataService'
import { CartIcon, CashIcon, ShieldCheckIcon, ArrowRightIcon } from '../../components/common/Icons'

export function CustomerCheckoutPage() {
  const { user, profile } = useAuth()
  const { items, checkoutItem, cartTotal, clearCart } = useCart()
  const navigate = useNavigate()

  const checkoutList = checkoutItem ? [checkoutItem] : items
  const finalTotal = checkoutItem ? checkoutItem.price * checkoutItem.quantity : cartTotal

  const [form, setForm] = useState({
    customerName: profile?.full_name || '',
    customerPhone: profile?.mobile || '',
    deliveryAddress: profile?.address || '',
  })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (checkoutList.length === 0) {
    return (
      <div className="portal-content-container">
        <div className="empty-state-card">
          <span className="empty-icon" style={{ display: 'inline-flex', justifyContent: 'center', alignItems: 'center' }}>
            <CartIcon size={40} />
          </span>
          <h3>No items selected for checkout</h3>
          <p>Your shopping bag is empty.</p>
          <Link to="/customer/products" className="btn btn-primary" style={{ marginTop: '16px' }}>
            Browse Catalog
          </Link>
        </div>
      </div>
    )
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (!form.customerName.trim() || !form.customerPhone.trim() || !form.deliveryAddress.trim()) {
      setError('Please provide recipient name, mobile number, and street delivery address.')
      return
    }

    setSubmitting(true)
    try {
      const orderItems = checkoutList.map((item) => ({
        product_id: item.product_id,
        product_name: item.product_name,
        price: item.price,
        quantity: item.quantity,
        subtotal: item.price * item.quantity,
        seller_id: item.seller_id,
        seller_name: item.seller_name,
      }))

      const createdOrder = await dataService.createOrder({
        customerId: user.id,
        customerName: form.customerName.trim(),
        customerPhone: form.customerPhone.trim(),
        deliveryAddress: form.deliveryAddress.trim(),
        items: orderItems,
        totalAmount: finalTotal,
      })

      clearCart()
      navigate(`/customer/orders/${createdOrder.id}`, { replace: true })
    } catch (err) {
      setError(err.message || 'Could not place order. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="portal-content-container">
      <div className="breadcrumb-bar" style={{ marginBottom: '16px' }}>
        <Link to="/customer/cart">← Back to Cart</Link>
      </div>

      <div className="portal-page-header">
        <div>
          <h1>Checkout &amp; Delivery</h1>
          <p className="portal-header-subtitle">
            Provide delivery details for Cash on Delivery fulfillment by verified neighborhood merchants.
          </p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="cart-page-layout">
        {/* Left Column: Delivery Form */}
        <div className="cart-items-column">
          <div className="stat-card" style={{ padding: '28px' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--ink)', marginBottom: '16px' }}>
              1. Delivery Address
            </h3>

            <form onSubmit={handleSubmit} id="checkout-form" className="auth-form">
              <div className="form-grid-2">
                <div className="form-group">
                  <label htmlFor="chk-name">Recipient Full Name *</label>
                  <input
                    id="chk-name"
                    type="text"
                    value={form.customerName}
                    onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                    required
                    disabled={submitting}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="chk-phone">Contact Phone Number *</label>
                  <input
                    id="chk-phone"
                    type="tel"
                    value={form.customerPhone}
                    onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                    required
                    disabled={submitting}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="chk-address">Complete Street Address *</label>
                <textarea
                  id="chk-address"
                  rows={3}
                  placeholder="Apartment/Flat No., Tower, Society, Street/Sector, Landmark"
                  value={form.deliveryAddress}
                  onChange={(e) => setForm({ ...form, deliveryAddress: e.target.value })}
                  required
                  disabled={submitting}
                ></textarea>
              </div>

              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--ink)', margin: '24px 0 16px' }}>
                2. Payment Method
              </h3>

              <div className="payment-option-card active">
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <input type="radio" checked readOnly id="pay-cod" />
                  <label htmlFor="pay-cod" style={{ fontWeight: 600, fontSize: '1rem', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <CashIcon size={16} />
                    <span>Cash on Delivery (COD)</span>
                  </label>
                </div>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: '6px', marginLeft: '24px' }}>
                  Pay cash directly to your neighborhood delivery person after opening and inspecting your package. Zero upfront risk.
                </p>
              </div>
            </form>
          </div>
        </div>

        {/* Right Column: Order Preview */}
        <div className="cart-summary-sidebar">
          <div className="stat-card" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--ink)', marginBottom: '16px' }}>
              Items in Order
            </h3>

            <div className="checkout-items-preview">
              {checkoutList.map((it, idx) => (
                <div key={idx} className="checkout-mini-row">
                  <div>
                    <strong>{it.quantity}x {it.product_name}</strong>
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>From: {it.seller_name}</p>
                  </div>
                  <span>₹{it.price * it.quantity}</span>
                </div>
              ))}
            </div>

            <div className="summary-breakdown-list" style={{ marginTop: '16px', borderTop: '1px solid var(--border)', paddingTop: '16px' }}>
              <div className="summary-line">
                <span>Items Subtotal:</span>
                <span>₹{finalTotal}</span>
              </div>
              <div className="summary-line">
                <span>Delivery:</span>
                <span className="text-success">FREE</span>
              </div>
              <div className="summary-line total-line">
                <span>Total Due on Delivery:</span>
                <span className="total-price-large">₹{finalTotal}</span>
              </div>
            </div>

            <div className="product-trust-callout" style={{ margin: '16px 0 12px', padding: '12px 14px', background: '#f0fdf4', borderRadius: '10px', border: '1px solid #bbf7d0', display: 'flex', gap: '10px', alignItems: 'center' }}>
              <ShieldCheckIcon size={24} style={{ color: '#166534', flexShrink: 0 }} />
              <div>
                <strong style={{ fontSize: '0.84rem', color: '#166534', display: 'block' }}>Open-Box Delivery Verification</strong>
                <p style={{ fontSize: '0.78rem', color: '#15803d', margin: 0 }}>
                  Open and inspect items before paying cash. Zero upfront commitment.
                </p>
              </div>
            </div>

            <button
              type="submit"
              form="checkout-form"
              className="btn btn-primary btn-lg"
              style={{ width: '100%', marginTop: '12px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
              disabled={submitting}
            >
              <span>{submitting ? 'Placing Order...' : 'Confirm Order (COD)'}</span>
              {!submitting && <ArrowRightIcon size={15} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

