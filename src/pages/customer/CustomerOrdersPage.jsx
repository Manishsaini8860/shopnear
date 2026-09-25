import { Link } from 'react-router-dom'
import { useAuth } from '../../useAuth'
import { dataService } from '../../services/dataService'
import { PackageIcon, ArrowRightIcon } from '../../components/common/Icons'

export function CustomerOrdersPage() {
  const { user } = useAuth()
  const orders = dataService.getOrdersForCustomer(user?.id)

  return (
    <div className="portal-content-container">
      <div className="breadcrumb-bar" style={{ marginBottom: '16px' }}>
        <Link to="/customer">← Back to Customer Dashboard</Link>
      </div>

      <div className="portal-page-header">
        <div>
          <h1>My Orders &amp; Receipts</h1>
          <p className="portal-header-subtitle">
            Track deliveries from neighborhood merchants, view digital receipts, or manage active requests.
          </p>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="empty-state-card">
          <span className="empty-icon" style={{ display: 'inline-flex', justifyContent: 'center', alignItems: 'center' }}>
            <PackageIcon size={38} />
          </span>
          <h3>No orders placed yet</h3>
          <p>Order products from verified local sellers with convenient Cash on Delivery.</p>
          <Link to="/customer/products" className="btn btn-primary" style={{ marginTop: '16px' }}>
            Explore Nearby Products
          </Link>
        </div>
      ) : (
        <div className="orders-pipeline-list">
          {orders.map((order) => (
            <div key={order.id} className="order-pipeline-card">
              <div className="pipeline-card-header">
                <div>
                  <span className="order-id-label">Order #{order.order_number}</span>
                  <span className="order-date-text">
                    • Placed {new Date(order.created_at).toLocaleDateString()}
                  </span>
                </div>
                <span className={`status-pill status-${order.status}`}>
                  {order.status}
                </span>
              </div>

              <div className="pipeline-items-table">
                {order.items?.map((item, idx) => (
                  <div key={idx} className="pipeline-item-row">
                    <span className="item-qty">{item.quantity}x</span>
                    <span className="item-name">
                      {item.product_name}
                      <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'block' }}>
                        Sold by: {item.seller_name}
                      </span>
                    </span>
                    <span className="item-subtotal">₹{item.subtotal || item.price * item.quantity}</span>
                  </div>
                ))}
              </div>

              <div className="pipeline-card-footer">
                <div>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Payment: </span>
                  <strong>{order.payment_method}</strong>
                  <span style={{ margin: '0 8px' }}>•</span>
                  <span>Total: <strong>₹{order.total_amount}</strong></span>
                </div>

                <Link to={`/customer/orders/${order.id}`} className="btn btn-outline btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                  <span>View Full Receipt &amp; Tracking</span>
                  <ArrowRightIcon size={14} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

