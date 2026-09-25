import { useState } from 'react'
import { useAuth } from '../../useAuth'
import { dataService } from '../../services/dataService'
import { CartIcon, PhoneIcon, PinIcon } from '../../components/common/Icons'

export function SellerOrdersPage() {
  const { profile } = useAuth()
  const sellerId = profile?.user_id || profile?.id

  const [orders, setOrders] = useState(dataService.getOrdersForSeller(sellerId))
  const [filter, setFilter] = useState('all')

  function refresh() {
    setOrders(dataService.getOrdersForSeller(sellerId))
  }

  function handleStatusChange(orderId, newStatus) {
    dataService.updateOrderStatus(orderId, newStatus, '', sellerId)
    refresh()
  }

  const filtered = orders.filter((o) => {
    if (filter === 'all') return true
    return o.status === filter
  })

  return (
    <div className="portal-content-container">
      <div className="portal-page-header">
        <div>
          <h1>Order Fulfillment Pipeline</h1>
          <p className="portal-header-subtitle">
            Manage incoming neighborhood orders. Update progress to keep customers informed.
          </p>
        </div>

        <div className="filter-chips-row">
          {['all', 'pending', 'confirmed', 'processing', 'shipped', 'delivered'].map((st) => (
            <button
              key={st}
              type="button"
              className={`filter-chip ${filter === st ? 'active' : ''}`}
              onClick={() => setFilter(st)}
            >
              {st.charAt(0).toUpperCase() + st.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state-card">
          <span className="empty-icon" style={{ display: 'flex', justifyContent: 'center' }}><CartIcon size={44} /></span>
          <h3>No orders match this filter</h3>
          <p>Orders placed by nearby shoppers will appear here in real time.</p>
        </div>
      ) : (
        <div className="orders-pipeline-list">
          {filtered.map((order) => (
            <div key={order.id} className="order-pipeline-card">
              <div className="pipeline-card-header">
                <div>
                  <span className="order-id-label">Order #{order.order_number}</span>
                  <span className="order-date-text">
                    • Placed {new Date(order.created_at).toLocaleDateString()} at {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <span className="payment-badge">{order.payment_method}</span>
                  <span className={`status-pill status-${order.status}`}>
                    {order.status}
                  </span>
                </div>
              </div>

              <div className="pipeline-customer-info">
                <p style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                  <strong>Customer:</strong> {order.customer_name}
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: 'var(--text-secondary)' }}>
                    (<PhoneIcon size={13} /> {order.customer_phone})
                  </span>
                </p>
                <p style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <strong>Delivery Address:</strong>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <PinIcon size={14} /> {order.delivery_address}
                  </span>
                </p>
              </div>

              <div className="pipeline-items-table">
                {order.items?.map((item, idx) => (
                  <div key={idx} className="pipeline-item-row">
                    <span className="item-qty">{item.quantity}x</span>
                    <span className="item-name">{item.product_name}</span>
                    <span className="item-subtotal">₹{item.subtotal || item.price * item.quantity}</span>
                  </div>
                ))}
              </div>

              <div className="pipeline-card-footer">
                <div className="order-total-price">
                  Total Bill: <strong>₹{order.total_amount}</strong>
                </div>

                <div className="pipeline-actions">
                  <label htmlFor={`status-${order.id}`} style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    Update Status:
                  </label>
                  <select
                    id={`status-${order.id}`}
                    value={order.status}
                    onChange={(e) => handleStatusChange(order.id, e.target.value)}
                    className="status-select-input"
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="processing">Processing / Packing</option>
                    <option value="shipped">Out for Delivery</option>
                    <option value="delivered">Delivered (Payment Collected)</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

