import { useAuth } from '../../useAuth'

export function SellerSettingsPage() {
  const { user, profile } = useAuth()

  return (
    <div className="portal-content-container">
      <div className="portal-page-header">
        <div>
          <h1>Account Settings</h1>
          <p className="portal-header-subtitle">
            Manage your registered credentials, business verification status, and security preferences.
          </p>
        </div>
      </div>

      <div className="stat-card" style={{ maxWidth: '640px', padding: '28px' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--ink)', marginBottom: '16px' }}>
          Seller Credentials
        </h3>

        <div style={{ display: 'grid', gap: '14px', fontSize: '0.92rem', color: 'var(--text-secondary)' }}>
          <p><strong>Registered Email:</strong> {user?.email}</p>
          <p><strong>Authorized Owner:</strong> {profile?.full_name}</p>
          <p><strong>Account Role:</strong> Verified Merchant ({profile?.verification_status})</p>
          <p><strong>Trust Tier:</strong> {profile?.trust_level || 'Basic Local Merchant'}</p>
          <p><strong>Verification Badge:</strong> Issued by Administrative Review Desk</p>
        </div>

        <div style={{ marginTop: '24px', borderTop: '1px solid var(--border)', paddingTop: '16px' }}>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            To change registered ownership or transfer store rights, contact the ShopNear administration desk with legal ownership transfer proof.
          </p>
        </div>
      </div>
    </div>
  )
}

