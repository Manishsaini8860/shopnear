import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../useAuth'

export function SellerApplicationPage() {
  const { applyAsSeller } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    mobile: '',
    password: '',
    shopName: '',
    businessCategory: 'Electronics & Electricals',
    shopAddress: '',
    city: 'Noida',
    shopDescription: '',
    documentType: 'business_license',
    documentFileName: 'Trade_License_2026.pdf',
  })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (
      !form.fullName.trim() ||
      !form.email.trim() ||
      !form.mobile.trim() ||
      !form.password ||
      !form.shopName.trim() ||
      !form.shopAddress.trim()
    ) {
      setError('Please complete all mandatory store details.')
      return
    }

    setSubmitting(true)
    try {
      await applyAsSeller({
        full_name: form.fullName.trim(),
        email: form.email.trim(),
        mobile: form.mobile.trim(),
        password: form.password,
        shop_name: form.shopName.trim(),
        business_category: form.businessCategory,
        shop_description: form.shopDescription.trim(),
        shop_address: form.shopAddress.trim(),
        city: form.city.trim(),
        documents: [
          {
            name: form.documentFileName || 'Storefront_Verification_Doc.pdf',
            type: form.documentType,
            status: 'pending',
          },
        ],
      })
      // Strictly redirect to pending verification portal
      navigate('/seller/pending', { replace: true })
    } catch (err) {
      setError(err.message || 'Application submission failed. Please check inputs.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-page-container">
      <div className="auth-card" style={{ maxWidth: '680px' }}>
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
          <div className="verification-notice-pill">
            <span>🛡️ Verified Merchant Onboarding</span>
          </div>
          <h1>Apply as a Local Merchant</h1>
          <p>
            Join our neighborhood network. All physical shops undergo administrative verification before appearing in community search.
          </p>
        </div>

        <div className="seller-steps-progress">
          <div className="step-prog-item active">
            <span className="step-num">1</span>
            <span className="step-text">Merchant Info</span>
          </div>
          <div className="step-prog-line active"></div>
          <div className="step-prog-item active">
            <span className="step-num">2</span>
            <span className="step-text">Store Profile</span>
          </div>
          <div className="step-prog-line active"></div>
          <div className="step-prog-item active">
            <span className="step-num">3</span>
            <span className="step-text">KYC Verification</span>
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <h3 className="form-section-label">1. Merchant &amp; Contact Information</h3>

          <div className="form-grid-2">
            <div className="form-group">
              <label htmlFor="seller-name">Owner / Authorized Name *</label>
              <input
                id="seller-name"
                name="fullName"
                type="text"
                placeholder="e.g. Ramesh Kumar"
                value={form.fullName}
                onChange={handleChange}
                required
                disabled={submitting}
              />
            </div>

            <div className="form-group">
              <label htmlFor="seller-mobile">Business Phone / WhatsApp *</label>
              <input
                id="seller-mobile"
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

          <div className="form-grid-2">
            <div className="form-group">
              <label htmlFor="seller-email">Official Email Address *</label>
              <input
                id="seller-email"
                name="email"
                type="email"
                placeholder="shop@example.com"
                value={form.email}
                onChange={handleChange}
                required
                disabled={submitting}
              />
            </div>

            <div className="form-group">
              <label htmlFor="seller-pass">Account Password *</label>
              <input
                id="seller-pass"
                name="password"
                type="password"
                placeholder="Min 6 chars"
                value={form.password}
                onChange={handleChange}
                required
                disabled={submitting}
              />
            </div>
          </div>

          <h3 className="form-section-label" style={{ marginTop: '20px' }}>2. Physical Store Details</h3>

          <div className="form-grid-2">
            <div className="form-group">
              <label htmlFor="seller-shop-name">Shop / Trade Name *</label>
              <input
                id="seller-shop-name"
                name="shopName"
                type="text"
                placeholder="e.g. Kumar Electronics & Spares"
                value={form.shopName}
                onChange={handleChange}
                required
                disabled={submitting}
              />
            </div>

            <div className="form-group">
              <label htmlFor="seller-category">Primary Category *</label>
              <select
                id="seller-category"
                name="businessCategory"
                value={form.businessCategory}
                onChange={handleChange}
                disabled={submitting}
              >
                <option value="Electronics & Electricals">Electronics &amp; Electricals</option>
                <option value="Groceries & Organics">Groceries &amp; Organics</option>
                <option value="Hardware & Tools">Hardware &amp; Tools</option>
                <option value="Mobiles & Accessories">Mobiles &amp; Accessories</option>
                <option value="Pharmacy & Wellness">Pharmacy &amp; Wellness</option>
                <option value="Home & Kitchen">Home &amp; Kitchen</option>
              </select>
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label htmlFor="seller-address">Physical Shop Street Address *</label>
              <input
                id="seller-address"
                name="shopAddress"
                type="text"
                placeholder="Shop No., Market Complex, Sector / Street"
                value={form.shopAddress}
                onChange={handleChange}
                required
                disabled={submitting}
              />
            </div>

            <div className="form-group">
              <label htmlFor="seller-city">City / Region *</label>
              <input
                id="seller-city"
                name="city"
                type="text"
                value={form.city}
                onChange={handleChange}
                required
                disabled={submitting}
              />
            </div>
          </div>

          <h3 className="form-section-label" style={{ marginTop: '20px' }}>3. Store Verification &amp; KYC</h3>

          <div className="form-grid-2">
            <div className="form-group">
              <label htmlFor="seller-doc-type">Verification Document Type *</label>
              <select
                id="seller-doc-type"
                name="documentType"
                value={form.documentType}
                onChange={handleChange}
                disabled={submitting}
              >
                <option value="business_license">Municipal Trade License</option>
                <option value="shop_photo">Storefront Board Photograph</option>
                <option value="tax_id">GSTIN / Registration Certificate</option>
                <option value="id_proof">Government ID of Proprietor</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="seller-doc-file">Verification Document File Name *</label>
              <input
                id="seller-doc-file"
                name="documentFileName"
                type="text"
                placeholder="e.g. Trade_License_2026.pdf"
                value={form.documentFileName}
                onChange={handleChange}
                disabled={submitting}
              />
              <span className="field-hint" style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '4px', display: 'block' }}>
                Accepted formats: PDF, JPG, PNG (Max 5MB)
              </span>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="seller-desc">Shop Description &amp; Specialty</label>
            <textarea
              id="seller-desc"
              name="shopDescription"
              rows={3}
              placeholder="Tell neighborhood customers about your genuine products, local warranties, and offline walk-in service..."
              value={form.shopDescription}
              onChange={handleChange}
              disabled={submitting}
            ></textarea>
          </div>

          <div className="verification-disclaimer">
            <p>
              🔒 <strong>Verification Policy:</strong> Applications are manually audited by ShopNear administrators. Once approved, your shop badge and products will become visible to customers.
            </p>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-lg"
            style={{ width: '100%', marginTop: '16px' }}
            disabled={submitting}
          >
            {submitting ? 'Submitting Application...' : 'Submit Application for Review →'}
          </button>
        </form>

        <div className="auth-card-footer">
          <p>
            Already registered?{' '}
            <Link to="/login" className="auth-link">
              Sign In to Your Dashboard
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

