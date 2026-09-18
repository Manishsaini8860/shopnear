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

  const userInitial = profile?.full_name?.trim()?.charAt(0) || user?.email?.charAt(0) || 'U'
  const userDisplayName = profile?.full_name || 'My Account'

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

            <div className="location-pill desktop-only" style={{ marginLeft: '14px', fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px', background: 'var(--bg-muted)', padding: '4px 10px', borderRadius: '9999px', border: '1px solid var(--border-color)' }}>
              <span>📍</span>
              <span>Sector 18, Noida • 10 km Radius</span>
            </div>
          </div>

          <nav className="customer-nav desktop-only">
            <NavLink
              to="/customer/products"
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
              Nearby Products
            </NavLink>
            <NavLink
              to="/customer/compare"
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
              ⚖️ Compare Shops
            </NavLink>
            <NavLink
              to="/customer/sellers"
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
              🏪 Local Stores
            </NavLink>
            <NavLink
              to="/customer/orders"
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
              📦 My Orders
            </NavLink>
            <NavLink
              to="/customer/wishlist"
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
              ❤️ Saved
            </NavLink>
          </nav>

          <div className="header-right">
            <Link to="/customer/cart" className="cart-header-link" aria-label="Shopping Cart">
              <span>🛒</span>
              <span className="desktop-only">Bag</span>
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
          <div className="mobile-nav-drawer">
            <div className="mobile-user-row" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px solid var(--border-subtle)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className="user-initial">{userInitial}</span>
                <strong style={{ fontSize: '0.95rem', color: 'var(--ink)' }}>{userDisplayName}</strong>
              </div>
              <button type="button" className="btn btn-outline-danger btn-xs" onClick={handleLogout}>
                Sign Out
              </button>
            </div>

            <div className="mobile-nav-links">
              <NavLink
                to="/customer/products"
                className="mobile-nav-link"
                onClick={() => setMobileMenuOpen(false)}
              >
                📍 Nearby Products
              </NavLink>
              <NavLink
                to="/customer/compare"
                className="mobile-nav-link"
                onClick={() => setMobileMenuOpen(false)}
              >
                ⚖️ Compare Shops
              </NavLink>
              <NavLink
                to="/customer/sellers"
                className="mobile-nav-link"
                onClick={() => setMobileMenuOpen(false)}
              >
                🏪 Local Stores
              </NavLink>
              <NavLink
                to="/customer/orders"
                className="mobile-nav-link"
                onClick={() => setMobileMenuOpen(false)}
              >
                📦 My Orders
              </NavLink>
              <NavLink
                to="/customer/wishlist"
                className="mobile-nav-link"
                onClick={() => setMobileMenuOpen(false)}
              >
                ❤️ Saved Wishlist
              </NavLink>
              <NavLink
                to="/customer/profile"
                className="mobile-nav-link"
                onClick={() => setMobileMenuOpen(false)}
              >
                👤 Profile &amp; Address Book
              </NavLink>
            </div>
          </div>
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
