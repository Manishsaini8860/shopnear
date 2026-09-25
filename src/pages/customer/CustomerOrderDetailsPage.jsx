import { useState, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { dataService } from '../../services/dataService'
import { PackageIcon, CheckIcon, PhoneIcon, PinIcon, CloseIcon } from '../../components/common/Icons'

export function CustomerOrderDetailsPage() {
  const { id } = useParams()
  const order = dataService.getState().orders.find((o) => o.id === id)
  const [currentOrder, setCurrentOrder] = useState(order)
  const [cancelReason, setCancelReason] = useState('')
  const [showCancelModal, setShowCancelModal] = useState(false)

  useEffect(() => {
    if (!showCancelModal) return

    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        setShowCancelModal(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [showCancelModal])

  if (!currentOrder) {
    return (
      <div className="portal-content-container">
        <div className="empty-state-card">
          <span className="empty-icon" style={{ display: 'inline-flex', justifyContent: 'center', alignItems: 'center' }}>
            <PackageIcon size={38} />
          </span>
          <h3>Order Not Found</h3>
          <p>This order record could not be retrieved.</p>
          <Link to="/customer/orders" className="btn btn-primary" style={{ marginTop: '16px' }}>
            Back to Orders
          </Link>
        </div>
      </div>
    )
  }

  const steps = ['pending', 'confirmed', 'processing', 'shipped', 'delivered']
  const currentStepIndex = steps.indexOf(currentOrder.status)

  function handleCancelOrder(e) {
    e.preventDefault()
    const updated = dataService.updateOrderStatus(currentOrder.id, 'cancelled', cancelReason || 'Cancelled by customer')
    setCurrentOrder({ ...updated })
    setShowCancelModal(false)
  }

  return (
    <div className="portal-content-container">
      <div className="breadcrumb-bar" style={{ marginBottom: '16px' }}>
        <Link to="/customer/orders">← Back to Orders</Link>
      </div>

      <div className="portal-page-header">
        <div>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '8px' }}>
            <h1>Order #{currentOrder.order_number}</h1>
            <span className={`status-pill status-${currentOrder.status}`}>
              {currentOrder.status}
            </span>
          </div>
          <p className="portal-header-subtitle">
            Placed on {new Date(currentOrder.created_at).toLocaleString()} • {currentOrder.payment_method}
          </p>
        </div>

        {currentOrder.status !== 'delivered' && currentOrder.status !== 'cancelled' && (
          <button
            type="button"
            className="btn btn-outline-danger btn-sm"
            onClick={() => setShowCancelModal(true)}
          >
            Cancel Order
          </button>
        )}
      </div>

      {/* Progress Timeline */}
      {currentOrder.status !== 'cancelled' ? (
        <div className="order-timeline-card" style={{ margin: '20px 0 28px' }}>
          <h3>Delivery Milestones</h3>
          <div className="timeline-steps-row">
            {steps.map((step, idx) => {
              const isPast = idx <= currentStepIndex
              const isCurrent = idx === currentStepIndex
              return (
                <div key={step} className={`timeline-step ${isPast ? 'completed' : ''} ${isCurrent ? 'current' : ''}`}>
                  <div className="step-circle">{isPast ? <CheckIcon size={12} strokeWidth={2.5} /> : idx + 1}</div>
                  <span className="step-label">{step.charAt(0).toUpperCase() + step.slice(1)}</span>
                </div>
              )
            })}
          </div>
        </div>
      ) : (
        <div className="alert alert-error" style={{ margin: '20px 0 28px' }}>
          <strong>Order Cancelled:</strong> {currentOrder.cancellation_reason || 'This order was cancelled.'}
        </div>
      )}

      {/* Receipt Breakdown */}
      <div className="cart-page-layout">
        <div className="cart-items-column">
          <div className="stat-card" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--ink)', marginBottom: '16px' }}>
              Purchased Items
            </h3>

            <div className="receipt-items-list">
              {currentOrder.items?.map((item, idx) => (
                <div key={idx} className="receipt-item-row">
                  <div>
                    <strong>{item.product_name}</strong>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      Sold by: <strong>{item.seller_name}</strong>
                    </p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span>{item.quantity} × ₹{item.price}</span>
                    <strong style={{ display: 'block', fontSize: '1rem', color: 'var(--ink)' }}>
                      ₹{item.subtotal || item.price * item.quantity}
                    </strong>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="cart-summary-sidebar">
          <div className="stat-card" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--ink)', marginBottom: '16px' }}>
              Fulfillment Details
            </h3>

            <div style={{ display: 'grid', gap: '10px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              <p><strong>Recipient:</strong> {currentOrder.customer_name}</p>
              <p style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><strong>Phone:</strong> <PhoneIcon size={13} /> {currentOrder.customer_phone}</p>
              <p style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><strong>Delivery Address:</strong> <PinIcon size={13} /> {currentOrder.delivery_address}</p>
              <p><strong>Payment Terms:</strong> {currentOrder.payment_method}</p>
            </div>

            <div style={{ borderTop: '1px solid var(--border)', marginTop: '16px', paddingTop: '16px' }}>
              <div className="summary-line total-line">
                <span>Total Amount:</span>
                <span className="total-price-large">₹{currentOrder.total_amount}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Cancellation Modal */}
      {showCancelModal && (
        <div className="modal-backdrop" onClick={(e) => { if (e.target === e.currentTarget) setShowCancelModal(false) }}>
          <div className="modal-window" style={{ maxWidth: '460px' }}>
            <div className="modal-header">
              <h2>Cancel Order #{currentOrder.order_number}</h2>
              <button type="button" className="modal-close-btn" onClick={() => setShowCancelModal(false)} aria-label="Close modal">
                <CloseIcon size={14} />
              </button>
            </div>

            <form onSubmit={handleCancelOrder} className="auth-form" style={{ padding: '20px' }}>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '14px' }}>
                Are you sure you want to cancel this order? The local merchant will be notified immediately.
              </p>

              <div className="form-group">
                <label htmlFor="cancel-reason">Reason for Cancellation</label>
                <select
                  id="cancel-reason"
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                >
                  <option value="Changed my mind">Changed my mind</option>
                  <option value="Ordered by mistake">Ordered by mistake</option>
                  <option value="Found alternative local store">Found alternative local store</option>
                  <option value="Visiting physical shop directly">Visiting physical shop directly</option>
                </select>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '16px' }}>
                <button type="button" className="btn btn-ghost" onClick={() => setShowCancelModal(false)}>
                  Keep Order
                </button>
                <button type="submit" className="btn btn-outline-danger">
                  Confirm Cancellation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

