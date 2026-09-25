import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../useAuth'
import { AccessBanner } from '../common/AccessBanner'
import { StoreIcon, CheckIcon, CloseIcon, MenuIcon } from '../common/Icons'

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
              <MenuIcon size={18} />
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
              <StoreIcon size={15} className="shop-icon" />
              <span className="shop-name">{profile?.shop_name || 'My Local Store'}</span>
            </div>

            {isApproved ? (
              <span className="status-pill status-verified" title="Storefront is live in customer search">
                <CheckIcon size={12} />
                <span>Verified Seller</span>
              </span>
            ) : verificationStatus === 'rejected' ? (
              <span className="status-pill status-rejected" title="Application rejected">
                <CloseIcon size={12} />
                <span>Action Required</span>
              </span>
            ) : (
              <span className="status-pill status-pending" title="Awaiting admin verification">
                <span style={{ fontSize: '0.78rem' }}>⏳</span>
                <span>Pending Verification</span>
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
        {sidebarOpen && (
          <div
            className="portal-sidebar-backdrop"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
        )}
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
              <span className="nav-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="20" x2="18" y2="10" />
                  <line x1="12" y1="20" x2="12" y2="4" />
                  <line x1="6" y1="20" x2="6" y2="14" />
                </svg>
              </span>
              Overview &amp; Stats
            </NavLink>

            {isApproved ? (
              <>
                <NavLink
                  to="/seller/products"
                  className={({ isActive }) => (isActive ? 'seller-nav-item active' : 'seller-nav-item')}
                  onClick={() => setSidebarOpen(false)}
                >
                  <span className="nav-icon">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                      <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                      <line x1="12" y1="22.08" x2="12" y2="12" />
                    </svg>
                  </span>
                  Products &amp; Inventory
                </NavLink>

                <NavLink
                  to="/seller/orders"
                  className={({ isActive }) => (isActive ? 'seller-nav-item active' : 'seller-nav-item')}
                  onClick={() => setSidebarOpen(false)}
                >
                  <span className="nav-icon">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="9" cy="21" r="1" />
                      <circle cx="20" cy="21" r="1" />
                      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                    </svg>
                  </span>
                  Orders &amp; Fulfillment
                </NavLink>

                <NavLink
                  to="/seller/reviews"
                  className={({ isActive }) => (isActive ? 'seller-nav-item active' : 'seller-nav-item')}
                  onClick={() => setSidebarOpen(false)}
                >
                  <span className="nav-icon">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                    </svg>
                  </span>
                  Customer Reviews
                </NavLink>

                <NavLink
                  to="/seller/premium"
                  className={({ isActive }) => (isActive ? 'seller-nav-item active' : 'seller-nav-item')}
                  onClick={() => setSidebarOpen(false)}
                >
                  <span className="nav-icon">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                    </svg>
                  </span>
                  Premium Visibility
                </NavLink>
              </>
            ) : (
              <NavLink
                to={verificationStatus === 'rejected' ? '/seller/application-status' : '/seller/pending'}
                className="seller-nav-item active"
                onClick={() => setSidebarOpen(false)}
              >
                <span className="nav-icon">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="16" y1="13" x2="8" y2="13" />
                    <line x1="16" y1="17" x2="8" y2="17" />
                    <polyline points="10 9 9 9 8 9" />
                  </svg>
                </span>
                Application Review
              </NavLink>
            )}

            <div className="sidebar-divider"></div>

            <NavLink
              to="/seller/profile"
              className={({ isActive }) => (isActive ? 'seller-nav-item active' : 'seller-nav-item')}
              onClick={() => setSidebarOpen(false)}
            >
              <span className="nav-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                  <polyline points="9 22 9 12 15 12 15 22" />
                </svg>
              </span>
              Shop Profile
            </NavLink>

            <NavLink
              to="/seller/settings"
              className={({ isActive }) => (isActive ? 'seller-nav-item active' : 'seller-nav-item')}
              onClick={() => setSidebarOpen(false)}
            >
              <span className="nav-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="3" />
                  <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
                </svg>
              </span>
              Settings
            </NavLink>
          </nav>

          <div className="sidebar-footer-notice">
            <p className="notice-title">Trust &amp; Safety</p>
            <p className="notice-desc">
              Only approved local merchants appear in neighborhood search.
            </p>
            <button
              type="button"
              className="btn btn-outline-danger btn-sm"
              style={{ width: '100%', marginTop: '12px' }}
              onClick={handleLogout}
            >
              Sign Out
            </button>
          </div>
        </aside>

        <main className="seller-main-viewport">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

