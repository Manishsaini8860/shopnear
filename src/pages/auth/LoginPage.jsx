import { useEffect, useState, useCallback } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../useAuth'
import { authService } from '../../services/authService'
import { CartIcon, StoreIcon, ClockIcon, CloseIcon, LockIcon, ExternalLinkIcon } from '../../components/common/Icons'

export function LoginPage() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const resolveDestination = useCallback((targetUser) => {
    const roleDestination = authService.getDestinationForUser(targetUser)
    const from = location.state?.from?.pathname
    let destination = roleDestination
    if (from && from.startsWith(roleDestination) && !from.includes('status') && !from.includes('pending')) {
      destination = from
    } else if (roleDestination === '/customer') {
      const searchParams = new URLSearchParams(location.search)
      const q = searchParams.get('q')
      const category = searchParams.get('category')
      if (q && q.trim()) {
        destination = `/customer/products?q=${encodeURIComponent(q.trim())}`
      } else if (category && category.trim()) {
        destination = `/customer/products?category=${encodeURIComponent(category.trim())}`
      }
    }
    return destination
  }, [location])

  // If already authenticated, redirect to role portal immediately
  useEffect(() => {
    if (user) {
      navigate(resolveDestination(user), { replace: true })
    }
  }, [user, navigate, resolveDestination])

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (!email.trim() || !password) {
      setError('Please provide both your email and password.')
      return
    }

    setSubmitting(true)
    try {
      const loggedUser = await login(email, password)
      navigate(resolveDestination(loggedUser), { replace: true })
    } catch (err) {
      setError(err.message || 'Login failed. Please verify your credentials.')
    } finally {
      setSubmitting(false)
    }
  }

  // Helper to load test accounts for instant evaluation
  function fillDemoAccount(demoEmail, demoPass) {
    setEmail(demoEmail)
    setPassword(demoPass)
    setError('')
  }

  return (
    <div className="auth-page-container">
      <div className="auth-card">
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
          <h1>Welcome Back</h1>
          <p>Sign in to access your role-based ShopNear portal</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="login-email">Email Address</label>
            <input
              id="login-email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
              disabled={submitting}
            />
          </div>

          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label htmlFor="login-password">Password</label>
            </div>
            <div className="password-input-wrap">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
                disabled={submitting}
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-lg"
            style={{ width: '100%', marginTop: '8px' }}
            disabled={submitting}
          >
            {submitting ? 'Authenticating...' : 'Sign In →'}
          </button>
        </form>

        {/* Instant Demo Account Selector for Rapid Multi-Role Verification (DEV ONLY) */}
        {import.meta.env.DEV && (
          <div className="demo-accounts-box">
            <p className="demo-box-title">Instant Demo Sign-In (Click to Test):</p>
            <div className="demo-chips-grid">
              <button
                type="button"
                className="demo-chip chip-customer"
                onClick={() => fillDemoAccount('customer@shopnear.local', 'CustomerPass123!')}
              >
                <CartIcon size={14} /> Shopper
              </button>
              <button
                type="button"
                className="demo-chip chip-seller"
                onClick={() => fillDemoAccount('seller@shopnear.local', 'SellerPass123!')}
              >
                <StoreIcon size={14} /> Approved Seller
              </button>
              <button
                type="button"
                className="demo-chip chip-pending"
                onClick={() => fillDemoAccount('pending_seller@shopnear.local', 'PendingPass123!')}
              >
                <ClockIcon size={14} /> Pending Seller
              </button>
              <button
                type="button"
                className="demo-chip chip-rejected"
                onClick={() => fillDemoAccount('rejected_seller@shopnear.local', 'RejectPass123!')}
              >
                <CloseIcon size={14} strokeWidth={2.5} /> Rejected Seller
              </button>
              <button
                type="button"
                className="demo-chip chip-admin"
                onClick={() => fillDemoAccount('admin@shopnear.local', 'AdminPass123!')}
              >
                <LockIcon size={14} /> Administrator
              </button>
            </div>
          </div>
        )}

        <div className="auth-card-footer">
          <p>
            Don't have an account yet?{' '}
            <Link to="/signup" className="auth-link">
              Create an Account
            </Link>
          </p>
          <p style={{ marginTop: '8px' }}>
            <Link to="/seller/signup" className="auth-link secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              Register as a Local Merchant <ExternalLinkIcon size={13} />
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

