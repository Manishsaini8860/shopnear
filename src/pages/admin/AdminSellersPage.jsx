import { useState, useEffect } from 'react'
import { dataService } from '../../services/dataService'

export function AdminSellersPage() {
  const [sellers, setSellers] = useState([])
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [feedback, setFeedback] = useState('')

  function loadSellers() {
    setSellers(dataService.getAllSellers())
  }

  useEffect(() => {
    loadSellers()
  }, [])

  const filtered = sellers.filter((s) => {
    const status = s.seller_profile?.verification_status || 'pending'
    const matchesFilter = filter === 'all' ? true : status === filter
    const matchesSearch =
      !search ||
      s.seller_profile?.shop_name?.toLowerCase().includes(search.toLowerCase()) ||
      s.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      s.seller_profile?.city?.toLowerCase().includes(search.toLowerCase())
    return matchesFilter && matchesSearch
  })

  function handleAction(sellerId, action, shopName) {
    if (action === 'suspend') {
      dataService.suspendSeller(sellerId, 'Administrative temporary suspension')
      setFeedback(`Seller "${shopName}" suspended. Storefront removed from local search.`)
    } else if (action === 'block') {
      dataService.blockSeller(sellerId, 'Policy violation - blocked by admin')
      setFeedback(`Seller "${shopName}" blocked indefinitely.`)
    } else if (action === 'approve') {
      dataService.approveSeller(sellerId, 'Admin Reinstate')
      setFeedback(`Seller "${shopName}" reinstated and approved.`)
    }
    loadSellers()
    setTimeout(() => setFeedback(''), 4000)
  }

  return (
    <div className="portal-content-container">
      <div className="portal-page-header">
        <div>
          <h1>Registered Merchant Directory & Access Governance</h1>
          <p className="portal-header-subtitle">
            Manage merchant accounts, trust tiers, storefront visibility, and administrative suspensions.
          </p>
        </div>
      </div>

      {feedback && <div className="toast-notification">{feedback}</div>}

      {/* Filter and Search Bar */}
      <div className="catalog-filter-bar" style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div style={{ flex: 1, minWidth: '240px' }}>
          <input
            type="text"
            className="portal-input"
            placeholder="Search merchants by shop name, owner, or city..."
            aria-label="Search merchants by shop name, owner, or city"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: '100%', padding: '0.6rem 0.8rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
          />
        </div>

        <div className="portal-filter-tabs" style={{ margin: 0 }}>
          {['all', 'approved', 'pending', 'rejected', 'suspended'].map((st) => (
            <button
              key={st}
              type="button"
              className={`portal-filter-tab ${filter === st ? 'active' : ''}`}
              onClick={() => setFilter(st)}
            >
              {st.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state-box">
          <div className="empty-state-icon">🏪</div>
          <h3>No merchants found</h3>
          <p>Try clearing your search query or choosing another filter.</p>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="portal-table">
            <thead>
              <tr>
                <th>Store & Merchant</th>
                <th>Category</th>
                <th>Location</th>
                <th>Trust Level</th>
                <th>Status</th>
                <th>Visibility</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => {
                const profile = s.seller_profile || {}
                const status = profile.verification_status || 'pending'
                const isLive = status === 'approved'

                return (
                  <tr key={s.id}>
                    <td>
                      <div>
                        <strong>{profile.shop_name}</strong>
                        <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                          Owner: {s.full_name} | {s.email}
                        </div>
                      </div>
                    </td>
                    <td>{profile.business_category}</td>
                    <td>
                      {profile.city}
                      <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{profile.shop_address}</div>
                    </td>
                    <td>
                      <span className="badge badge-neutral" style={{ textTransform: 'capitalize' }}>
                        {profile.trust_level || 'standard'}
                      </span>
                      {profile.is_premium && (
                        <div style={{ fontSize: '0.75rem', color: '#d97706', marginTop: '0.2rem' }}>
                          ⭐ {profile.premium_badge || 'Premium'}
                        </div>
                      )}
                    </td>
                    <td>
                      <span className={`status-badge status-${status}`}>
                        {status.toUpperCase()}
                      </span>
                    </td>
                    <td>
                      <span style={{ fontSize: '0.85rem', fontWeight: 600, color: isLive ? '#16a34a' : '#dc2626' }}>
                        {isLive ? '🟢 Public' : '🔴 Hidden'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                        {status !== 'approved' && (
                          <button
                            type="button"
                            className="portal-btn portal-btn-sm portal-btn-primary"
                            onClick={() => handleAction(s.id, 'approve', profile.shop_name)}
                          >
                            Approve
                          </button>
                        )}
                        {status === 'approved' && (
                          <button
                            type="button"
                            className="portal-btn portal-btn-sm portal-btn-secondary"
                            onClick={() => handleAction(s.id, 'suspend', profile.shop_name)}
                          >
                            Suspend
                          </button>
                        )}
                        {status !== 'blocked' && (
                          <button
                            type="button"
                            className="portal-btn portal-btn-sm portal-btn-danger"
                            onClick={() => handleAction(s.id, 'block', profile.shop_name)}
                          >
                            Block
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

