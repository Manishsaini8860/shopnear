import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../useAuth'
import { AccessBanner } from '../common/AccessBanner'

export function SellerLayout() {
  const { profile, logout } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const verificationStatus = profile?.verification_status || 'pending'
  const isApproved = verificationStatus === 'approved'

  function handleLogout() {
    logout()
    navigate('/', { replace: true })
  }

  return (
    <div className="app-shell seller-shell">
      <AccessBanner />
      <header className="seller-header">
        <div className="seller-header-inner">
          <div className="header-left">
            <button
              type="button"
              className="seller-menu-toggle"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Toggle Seller Sidebar"
            >
              ☰
            </button>
            <Link to="/seller" className="brand-logo">
              <div className="brand-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                  <polyline points="9 22 9 12 15 12 15 22" />
                </svg>
              </div>
              <span className="brand-name">
                Shop<span className="brand-highlight">Near</span>
              </span>
              <span className="brand-badge" style={{ background: '#fef3c7', color: '#92400e', borderColor: '#fde68a' }}>Seller</span>
            </Link>
          </div>

          <div className="seller-status-header-info">
            <div className="shop-identity">
              <span className="shop-icon">🏪</span>
              <span className="shop-name">{profile?.shop_name || 'My Local Store'}</span>
            </div>

            {isApproved ? (
              <span className="status-pill status-verified" title="Storefront is live in customer search">
                ✓ Verified Seller
              </span>
            ) : verificationStatus === 'rejected' ? (
              <span className="status-pill status-rejected" title="Application rejected">
                ✕ Action Required
              </span>
            ) : (
              <span className="status-pill status-pending" title="Awaiting admin verification">
                ⏳ Pending Verification
              </span>
            )}

            <button
              type="button"
              className="btn btn-outline-danger btn-xs"
              onClick={handleLogout}
              title="Sign Out"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <div className="seller-body-container">
        <aside className={`seller-sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
          <div className="seller-sidebar-header">
            <p className="sidebar-section-title">Seller Management</p>
          </div>

          <nav className="seller-nav-links">
            <NavLink
              to="/seller"
              end
              className={({ isActive }) => (isActive ? 'seller-nav-item active' : 'seller-nav-item')}
              onClick={() => setSidebarOpen(false)}
            >
              <span className="nav-icon">📊</span>
              Overview &amp; Stats
            </NavLink>

            {isApproved ? (
              <>
                <NavLink
                  to="/seller/products"
                  className={({ isActive }) => (isActive ? 'seller-nav-item active' : 'seller-nav-item')}
                  onClick={() => setSidebarOpen(false)}
                >
                  <span className="nav-icon">📦</span>
                  Products &amp; Inventory
                </NavLink>

                <NavLink
                  to="/seller/orders"
                  className={({ isActive }) => (isActive ? 'seller-nav-item active' : 'seller-nav-item')}
                  onClick={() => setSidebarOpen(false)}
                >
                  <span className="nav-icon">🛒</span>
                  Orders &amp; Fulfillment
                </NavLink>

                <NavLink
                  to="/seller/reviews"
                  className={({ isActive }) => (isActive ? 'seller-nav-item active' : 'seller-nav-item')}
                  onClick={() => setSidebarOpen(false)}
                >
                  <span className="nav-icon">⭐</span>
                  Customer Reviews
                </NavLink>

                <NavLink
                  to="/seller/premium"
                  className={({ isActive }) => (isActive ? 'seller-nav-item active' : 'seller-nav-item')}
                  onClick={() => setSidebarOpen(false)}
                >
                  <span className="nav-icon">🚀</span>
                  Premium Visibility
                </NavLink>
              </>
            ) : (
              <NavLink
                to={verificationStatus === 'rejected' ? '/seller/application-status' : '/seller/pending'}
                className="seller-nav-item active"
                onClick={() => setSidebarOpen(false)}
              >
                <span className="nav-icon">📋</span>
                Application Review
              </NavLink>
            )}

            <div className="sidebar-divider"></div>

            <NavLink
              to="/seller/profile"
              className={({ isActive }) => (isActive ? 'seller-nav-item active' : 'seller-nav-item')}
              onClick={() => setSidebarOpen(false)}
            >
              <span className="nav-icon">🏬</span>
              Shop Profile
            </NavLink>

            <NavLink
              to="/seller/settings"
              className={({ isActive }) => (isActive ? 'seller-nav-item active' : 'seller-nav-item')}
              onClick={() => setSidebarOpen(false)}
            >
              <span className="nav-icon">⚙️</span>
              Settings
            </NavLink>
          </nav>

          <div className="sidebar-footer-notice">
            <p className="notice-title">Trust &amp; Safety</p>
            <p className="notice-desc">
              Only approved local merchants appear in neighborhood search.
            </p>
          </div>
        </aside>

        <main className="seller-main-viewport">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

