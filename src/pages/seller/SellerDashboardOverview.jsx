import { Link } from 'react-router-dom'
import { useAuth } from '../../useAuth'
import { dataService } from '../../services/dataService'

export function SellerDashboardOverview() {
  const { profile } = useAuth()

  const sellerProducts = dataService.getProducts({ sellerId: profile?.user_id || profile?.id, onlyApproved: false })
  const sellerOrders = dataService.getOrdersForSeller(profile?.user_id || profile?.id)

  const totalRevenue = sellerOrders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + (o.total_amount || 0), 0)

  const pendingOrders = sellerOrders.filter((o) => o.status === 'pending').length

  return (
    <div className="portal-content-container">
      {/* Dashboard Top Greeting */}
      <div className="portal-page-header">
        <div>
          <div className="badge-row" style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '8px' }}>
            <span className="status-pill status-verified">✓ Verified Local Merchant</span>
            {profile?.is_premium && (
              <span className="status-pill status-premium">⭐ Featured Store</span>
            )}
          </div>
          <h1>{profile?.shop_name || 'My Local Store'}</h1>
          <p className="portal-header-subtitle">
            Physical Storefront: 📍 {profile?.shop_address || 'Local Address'}, {profile?.city || 'Noida'}
          </p>
        </div>

        <div className="header-action-buttons">
          <Link to="/seller/products" className="btn btn-primary">
            + Add New Product
          </Link>
          <Link to={`/customer/seller/${profile?.user_id || profile?.id}`} className="btn btn-outline" target="_blank">
            View Public Storefront ↗
          </Link>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="stats-kpi-grid seller-kpi-bar">
        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-label">Active Catalog Items</span>
            <span className="kpi-icon">📦</span>
          </div>
          <p className="kpi-number">{sellerProducts.length}</p>
          <span className="kpi-meta text-success">Live in neighborhood search</span>
        </div>

        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-label">Pending Orders</span>
            <span className="kpi-icon">🛒</span>
          </div>
          <p className="kpi-number">{pendingOrders}</p>
          <span className="kpi-meta text-warning">Requires confirmation</span>
        </div>

        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-label">Fulfilled Revenue</span>
            <span className="kpi-icon">💵</span>
          </div>
          <p className="kpi-number">₹{totalRevenue}</p>
          <span className="kpi-meta text-muted">Cash on Delivery collected</span>
        </div>

        <div className="kpi-card">
          <div className="kpi-header">
            <span className="kpi-label">Customer Rating</span>
            <span className="kpi-icon">⭐</span>
          </div>
          <p className="kpi-number">{profile?.rating || 4.8} / 5</p>
          <span className="kpi-meta text-success">{profile?.reviews_count || 18} community reviews</span>
        </div>
      </div>

      {/* Quick Access Grid */}
      <div className="dashboard-columns-2" style={{ marginTop: '28px' }}>
        {/* Recent Orders Overview */}
        <div className="stat-card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--ink)' }}>Recent Incoming Orders</h3>
            <Link to="/seller/orders" className="auth-link" style={{ fontSize: '0.88rem' }}>
              View All Orders →
            </Link>
          </div>

          {sellerOrders.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>No orders placed yet.</p>
          ) : (
            <div className="order-list-compact">
              {sellerOrders.slice(0, 3).map((o) => (
                <div key={o.id} className="order-row-compact">
                  <div>
                    <strong>Order #{o.order_number}</strong>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      Customer: {o.customer_name} • {o.items?.length || 1} item(s)
                    </p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span className="price-tag">₹{o.total_amount}</span>
                    <span className={`status-pill status-${o.status}`} style={{ display: 'block', marginTop: '4px' }}>
                      {o.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Featured Store Status */}
        <div className="stat-card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--ink)' }}>Store Visibility &amp; Promotion</h3>
            <span className="badge badge-success">Active</span>
          </div>

          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '16px' }}>
            Your store is currently visible to local buyers within a 10 km radius. Customers can compare your stock with neighboring competitors and choose to order or walk in.
          </p>

          <div className="visibility-features-list">
            <div className="feat-item">✓ Physical Address Verified</div>
            <div className="feat-item">✓ Cash on Delivery Enabled</div>
            <div className="feat-item">✓ In-Stock Availability Visible</div>
          </div>

          <Link to="/seller/premium" className="btn btn-outline-primary" style={{ width: '100%', marginTop: '20px', textAlign: 'center' }}>
            🚀 Boost Visibility with Premium Promotion
          </Link>
        </div>
      </div>
    </div>
  )
}

