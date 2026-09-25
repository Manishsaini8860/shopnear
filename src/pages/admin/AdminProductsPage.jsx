import { useState, useEffect } from 'react'
import { dataService } from '../../services/dataService'
import { WalkinIcon, PackageIcon, StoreIcon, TrashIcon, CloseIcon, SearchIcon } from '../../components/common/Icons'

export function AdminProductsPage() {
  const [products, setProducts] = useState([])
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [feedback, setFeedback] = useState('')
  const [rejectModal, setRejectModal] = useState(null)
  const [rejectReason, setRejectReason] = useState('')

  function loadProducts() {
    setProducts(dataService.getAllProductsAdmin())
  }

  useEffect(() => {
    loadProducts()
    return dataService.subscribe(() => loadProducts())
  }, [])

  const filtered = products.filter((p) => {
    const matchesFilter =
      filter === 'all' ? true : (p.moderation_status || 'approved') === filter
    const matchesSearch =
      !search ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.seller_name?.toLowerCase().includes(search.toLowerCase()) ||
      p.category?.toLowerCase().includes(search.toLowerCase())
    return matchesFilter && matchesSearch
  })

  function handleApprove(product) {
    dataService.moderateProduct(product.id, 'approved', 'Meets product guidelines')
    loadProducts()
    setFeedback(`Product "${product.name}" approved for public listing.`)
    setTimeout(() => setFeedback(''), 3500)
  }

  function handleRejectSubmit(e) {
    e.preventDefault()
    if (!rejectReason.trim() || !rejectModal) return
    dataService.moderateProduct(rejectModal.id, 'rejected', rejectReason.trim())
    loadProducts()
    setRejectModal(null)
    setRejectReason('')
    setFeedback(`Product "${rejectModal.name}" was flagged/rejected.`)
    setTimeout(() => setFeedback(''), 3500)
  }

  function handleDelete(product) {
    if (window.confirm(`Permanently remove "${product.name}" from catalog?`)) {
      dataService.deleteProduct(product.id)
      loadProducts()
      setFeedback(`Product "${product.name}" was deleted.`)
      setTimeout(() => setFeedback(''), 3500)
    }
  }

  return (
    <div className="portal-content-container">
      <div className="portal-page-header">
        <div>
          <h1>Product Moderation & Safety Catalog</h1>
          <p className="portal-header-subtitle">
            Moderate listings across all neighborhood shops. Ensure pricing transparency and remove prohibited goods.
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
            placeholder="Search by product name, category, or seller..."
            aria-label="Search by product name, category, or seller"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: '100%', padding: '0.6rem 0.8rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
          />
        </div>

        <div className="portal-filter-tabs" style={{ margin: 0 }}>
          {['all', 'approved', 'rejected'].map((st) => (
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
          <div className="empty-state-icon" style={{ display: 'flex', justifyContent: 'center' }}>
            <SearchIcon size={32} />
          </div>
          <h3>No products match your criteria</h3>
          <p>Try adjusting your search query or status filter.</p>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="portal-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Seller</th>
                <th>Stock</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((prod) => {
                const status = prod.moderation_status || 'approved'
                return (
                  <tr key={prod.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <img
                          src={prod.image_url && prod.image_url.trim() ? prod.image_url : 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80'}
                          alt={prod.name}
                          onError={(e) => {
                            e.currentTarget.onerror = null
                            e.currentTarget.src = 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80'
                          }}
                          style={{ width: '42px', height: '42px', objectFit: 'cover', borderRadius: '6px' }}
                        />
                        <div>
                          <strong>{prod.name}</strong>
                          <div style={{ fontSize: '0.8rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '3px' }}>
                            {prod.walk_in_available ? (
                              <>
                                <WalkinIcon size={12} /> Walk-in allowed
                              </>
                            ) : (
                              <>
                                <PackageIcon size={12} /> Delivery only
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>{prod.category}</td>
                    <td><strong>₹{prod.price}</strong></td>
                    <td>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <StoreIcon size={13} /> {prod.seller_name}
                      </span>
                    </td>
                    <td>
                      <span className={`status-badge ${prod.is_in_stock ? 'status-approved' : 'status-rejected'}`}>
                        {prod.is_in_stock ? 'In Stock' : 'Out of Stock'}
                      </span>
                    </td>
                    <td>
                      <span className={`status-badge status-${status}`}>
                        {status.toUpperCase()}
                      </span>
                      {status === 'rejected' && prod.moderation_reason && (
                        <div style={{ fontSize: '0.75rem', color: '#dc2626', marginTop: '0.2rem' }}>
                          {prod.moderation_reason}
                        </div>
                      )}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                        {status !== 'approved' && (
                          <button
                            type="button"
                            className="portal-btn portal-btn-sm portal-btn-primary"
                            onClick={() => handleApprove(prod)}
                          >
                            Approve
                          </button>
                        )}
                        {status !== 'rejected' && (
                          <button
                            type="button"
                            className="portal-btn portal-btn-sm portal-btn-danger"
                            onClick={() => {
                              setRejectModal(prod)
                              setRejectReason('')
                            }}
                          >
                            Reject
                          </button>
                        )}
                        <button
                          type="button"
                          className="portal-btn portal-btn-sm portal-btn-secondary"
                          onClick={() => handleDelete(prod)}
                          title="Delete product"
                          aria-label="Delete product"
                          style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: '6px' }}
                        >
                          <TrashIcon size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Reject Reason Modal */}
      {rejectModal && (
        <div className="modal-overlay" onClick={() => setRejectModal(null)}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
            <div className="modal-header">
              <h2>Moderate Product: {rejectModal.name}</h2>
              <button type="button" className="close-btn" onClick={() => setRejectModal(null)} aria-label="Close modal">
                <CloseIcon size={14} />
              </button>
            </div>
            <form onSubmit={handleRejectSubmit} className="modal-body">
              <p style={{ color: '#475569', fontSize: '0.9rem', marginBottom: '1rem' }}>
                Please specify why this product is being rejected or hidden from the public marketplace.
              </p>
              <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: '0.4rem', fontSize: '0.9rem' }}>
                  Moderation Reason *
                </label>
                <textarea
                  rows={3}
                  className="portal-input"
                  style={{ width: '100%', padding: '0.65rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                  placeholder="e.g., Unverified pricing; safety hazard concern; misleading description."
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  required
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <button
                  type="button"
                  className="portal-btn portal-btn-secondary"
                  onClick={() => setRejectModal(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="portal-btn portal-btn-danger">
                  Hide / Reject Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

