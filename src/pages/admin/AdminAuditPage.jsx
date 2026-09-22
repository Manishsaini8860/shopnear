import { useState, useEffect } from 'react'
import { dataService } from '../../services/dataService'

export function AdminAuditPage() {
  const [logs, setLogs] = useState([])
  const [search, setSearch] = useState('')
  const [filterAction, setFilterAction] = useState('ALL')

  function loadLogs() {
    setLogs(dataService.getAuditLogs())
  }

  useEffect(() => {
    loadLogs()
  }, [])

  const actions = ['ALL', 'SELLER_APPROVED', 'SELLER_REJECTED', 'SELLER_SUSPENDED', 'PRODUCT_MODERATED', 'ORDER_STATUS_CHANGED']

  const filtered = logs.filter((log) => {
    const matchesAction = filterAction === 'ALL' || log.action === filterAction
    const matchesSearch =
      !search ||
      log.action.toLowerCase().includes(search.toLowerCase()) ||
      log.target?.toLowerCase().includes(search.toLowerCase()) ||
      log.details?.toLowerCase().includes(search.toLowerCase())
    return matchesAction && matchesSearch
  })

  return (
    <div className="portal-content-container">
      <div className="portal-page-header">
        <div>
          <h1>Administrative & Security Audit Trail</h1>
          <p className="portal-header-subtitle">
            Tamper-evident system logs recording merchant verifications, moderation decisions, order transitions, and administrative actions.
          </p>
        </div>
        <button
          type="button"
          className="portal-btn portal-btn-secondary"
          onClick={() => {
            const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(logs, null, 2))
            const downloadAnchor = document.createElement('a')
            downloadAnchor.setAttribute('href', dataStr)
            downloadAnchor.setAttribute('download', `shopnear_audit_trail_${new Date().toISOString().slice(0, 10)}.json`)
            document.body.appendChild(downloadAnchor)
            downloadAnchor.click()
            downloadAnchor.remove()
          }}
        >
          📥 Export JSON Audit
        </button>
      </div>

      <div className="catalog-filter-bar" style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center', marginBottom: '1.5rem' }}>
        <input
          type="text"
          className="portal-input"
          placeholder="Filter logs by keyword or target..."
          aria-label="Filter logs by keyword or target"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ flex: 1, minWidth: '220px', padding: '0.6rem 0.8rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
        />

        <div className="portal-filter-tabs" style={{ margin: 0 }}>
          {actions.map((act) => (
            <button
              key={act}
              type="button"
              className={`portal-filter-tab ${filterAction === act ? 'active' : ''}`}
              onClick={() => setFilterAction(act)}
            >
              {act.replace(/_/g, ' ')}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state-box">
          <div className="empty-state-icon">📜</div>
          <h3>No audit logs found</h3>
          <p>Try clearing your filter criteria.</p>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="portal-table">
            <thead>
              <tr>
                <th style={{ width: '180px' }}>Timestamp</th>
                <th style={{ width: '180px' }}>Event Action</th>
                <th style={{ width: '200px' }}>Target / Merchant</th>
                <th>Event Details &amp; Audit Notes</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((log) => (
                <tr key={log.id}>
                  <td style={{ whiteSpace: 'nowrap', fontSize: '0.85rem', color: '#64748b' }}>
                    {new Date(log.timestamp).toLocaleString()}
                  </td>
                  <td>
                    <span className={`badge ${log.action.includes('REJECT') || log.action.includes('SUSPEND') ? 'badge-danger' : log.action.includes('APPROVE') ? 'badge-success' : 'badge-neutral'}`}>
                      {log.action}
                    </span>
                  </td>
                  <td>
                    <strong>{log.target || log.actor || 'System'}</strong>
                  </td>
                  <td style={{ fontSize: '0.875rem', color: '#334155' }}>
                    {log.details || 'No additional details logged.'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

