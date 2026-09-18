import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../useAuth'

export function CustomerSignupPage() {
  const { signupCustomer } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    mobile: '',
    password: '',
    confirmPassword: '',
    deliveryAddress: '',
  })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (!form.fullName.trim() || !form.email.trim() || !form.mobile.trim() || !form.password) {
      setError('Please fill in all mandatory fields.')
      return
    }

    if (form.password.length < 6) {
      setError('Password must contain at least 6 characters.')
      return
    }

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match. Please re-enter.')
      return
    }

    setSubmitting(true)
    try {
      await signupCustomer({
        full_name: form.fullName.trim(),
        email: form.email.trim(),
        mobile: form.mobile.trim(),
        password: form.password,
        delivery_address: form.deliveryAddress.trim(),
      })
      navigate('/customer', { replace: true })
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-page-container">
      <div className="auth-card" style={{ maxWidth: '520px' }}>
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
          <h1>Create Shopper Account</h1>
          <p>Explore nearby stores, compare prices, and order Cash on Delivery</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="cust-name">Full Name *</label>
            <input
              id="cust-name"
              name="fullName"
              type="text"
              placeholder="e.g. Priya Sharma"
              value={form.fullName}
              onChange={handleChange}
              required
              disabled={submitting}
            />
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label htmlFor="cust-email">Email Address *</label>
              <input
                id="cust-email"
                name="email"
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                required
                disabled={submitting}
              />
            </div>

            <div className="form-group">
              <label htmlFor="cust-mobile">Mobile Number *</label>
              <input
                id="cust-mobile"
                name="mobile"
                type="tel"
                placeholder="10-digit mobile"
                value={form.mobile}
                onChange={handleChange}
                required
                disabled={submitting}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="cust-address">Delivery Street Address (Optional)</label>
            <input
              id="cust-address"
              name="deliveryAddress"
              type="text"
              placeholder="House/Flat No., Society, Sector/Area"
              value={form.deliveryAddress}
              onChange={handleChange}
              disabled={submitting}
            />
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label htmlFor="cust-pass">Password *</label>
              <input
                id="cust-pass"
                name="password"
                type="password"
                placeholder="Min 6 chars"
                value={form.password}
                onChange={handleChange}
                required
                disabled={submitting}
              />
            </div>

            <div className="form-group">
              <label htmlFor="cust-confirm-pass">Confirm Password *</label>
              <input
                id="cust-confirm-pass"
                name="confirmPassword"
                type="password"
                placeholder="Re-enter password"
                value={form.confirmPassword}
                onChange={handleChange}
                required
                disabled={submitting}
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-lg"
            style={{ width: '100%', marginTop: '12px' }}
            disabled={submitting}
          >
            {submitting ? 'Creating Account...' : 'Register as Customer →'}
          </button>
        </form>

        <div className="auth-card-footer">
          <p>
            Already have an account?{' '}
            <Link to="/login" className="auth-link">
              Sign In
            </Link>
          </p>
          <p style={{ marginTop: '6px' }}>
            Are you a store owner?{' '}
            <Link to="/seller/signup" className="auth-link">
              Apply as a Seller ↗
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

