import { useState, useEffect } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../useAuth'
import { useCart } from '../../useCart'
import { AccessBanner } from '../common/AccessBanner'
import {
  CartIcon,
  CompareIcon,
  PinIcon,
  StoreIcon,
  PackageIcon,
  HeartIcon,
  UserIcon,
  CloseIcon,
  MenuIcon,
  ChevronDownIcon,
} from '../common/Icons'

export function CustomerLayout() {
  const { user, profile, logout } = useAuth()
  const { itemCount } = useCart()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)

  function handleLogout() {
    logout()
    navigate('/', { replace: true })
  }

  useEffect(() => {
    if (!profileMenuOpen) return
    function onKey(e) {
      if (e.key === 'Escape') setProfileMenuOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [profileMenuOpen])

  const userInitial = profile?.full_name?.trim()?.charAt(0) || profile?.name?.trim()?.charAt(0) || user?.email?.charAt(0) || 'U'
  const userDisplayName = profile?.full_name || profile?.name || 'My Account'
  const userFirstName = profile?.full_name?.trim()?.split(' ')[0] || profile?.name?.trim()?.split(' ')[0] || 'Account'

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

            <div className="location-selector-pill desktop-only" title="Your Current Local Discovery Zone">
              <PinIcon size={14} className="loc-pin-icon" />
              <span className="loc-text"><strong>Sector 18, Noida</strong> · 10 km</span>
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
              <CompareIcon size={15} />
              <span>Compare</span>
            </NavLink>
            <NavLink
              to="/customer/sellers"
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
              <StoreIcon size={15} />
              <span>Stores</span>
            </NavLink>
            <NavLink
              to="/customer/orders"
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
              <PackageIcon size={15} />
              <span>Orders</span>
            </NavLink>
            <NavLink
              to="/customer/wishlist"
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
              <HeartIcon size={15} />
              <span>Saved</span>
            </NavLink>
          </nav>

          <div className="header-right">
            <Link to="/customer/cart" className="cart-header-link" aria-label="Shopping Cart">
              <CartIcon size={16} />
              <span className="desktop-only">Cart</span>
              {itemCount > 0 && <span className="cart-count-pill">{itemCount}</span>}
            </Link>

            <div className="profile-dropdown-container desktop-only">
              <button
                type="button"
                className={`profile-trigger-btn ${profileMenuOpen ? 'open' : ''}`}
                onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                aria-expanded={profileMenuOpen}
                aria-label="User Account Menu"
              >
                <span className="user-initial">{userInitial}</span>
                <span className="user-display-name">{userFirstName}</span>
                <ChevronDownIcon size={13} className="chevron-icon" />
              </button>

              {profileMenuOpen && (
                <>
                  <div className="profile-dropdown-backdrop" onClick={() => setProfileMenuOpen(false)} aria-hidden="true" />
                  <div className="profile-dropdown-popover" role="menu">
                    <div className="profile-dropdown-header">
                      <span className="profile-name">{userDisplayName}</span>
                      <span className="profile-email">{user?.email || 'customer@shopnear.local'}</span>
                    </div>
                    <Link to="/customer/profile" className="profile-dropdown-item" onClick={() => setProfileMenuOpen(false)}>
                      <UserIcon size={15} />
                      <span>Profile &amp; Address Book</span>
                    </Link>
                    <Link to="/customer/orders" className="profile-dropdown-item" onClick={() => setProfileMenuOpen(false)}>
                      <PackageIcon size={15} />
                      <span>My Orders</span>
                    </Link>
                    <Link to="/customer/wishlist" className="profile-dropdown-item" onClick={() => setProfileMenuOpen(false)}>
                      <HeartIcon size={15} />
                      <span>Saved Wishlist</span>
                    </Link>
                    <div className="profile-dropdown-divider" />
                    <button
                      type="button"
                      className="profile-dropdown-signout"
                      onClick={() => {
                        setProfileMenuOpen(false)
                        handleLogout()
                      }}
                    >
                      <CloseIcon size={14} />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </>
              )}
            </div>

            <button
              type="button"
              className="mobile-toggle-btn"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <CloseIcon size={18} /> : <MenuIcon size={18} />}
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
                  style={{ minHeight: '36px', padding: '0 12px' }}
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
                  <CompareIcon size={15} className="mr-2" style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                  Compare Shops
                </NavLink>
                <NavLink
                  to="/customer/sellers"
                  className="mobile-nav-link"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <StoreIcon size={15} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                  Local Stores
                </NavLink>
                <NavLink
                  to="/customer/orders"
                  className="mobile-nav-link"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <PackageIcon size={15} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                  My Orders
                </NavLink>
                <NavLink
                  to="/customer/wishlist"
                  className="mobile-nav-link"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <HeartIcon size={15} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                  Saved Wishlist
                </NavLink>
                <NavLink
                  to="/customer/profile"
                  className="mobile-nav-link"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <UserIcon size={15} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                  Profile &amp; Address Book
                </NavLink>
              </div>

              <div style={{ marginTop: 'auto', paddingTop: '16px', borderTop: '1px solid var(--border-subtle)' }}>
                <button
                  type="button"
                  className="btn btn-outline-danger"
                  style={{ width: '100%', minHeight: '40px' }}
                  onClick={handleLogout}
                >
                  Sign Out of Account
                </button>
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
