import { useState } from 'react'
import { Link, Outlet } from 'react-router-dom'
import { AccessBanner } from '../common/AccessBanner'

export function PublicLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <div className="app-shell public-shell">
      <AccessBanner />
      <header className="public-header">
        <div className="public-header-inner">
          <Link to="/" className="brand-logo" onClick={() => setMobileMenuOpen(false)}>
            <div className="brand-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
              </svg>
            </div>
            <span className="brand-name">
              Shop<span className="brand-highlight">Near</span>
            </span>
            <span className="brand-badge">Local</span>
          </Link>

          <nav className="public-nav desktop-only">
            <a href="/#how-it-works" className="public-nav-link">
              How It Works
            </a>
            <a href="/#compare-showcase" className="public-nav-link">
              Compare Matrix
            </a>
            <Link to="/about" className="public-nav-link">
              About
            </Link>
            <Link to="/seller/apply" className="public-nav-link merchant-link">
              For Sellers ↗
            </Link>
          </nav>

          <div className="public-header-actions desktop-only">
            <Link to="/login" className="btn btn-ghost btn-sm">
              Sign In
            </Link>
            <Link to="/signup" className="btn btn-primary btn-sm">
              Join Free →
            </Link>
          </div>

          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? '✕' : '☰'}
          </button>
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
              <div className="mobile-nav-links">
                <a href="/#how-it-works" className="mobile-nav-link" onClick={() => setMobileMenuOpen(false)}>
                  🔍 How It Works
                </a>
                <a href="/#compare-showcase" className="mobile-nav-link" onClick={() => setMobileMenuOpen(false)}>
                  ⚖️ Compare Matrix
                </a>
                <Link to="/about" className="mobile-nav-link" onClick={() => setMobileMenuOpen(false)}>
                  ℹ️ About ShopNear
                </Link>
                <Link to="/seller/apply" className="mobile-nav-link" onClick={() => setMobileMenuOpen(false)}>
                  🏪 For Local Sellers
                </Link>
              </div>
              <div className="mobile-nav-actions">
                <Link to="/login" className="btn btn-outline" style={{ width: '100%' }} onClick={() => setMobileMenuOpen(false)}>
                  Sign In
                </Link>
                <Link to="/signup" className="btn btn-primary" style={{ width: '100%' }} onClick={() => setMobileMenuOpen(false)}>
                  Create Shopper Account →
                </Link>
                <Link to="/seller/apply" className="btn btn-secondary" style={{ width: '100%' }} onClick={() => setMobileMenuOpen(false)}>
                  Register Your Shop
                </Link>
              </div>
            </div>
          </>
        )}
      </header>

      <main className="public-content">
        <Outlet />
      </main>

      <footer className="public-footer">
        <div className="public-footer-inner">
          <div className="footer-brand">
            <Link to="/" className="brand-logo">
              <div className="brand-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                  <polyline points="9 22 9 12 15 12 15 22" />
                </svg>
              </div>
              <span className="brand-name">
                Shop<span className="brand-highlight">Near</span>
              </span>
            </Link>
            <p className="footer-tagline">
              Hyper-local commerce engineered for Indian neighborhoods. Discover nearby stores, compare prices side-by-side, verify stock, and decide between instant Cash on Delivery or physical store walk-ins.
            </p>
            <div className="footer-location-badge">
              <span className="live-dot"></span>
              <span>10 km Radius Coverage • Noida &amp; Delhi NCR</span>
            </div>
          </div>

          <div className="footer-links">
            <div className="footer-col">
              <h4>Shoppers</h4>
              <Link to="/login">Explore Catalog</Link>
              <Link to="/login">Compare Local Shops</Link>
              <Link to="/signup">Customer Sign Up</Link>
              <Link to="/login">Order Tracking</Link>
            </div>
            <div className="footer-col">
              <h4>Local Merchants</h4>
              <Link to="/seller/apply">Sell on ShopNear</Link>
              <Link to="/seller/pending">Merchant KYC Audit</Link>
              <Link to="/login">Seller Sign In</Link>
              <Link to="/seller/premium">Spotlight Visibility</Link>
            </div>
            <div className="footer-col">
              <h4>Trust &amp; Transparency</h4>
              <span>✓ Physical Store Verification</span>
              <span>✓ Guaranteed Cash on Delivery</span>
              <span>✓ In-Person Product Inspection</span>
              <span>✓ Zero Manipulated Reviews</span>
            </div>
          </div>
        </div>

        <div className="footer-bottom-bar">
          <div className="footer-bottom-inner">
            <p>© 2026 ShopNear Technologies. Built for neighborhood retail trust.</p>
            <div className="footer-bottom-links">
              <Link to="/about">About Us</Link>
              <span>•</span>
              <a href="#privacy">Privacy</a>
              <span>•</span>
              <a href="#terms">Terms</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
