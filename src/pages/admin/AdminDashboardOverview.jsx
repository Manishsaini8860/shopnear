import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { dataService } from '../../services/dataService'
import { StoreIcon, ClockIcon, PackageIcon, CartIcon, AlertTriangleIcon, FileTextIcon, TagIcon, ShieldCheckIcon } from '../../components/common/Icons'

export function AdminDashboardOverview() {
  const [stats, setStats] = useState({
    totalSellers: 0,
    pendingApplications: 0,
    totalProducts: 0,
    totalOrders: 0,
    openReports: 0,
  })
  const [pendingSellers, setPendingSellers] = useState([])
  const [recentLogs, setRecentLogs] = useState([])

  useEffect(() => {
    const allSellers = dataService.getAllSellers()
    const pending = allSellers.filter(
      (s) => s.seller_profile?.verification_status === 'pending'
    )
    const approved = allSellers.filter(
      (s) => s.seller_profile?.verification_status === 'approved'
    )
    const products = dataService.getAllProductsAdmin()
    const orders = dataService.getState().orders || []
    const reports = (dataService.getReports() || []).filter((r) => r.status !== 'resolved')
    const logs = dataService.getAuditLogs().slice(0, 5)

    setStats({
      totalSellers: approved.length,
      pendingApplications: pending.length,
      totalProducts: products.length,
      totalOrders: orders.length,
      openReports: reports.length,
    })
    setPendingSellers(pending)
    setRecentLogs(logs)
  }, [])

  return (
    <div className="portal-content-container">
      <div className="portal-page-header">
        <div>
          <h1>Administration Control Center</h1>
          <p className="portal-header-subtitle">
            Platform governance, merchant verification queue, inventory moderation, and audit compliance.
          </p>
        </div>
        <div className="portal-header-actions">
          <Link to="/admin/applications" className="portal-btn portal-btn-primary">
            Review Applications ({stats.pendingApplications})
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid admin-kpi-bar">
        <div className="kpi-card">
          <div className="kpi-icon"><StoreIcon size={24} /></div>
          <div className="kpi-info">
            <span className="kpi-label">Verified Sellers</span>
            <span className="kpi-value">{stats.totalSellers}</span>
            <span className="kpi-subtext">Active local stores</span>
          </div>
        </div>

        <div className="kpi-card" style={{ borderLeft: stats.pendingApplications > 0 ? '4px solid #f59e0b' : '' }}>
          <div className="kpi-icon" style={{ color: stats.pendingApplications > 0 ? '#b45309' : 'inherit' }}><ClockIcon size={24} /></div>
          <div className="kpi-info">
            <span className="kpi-label">Pending Verification</span>
            <span className="kpi-value" style={{ color: stats.pendingApplications > 0 ? '#b45309' : 'inherit' }}>
              {stats.pendingApplications}
            </span>
            <span className="kpi-subtext">Requires admin review</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon"><PackageIcon size={24} /></div>
          <div className="kpi-info">
            <span className="kpi-label">Catalog Products</span>
            <span className="kpi-value">{stats.totalProducts}</span>
            <span className="kpi-subtext">Across all categories</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon"><CartIcon size={24} /></div>
          <div className="kpi-info">
            <span className="kpi-label">Total Orders</span>
            <span className="kpi-value">{stats.totalOrders}</span>
            <span className="kpi-subtext">Cash on Delivery</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-icon" style={{ color: stats.openReports > 0 ? '#ef4444' : 'inherit' }}><AlertTriangleIcon size={24} /></div>
          <div className="kpi-info">
            <span className="kpi-label">Open Reports</span>
            <span className="kpi-value">{stats.openReports}</span>
            <span className="kpi-subtext">Trust & safety flags</span>
          </div>
        </div>
      </div>

      {/* Pending Applications Alert Section */}
      {pendingSellers.length > 0 && (
        <div className="portal-card" style={{ marginBottom: '2rem', border: '1px solid #fde68a', backgroundColor: '#fffbeb' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 600, color: '#92400e', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <AlertTriangleIcon size={20} /> Verification Queue: Action Needed
            </h2>
            <Link to="/admin/applications" className="portal-btn portal-btn-sm portal-btn-primary">
              Process All
            </Link>
          </div>
          <p style={{ fontSize: '0.9rem', color: '#78350f', marginBottom: '1rem' }}>
            The following merchant applications are awaiting KYC and storefront verification. Their products will remain hidden from customers until approved.
          </p>

          <div className="table-responsive">
            <table className="portal-table">
              <thead>
                <tr>
                  <th>Shop Name</th>
                  <th>Owner</th>
                  <th>Category</th>
                  <th>Area / City</th>
                  <th>Submitted</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {pendingSellers.map((seller) => (
                  <tr key={seller.id}>
                    <td>
                      <strong>{seller.seller_profile.shop_name}</strong>
                    </td>
                    <td>{seller.full_name}</td>
                    <td>{seller.seller_profile.business_category}</td>
                    <td>{seller.seller_profile.city}</td>
                    <td>
                      {new Date(seller.seller_profile.applied_at || seller.created_at).toLocaleDateString()}
                    </td>
                    <td>
                      <Link
                        to="/admin/applications"
                        className="portal-btn portal-btn-sm portal-btn-secondary"
                      >
                        Inspect Application →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Quick Navigation Cards & Recent Activity */}
      <div className="portal-grid-two-column equal-columns">
        <div className="portal-card">
          <h2 style={{ fontSize: '1.15rem', fontWeight: 600, marginBottom: '1.25rem' }}>
            Administrative Controls
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <Link to="/admin/applications" className="admin-quick-card">
              <span className="quick-icon"><FileTextIcon size={20} /></span>
              <div>
                <strong>Seller Application Queue</strong>
                <p>Approve physical store licenses or reject incomplete applications.</p>
              </div>
            </Link>

            <Link to="/admin/products" className="admin-quick-card">
              <span className="quick-icon"><TagIcon size={20} /></span>
              <div>
                <strong>Product Inventory Moderation</strong>
                <p>Ensure product listings adhere to safety standards and pricing transparency.</p>
              </div>
            </Link>

            <Link to="/admin/sellers" className="admin-quick-card">
              <span className="quick-icon"><StoreIcon size={20} /></span>
              <div>
                <strong>Seller Management & Suspensions</strong>
                <p>View verified merchants, manage trust tiers, or enforce temporary suspensions.</p>
              </div>
            </Link>

            <Link to="/admin/audit" className="admin-quick-card">
              <span className="quick-icon"><ShieldCheckIcon size={20} /></span>
              <div>
                <strong>System Audit Log</strong>
                <p>Immutable log of administrative approvals, rejections, and security events.</p>
              </div>
            </Link>
          </div>
        </div>

        <div className="portal-card">
          <h2 style={{ fontSize: '1.15rem', fontWeight: 600, marginBottom: '1.25rem' }}>
            Recent Platform Audit Activity
          </h2>
          <div className="audit-list">
            {recentLogs.map((log) => (
              <div key={log.id} className="audit-list-item" style={{ borderBottom: '1px solid #f1f5f9', padding: '0.75rem 0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                  <span className="badge badge-neutral" style={{ fontSize: '0.75rem' }}>
                    {log.action}
                  </span>
                  <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                    {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p style={{ margin: 0, fontSize: '0.875rem', color: '#334155' }}>
                  <strong>{log.target || log.actor}:</strong> {log.details}
                </p>
              </div>
            ))}
          </div>
          <div style={{ marginTop: '1rem', textAlign: 'right' }}>
            <Link to="/admin/audit" style={{ fontSize: '0.875rem', color: '#2563eb', textDecoration: 'none', fontWeight: 600, display: 'inline-flex', alignItems: 'center', minHeight: '32px', padding: '4px 8px' }}>
              View full audit history →
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

