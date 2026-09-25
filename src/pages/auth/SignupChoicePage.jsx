import { Link } from 'react-router-dom'
import { CartIcon, StoreIcon, ArrowRightIcon } from '../../components/common/Icons'

export function SignupChoicePage() {
  return (
    <div className="auth-page-container">
      <div className="auth-card" style={{ maxWidth: '640px' }}>
        <div className="auth-card-header">
          <Link to="/" className="brand-logo" style={{ justifyContent: 'center', marginBottom: '16px' }}>
            <div className="brand-logo-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
              </svg>
            </div>
            <span className="brand-text">
              Shop<span className="brand-text-accent">Near</span>
            </span>
          </Link>
          <h1>Join the Neighborhood Network</h1>
          <p>Select how you would like to participate in ShopNear</p>
        </div>

        <div className="signup-choices-grid">
          <div className="choice-card">
            <div className="choice-icon" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CartIcon size={32} />
            </div>
            <h2>I Want to Shop Locally</h2>
            <p>
              Compare products and prices across neighborhood shops. Choose whether to order Cash on Delivery or visit the physical store.
            </p>
            <Link to="/customer/signup" className="btn btn-primary" style={{ width: '100%', marginTop: 'auto', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
              <span>Register as Shopper</span>
              <ArrowRightIcon size={14} />
            </Link>
          </div>

          <div className="choice-card choice-card-seller">
            <div className="choice-icon" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <StoreIcon size={32} />
            </div>
            <h2>I Own a Local Shop</h2>
            <p>
              List your physical store, reach neighborhood buyers, display in-stock inventory, and accept verified local orders.
            </p>
            <Link to="/seller/signup" className="btn btn-outline" style={{ width: '100%', marginTop: 'auto', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
              <span>Apply as Local Seller</span>
              <ArrowRightIcon size={14} />
            </Link>
          </div>
        </div>

        <div className="auth-card-footer" style={{ marginTop: '28px' }}>
          <p>
            Already have an account?{' '}
            <Link to="/login" className="auth-link">
              Sign In Here
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

