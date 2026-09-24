import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../useAuth'
import { useCart } from '../../useCart'
import { AccessBanner } from '../common/AccessBanner'

export function CustomerLayout() {
  const { user, profile, logout } = useAuth()
  const { itemCount } = useCart()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  function handleLogout() {
    logout()
    navigate('/', { replace: true })
  }

  const userInitial = profile?.full_name?.trim()?.charAt(0) || profile?.name?.trim()?.charAt(0) || user?.email?.charAt(0) || 'U'
  const userDisplayName = profile?.full_name || profile?.name || 'My Account'

  return (
    <div className="app-shell customer-shell">
      <AccessBanner />
      <header className="customer-header">
        <div className="customer-header-inner">
          <div className="header-left">
            <Link to="/customer" className="brand-logo">
              <div className="brand-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                  <polyline points="9 22 9 12 15 12 15 22" />
                </svg>
              </div>
              <span className="brand-name">
                Shop<span className="brand-highlight">Near</span>
              </span>
              <span className="brand-badge">Shopper</span>
            </Link>

            <div className="customer-header-location desktop-only" title="Your Current Local Discovery Zone">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="loc-pin-icon">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <span className="loc-city">Sector 18, Noida</span>
              <span className="loc-dot">•</span>
              <span className="loc-radius">10 km Radius</span>
            </div>
          </div>

          <nav className="customer-nav desktop-only" aria-label="Customer Navigation">
            <NavLink
              to="/customer"
              end
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
              </svg>
              <span>Dashboard</span>
            </NavLink>
            <NavLink
              to="/customer/products"
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="14" width="7" height="7" rx="1" />
                <rect x="3" y="14" width="7" height="7" rx="1" />
              </svg>
              <span>Nearby Products</span>
            </NavLink>
            <NavLink
              to="/customer/compare"
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M16 16l3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1zM2 16l3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1zM7 21h10M12 3v18M3 7h18" />
              </svg>
              <span>Compare</span>
            </NavLink>
            <NavLink
              to="/customer/sellers"
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 9l1-5h16l1 5M21 9v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9M9 21V12h6v9M3 9h18" />
              </svg>
              <span>Stores</span>
            </NavLink>
            <NavLink
              to="/customer/orders"
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                <line x1="12" y1="22.08" x2="12" y2="12" />
              </svg>
              <span>Orders</span>
            </NavLink>
            <NavLink
              to="/customer/wishlist"
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
              <span>Saved</span>
            </NavLink>
          </nav>

          <div className="header-right">
            <Link to="/customer/cart" className="cart-header-link" aria-label="Shopping Cart">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
              <span className="desktop-only">Cart</span>
              {itemCount > 0 && <span className="cart-count-pill">{itemCount}</span>}
            </Link>

            <div className="user-profile-menu desktop-only">
              <Link to="/customer/profile" className="user-avatar-btn" title="View Customer Profile">
                <span className="user-initial">{userInitial}</span>
                <span className="user-display-name">{userDisplayName}</span>
              </Link>
              <button
                type="button"
                className="btn btn-outline-danger btn-xs"
                onClick={handleLogout}
                style={{ minHeight: '32px', padding: '0 12px' }}
                title="Sign Out"
              >
                Sign Out
              </button>
            </div>

            <button
              type="button"
              className="mobile-toggle-btn"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? '✕' : '☰'}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <>
            <div
              className="mobile-nav-backdrop"
              onClick={() => setMobileMenuOpen(false)}
              aria-hidden="true"
            />
            <div className="mobile-nav-drawer">
              <div className="mobile-user-row" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px solid var(--border-subtle)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="user-initial">{userInitial}</span>
                  <strong style={{ fontSize: '0.95rem', color: 'var(--ink)' }}>{userDisplayName}</strong>
                </div>
                <button
                  type="button"
                  className="btn btn-outline-danger btn-sm"
                  onClick={handleLogout}
                  style={{ minHeight: '38px', padding: '0 14px' }}
                >
                  Sign Out
                </button>
              </div>

              <div className="mobile-nav-links">
                <NavLink
                  to="/customer"
                  end
                  className="mobile-nav-link"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '8px', verticalAlign: 'middle' }}>
                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                    <polyline points="9 22 9 12 15 12 15 22" />
                  </svg>
                  Customer Dashboard
                </NavLink>
                <NavLink
                  to="/customer/products"
                  className="mobile-nav-link"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '8px', verticalAlign: 'middle' }}>
                    <rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" />
                  </svg>
                  Nearby Products
                </NavLink>
                <NavLink
                  to="/customer/compare"
                  className="mobile-nav-link"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '8px', verticalAlign: 'middle' }}>
                    <path d="M16 16l3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1zM2 16l3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1zM7 21h10M12 3v18M3 7h18" />
                  </svg>
                  Compare Shops
                </NavLink>
                <NavLink
                  to="/customer/sellers"
                  className="mobile-nav-link"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '8px', verticalAlign: 'middle' }}>
                    <path d="M3 9l1-5h16l1 5M21 9v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9M9 21V12h6v9M3 9h18" />
                  </svg>
                  Local Stores
                </NavLink>
                <NavLink
                  to="/customer/orders"
                  className="mobile-nav-link"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '8px', verticalAlign: 'middle' }}>
                    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                    <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                    <line x1="12" y1="22.08" x2="12" y2="12" />
                  </svg>
                  My Orders
                </NavLink>
                <NavLink
                  to="/customer/wishlist"
                  className="mobile-nav-link"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '8px', verticalAlign: 'middle' }}>
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                  </svg>
                  Saved Wishlist
                </NavLink>
                <NavLink
                  to="/customer/profile"
                  className="mobile-nav-link"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '8px', verticalAlign: 'middle' }}>
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
                  </svg>
                  Profile &amp; Address Book
                </NavLink>
              </div>
            </div>
          </>
        )}
      </header>

      <main className="customer-main-content">
        <Outlet />
      </main>

      <footer className="public-footer" style={{ marginTop: '60px', padding: '40px 0 0' }}>
        <div className="footer-bottom-bar" style={{ background: 'transparent' }}>
          <div className="footer-bottom-inner" style={{ maxWidth: '1280px' }}>
            <p>© 2026 ShopNear Customer Marketplace • Cash on Delivery &amp; Local Offline Shop Verification</p>
            <div className="footer-bottom-links">
              <Link to="/customer/products">Catalog</Link>
              <span>•</span>
              <Link to="/customer/compare">Compare Matrix</Link>
              <span>•</span>
              <Link to="/customer/orders">Orders</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
