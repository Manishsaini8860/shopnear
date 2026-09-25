import { useState, useEffect } from 'react'
import { dataService } from '../../services/dataService'
import { useAuth } from '../../useAuth'
import { PhoneIcon, ExternalLinkIcon, CloseIcon } from '../../components/common/Icons'

export function AdminApplicationsPage() {
  const { user } = useAuth()
  const [filter, setFilter] = useState('pending')
  const [sellers, setSellers] = useState([])
  const [selectedSeller, setSelectedSeller] = useState(null)
  const [rejectReason, setRejectReason] = useState('')
  const [actionModal, setActionModal] = useState(null) // 'approve' | 'reject' | 'details'
  const [feedback, setFeedback] = useState('')

  function loadSellers() {
    setSellers(dataService.getAllSellers())
  }

  useEffect(() => {
    loadSellers()
  }, [])

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape' && actionModal) {
        setActionModal(null)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [actionModal])

  const filteredSellers = sellers.filter((s) => {
    if (filter === 'all') return true
    return s.seller_profile?.verification_status === filter
  })

  function handleApprove(seller) {
    const adminName = user?.full_name || 'System Admin'
    dataService.approveSeller(seller.id, adminName)
    loadSellers()
    setActionModal(null)
    setFeedback(`✓ Approved "${seller.seller_profile.shop_name}". Their shop is now live to local customers!`)
    setTimeout(() => setFeedback(''), 4000)
  }

  function handleRejectSubmit(e) {
    e.preventDefault()
    if (!rejectReason.trim()) return
    const adminName = user?.full_name || 'System Admin'
    dataService.rejectSeller(selectedSeller.id, rejectReason.trim(), adminName)
    loadSellers()
    setActionModal(null)
    setRejectReason('')
    setFeedback(`Seller "${selectedSeller.seller_profile.shop_name}" has been rejected. Feedback recorded.`)
    setTimeout(() => setFeedback(''), 4000)
  }

  function handleSuspendConfirm() {
    if (!selectedSeller) return
    const shopName = selectedSeller.seller_profile?.shop_name || 'Seller'
    dataService.suspendSeller(selectedSeller.id, 'Under review by platform safety team')
    loadSellers()
    setActionModal(null)
    setFeedback(`Seller "${shopName}" has been temporarily suspended.`)
    setTimeout(() => setFeedback(''), 4000)
  }

  return (
    <div className="portal-content-container">
      <div className="portal-page-header">
        <div>
          <h1>Seller Applications & Verification Queue</h1>
          <p className="portal-header-subtitle">
            Inspect physical storefront credentials, examine trade documentation, and approve or reject merchant applications.
          </p>
        </div>
      </div>

      {feedback && <div className="toast-notification">{feedback}</div>}

      {/* Filter Tabs */}
      <div className="portal-filter-tabs">
        {['pending', 'approved', 'rejected', 'all'].map((status) => (
          <button
            key={status}
            type="button"
            className={`portal-filter-tab ${filter === status ? 'active' : ''}`}
            onClick={() => setFilter(status)}
          >
            {status.toUpperCase()} (
            {sellers.filter((s) => (status === 'all' ? true : s.seller_profile?.verification_status === status)).length}
            )
          </button>
        ))}
      </div>

      {filteredSellers.length === 0 ? (
        <div className="empty-state-box">
          <div className="empty-state-icon">📋</div>
          <h3>No applications in "{filter}" status</h3>
          <p>All merchant applications in this category have been processed.</p>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="portal-table">
            <thead>
              <tr>
                <th>Shop &amp; Merchant</th>
                <th>Category</th>
                <th style={{ minWidth: '160px' }}>Address</th>
                <th>Contact</th>
                <th>Status</th>
                <th>Submitted</th>
                <th style={{ minWidth: '200px' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredSellers.map((s) => {
                const profile = s.seller_profile || {}
                const status = profile.verification_status || 'pending'
                return (
                  <tr key={s.id}>
                    <td>
                      <div>
                        <strong>{profile.shop_name || 'Unnamed Store'}</strong>
                        <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                          Owner: {s.full_name} ({s.email})
                        </div>
                      </div>
                    </td>
                    <td>{profile.business_category || 'General'}</td>
                    <td>
                      <div>
                        {profile.shop_address}
                        <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{profile.city}</div>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <PhoneIcon size={12} /> {profile.contact_phone || s.mobile}
                      </div>
                      {profile.whatsapp && (
                        <div style={{ fontSize: '0.8rem', color: '#059669', display: 'flex', alignItems: 'center', gap: '3px', marginTop: '2px' }}>
                          <ExternalLinkIcon size={11} /> WhatsApp
                        </div>
                      )}
                    </td>
                    <td>
                      <span className={`status-badge status-${status}`}>
                        {status.toUpperCase()}
                      </span>
                      {status === 'rejected' && profile.rejection_reason && (
                        <div style={{ fontSize: '0.75rem', color: '#dc2626', marginTop: '0.25rem', maxWidth: '200px' }}>
                          Reason: {profile.rejection_reason}
                        </div>
                      )}
                    </td>
                    <td>
                      {new Date(profile.applied_at || s.created_at).toLocaleDateString()}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px', alignItems: 'center', whiteSpace: 'nowrap' }}>
                        <button
                          type="button"
                          className="portal-btn portal-btn-sm portal-btn-secondary"
                          onClick={() => {
                            setSelectedSeller(s)
                            setActionModal('details')
                          }}
                        >
                          View KYC
                        </button>

                        {status === 'pending' && (
                          <>
                            <button
                              type="button"
                              className="portal-btn portal-btn-sm portal-btn-primary"
                              onClick={() => {
                                setSelectedSeller(s)
                                setActionModal('approve')
                              }}
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              className="portal-btn portal-btn-sm portal-btn-danger"
                              onClick={() => {
                                setSelectedSeller(s)
                                setActionModal('reject')
                              }}
                            >
                              Reject
                            </button>
                          </>
                        )}

                        {status === 'approved' && (
                          <button
                            type="button"
                            className="portal-btn portal-btn-sm portal-btn-danger"
                            onClick={() => {
                              setSelectedSeller(s)
                              setActionModal('suspend')
                            }}
                          >
                            Suspend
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

      {/* KYC / Application Details Modal */}
      {actionModal === 'details' && selectedSeller && (
        <div className="modal-overlay" onClick={() => setActionModal(null)}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '650px' }}>
            <div className="modal-header">
              <h2>Merchant Verification KYC: {selectedSeller.seller_profile?.shop_name}</h2>
              <button type="button" className="close-btn" onClick={() => setActionModal(null)} aria-label="Close modal"><CloseIcon size={16} /></button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="kyc-details-grid">
                <div><strong>Merchant:</strong> {selectedSeller.full_name}</div>
                <div style={{ wordBreak: 'break-word' }}><strong>Email:</strong> {selectedSeller.email}</div>
                <div><strong>Phone:</strong> {selectedSeller.mobile}</div>
                <div><strong>Category:</strong> {selectedSeller.seller_profile?.business_category}</div>
                <div className="kyc-address-col" style={{ gridColumn: 'span 2', wordBreak: 'break-word' }}>
                  <strong>Address:</strong> {selectedSeller.seller_profile?.shop_address}, {selectedSeller.seller_profile?.city}
                </div>
              </div>

              <div>
                <strong>Shop Description:</strong>
                <p style={{ margin: '0.25rem 0', color: '#475569' }}>
                  {selectedSeller.seller_profile?.shop_description || 'No description provided.'}
                </p>
              </div>

              <div>
                <strong>Submitted Verification Documents:</strong>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.5rem' }}>
                  {(selectedSeller.seller_profile?.documents || [
                    { name: 'Shop Registration Certificate.pdf', type: 'business_license', status: 'verified' },
                    { name: 'Storefront Entrance Photo.jpg', type: 'storefront_photo', status: 'verified' },
                  ]).map((doc, i) => (
                    <div
                      key={i}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '0.5rem 0.75rem',
                        background: '#f1f5f9',
                        borderRadius: '6px',
                        fontSize: '0.875rem',
                      }}
                    >
                      <span>📄 {doc.name}</span>
                      <span className="badge badge-neutral" style={{ fontSize: '0.75rem' }}>{doc.type}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="kyc-actions-row">
                {selectedSeller.seller_profile?.verification_status === 'pending' && (
                  <>
                    <button
                      type="button"
                      className="portal-btn portal-btn-primary"
                      onClick={() => handleApprove(selectedSeller)}
                    >
                      Approve & Grant Storefront
                    </button>
                    <button
                      type="button"
                      className="portal-btn portal-btn-danger"
                      onClick={() => setActionModal('reject')}
                    >
                      Reject Application
                    </button>
                  </>
                )}
                <button
                  type="button"
                  className="portal-btn portal-btn-secondary"
                  onClick={() => setActionModal(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {actionModal === 'reject' && selectedSeller && (
        <div className="modal-overlay" onClick={() => setActionModal(null)}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
            <div className="modal-header">
              <h2>Reject Application: {selectedSeller.seller_profile?.shop_name}</h2>
              <button type="button" className="close-btn" onClick={() => setActionModal(null)} aria-label="Close modal"><CloseIcon size={16} /></button>
            </div>
            <form onSubmit={handleRejectSubmit} className="modal-body">
              <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '1rem' }}>
                Please specify a clear reason for rejecting this merchant application. The applicant will see this explanation and will be allowed to rectify documents.
              </p>

              <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: '0.4rem', fontSize: '0.9rem' }}>
                  Rejection Reason *
                </label>
                <textarea
                  rows={4}
                  className="portal-input"
                  style={{ width: '100%', padding: '0.65rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                  placeholder="e.g., Physical storefront photo unclear; trade license document expired on 2025-12-31."
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <button
                  type="button"
                  className="portal-btn portal-btn-secondary"
                  onClick={() => setActionModal(null)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="portal-btn portal-btn-danger"
                  disabled={!rejectReason.trim()}
                >
                  Confirm Rejection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Approve Confirmation Modal */}
      {actionModal === 'approve' && selectedSeller && (
        <div className="modal-overlay" onClick={() => setActionModal(null)}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '480px' }}>
            <div className="modal-header">
              <h2>Approve Merchant Storefront</h2>
              <button type="button" className="close-btn" onClick={() => setActionModal(null)} aria-label="Close modal"><CloseIcon size={16} /></button>
            </div>
            <div className="modal-body">
              <p style={{ fontSize: '0.95rem', color: '#334155', marginBottom: '1.25rem' }}>
                Are you sure you want to approve <strong>{selectedSeller.seller_profile?.shop_name}</strong>?
              </p>
              <ul style={{ fontSize: '0.875rem', color: '#64748b', paddingLeft: '1.2rem', marginBottom: '1.5rem' }}>
                <li>Merchant will be granted access to the Seller Dashboard.</li>
                <li>Their verified store and products will become visible to customers in their 10 km radius.</li>
                <li>A verified partner badge will be assigned to their profile.</li>
              </ul>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <button
                  type="button"
                  className="portal-btn portal-btn-secondary"
                  onClick={() => setActionModal(null)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="portal-btn portal-btn-primary"
                  onClick={() => handleApprove(selectedSeller)}
                >
                  Confirm Approval
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Suspend Confirmation Modal */}
      {actionModal === 'suspend' && selectedSeller && (
        <div className="modal-overlay" onClick={() => setActionModal(null)}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '480px' }}>
            <div className="modal-header">
              <h2>Suspend Merchant Account</h2>
              <button type="button" className="close-btn" onClick={() => setActionModal(null)} aria-label="Close modal"><CloseIcon size={16} /></button>
            </div>
            <div className="modal-body">
              <p style={{ fontSize: '0.95rem', color: '#334155', marginBottom: '1.25rem' }}>
                Are you sure you want to suspend <strong>{selectedSeller.seller_profile?.shop_name}</strong>?
              </p>
              <ul style={{ fontSize: '0.875rem', color: '#64748b', paddingLeft: '1.2rem', marginBottom: '1.5rem' }}>
                <li>Their storefront and active products will be immediately hidden from customer search.</li>
                <li>The merchant will see an account restriction notice upon login.</li>
                <li>You can reinstate this merchant at any time after review.</li>
              </ul>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <button
                  type="button"
                  className="portal-btn portal-btn-secondary"
                  onClick={() => setActionModal(null)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="portal-btn portal-btn-danger"
                  onClick={handleSuspendConfirm}
                >
                  Confirm Suspension
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

