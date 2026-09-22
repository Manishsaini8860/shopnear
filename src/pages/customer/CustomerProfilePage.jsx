import { useState } from 'react'
import { useAuth } from '../../useAuth'
import { dataService } from '../../services/dataService'

export function CustomerProfilePage() {
  const { user, profile } = useAuth()
  const [formData, setFormData] = useState({
    full_name: profile?.full_name || user?.full_name || '',
    email: user?.email || '',
    mobile: profile?.mobile || user?.mobile || '9833445566',
    address: profile?.address || 'Flat 402, Lotus Boulevard, Sector 100',
    city: profile?.city || 'Noida',
    preferred_payment: 'Cash on Delivery (COD)',
  })
  const [saveStatus, setSaveStatus] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    if (user?.id) {
      dataService.updateCustomerProfile(user.id, {
        full_name: formData.full_name,
        mobile: formData.mobile,
        address: formData.address,
        city: formData.city,
      })
    }
    setSaveStatus('Profile and delivery address updated successfully!')
    setTimeout(() => setSaveStatus(''), 3500)
  }

  return (
    <div className="portal-content-container">
      <div className="portal-page-header">
        <div>
          <h1>Customer Account & Profile</h1>
          <p className="portal-header-subtitle">
            Manage your delivery address, verified contact phone, and shopping preferences.
          </p>
        </div>
      </div>

      {saveStatus && <div className="toast-notification">{saveStatus}</div>}

      <div className="portal-grid-two-column" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
        <div className="portal-card">
          <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', fontWeight: 600 }}>Personal & Delivery Information</h2>

          <form onSubmit={handleSubmit}>
            <div className="form-group" style={{ marginBottom: '1.25rem' }}>
              <label htmlFor="profile-full-name" style={{ display: 'block', fontWeight: 600, marginBottom: '0.4rem', fontSize: '0.9rem' }}>Full Name</label>
              <input
                id="profile-full-name"
                type="text"
                className="portal-input"
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                required
                style={{ width: '100%', padding: '0.65rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              />
            </div>

            <div className="form-group" style={{ marginBottom: '1.25rem' }}>
              <label htmlFor="profile-email" style={{ display: 'block', fontWeight: 600, marginBottom: '0.4rem', fontSize: '0.9rem' }}>Email Address</label>
              <input
                id="profile-email"
                type="email"
                className="portal-input"
                value={formData.email}
                disabled
                style={{ width: '100%', padding: '0.65rem', borderRadius: '6px', border: '1px solid #cbd5e1', backgroundColor: '#f1f5f9', color: '#64748b' }}
              />
              <small style={{ color: '#64748b', fontSize: '0.8rem' }}>Registered login email cannot be changed directly.</small>
            </div>

            <div className="form-group" style={{ marginBottom: '1.25rem' }}>
              <label htmlFor="profile-phone" style={{ display: 'block', fontWeight: 600, marginBottom: '0.4rem', fontSize: '0.9rem' }}>Phone Number (for order delivery coordination)</label>
              <input
                id="profile-phone"
                type="tel"
                className="portal-input"
                value={formData.mobile}
                onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                required
                style={{ width: '100%', padding: '0.65rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              />
            </div>

            <div className="form-group" style={{ marginBottom: '1.25rem' }}>
              <label htmlFor="profile-address" style={{ display: 'block', fontWeight: 600, marginBottom: '0.4rem', fontSize: '0.9rem' }}>Default Delivery Address</label>
              <textarea
                id="profile-address"
                className="portal-input"
                rows={3}
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                required
                style={{ width: '100%', padding: '0.65rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              />
            </div>

            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
              <label htmlFor="profile-city" style={{ display: 'block', fontWeight: 600, marginBottom: '0.4rem', fontSize: '0.9rem' }}>City / Local Area</label>
              <input
                id="profile-city"
                type="text"
                className="portal-input"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                required
                style={{ width: '100%', padding: '0.65rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
              />
            </div>

            <button type="submit" className="portal-btn portal-btn-primary">
              Save Changes
            </button>
          </form>
        </div>

        <div className="portal-sidebar-cards" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="portal-card">
            <h3 style={{ fontSize: '1.1rem', marginBottom: '0.75rem', fontWeight: 600 }}>Account Standing</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <span className="status-badge status-approved">Verified Customer</span>
            </div>
            <p style={{ fontSize: '0.85rem', color: '#64748b', lineHeight: 1.5 }}>
              Your account is active. You have full access to local product search, comparison, and neighborhood Cash on Delivery orders.
            </p>
          </div>

          <div className="portal-card">
            <h3 style={{ fontSize: '1.1rem', marginBottom: '0.75rem', fontWeight: 600 }}>Local Shopping Preferences</h3>
            <ul style={{ paddingLeft: '1.2rem', fontSize: '0.875rem', color: '#475569', lineHeight: 1.6 }}>
              <li>Default Search Radius: <strong>10 km</strong></li>
              <li>Preferred Mode: <strong>Cash on Delivery (COD) / Walk-in</strong></li>
              <li>Store Discovery: <strong>Verified Local Shops</strong></li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

