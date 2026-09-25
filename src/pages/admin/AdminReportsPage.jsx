import { useState, useEffect } from 'react'
import { dataService } from '../../services/dataService'
import { CloseIcon, CheckIcon } from '../../components/common/Icons'

export function AdminReportsPage() {
  const [reports, setReports] = useState([])
  const [selectedReport, setSelectedReport] = useState(null)
  const [resolveNotes, setResolveNotes] = useState('')
  const [feedback, setFeedback] = useState('')

  function loadReports() {
    setReports(dataService.getReports() || [])
  }

  useEffect(() => {
    loadReports()
  }, [])

  function handleResolveSubmit(e) {
    e.preventDefault()
    if (!selectedReport) return
    dataService.resolveReport(selectedReport.id, resolveNotes.trim() || 'Issue investigated and resolved.')
    loadReports()
    setSelectedReport(null)
    setResolveNotes('')
    setFeedback('Report has been resolved and logged.')
    setTimeout(() => setFeedback(''), 3500)
  }

  return (
    <div className="portal-content-container">
      <div className="portal-page-header">
        <div>
          <h1>Community Trust, Safety & Incident Reports</h1>
          <p className="portal-header-subtitle">
            Investigate buyer complaints, reported listing violations, and defective product notifications.
          </p>
        </div>
      </div>

      {feedback && <div className="toast-notification">{feedback}</div>}

      {reports.length === 0 ? (
        <div className="empty-state-box">
          <div className="empty-state-icon">✅</div>
          <h3>No active incident reports</h3>
          <p>Community reports and user flags will appear here for administrative investigation.</p>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="portal-table">
            <thead>
              <tr>
                <th>Report ID</th>
                <th>Reported By</th>
                <th>Target</th>
                <th>Complaint / Reason</th>
                <th>Status</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {reports.map((rep) => (
                <tr key={rep.id}>
                  <td><code>{rep.id}</code></td>
                  <td>{rep.reported_by}</td>
                  <td>
                    <strong>{rep.target_name}</strong>
                    <div style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'capitalize' }}>
                      Type: {rep.target_type}
                    </div>
                  </td>
                  <td style={{ maxWidth: '300px' }}>{rep.reason}</td>
                  <td>
                    <span className={`status-badge ${rep.status === 'resolved' ? 'status-approved' : 'status-pending'}`}>
                      {rep.status.toUpperCase()}
                    </span>
                    {rep.resolution_notes && (
                      <div style={{ fontSize: '0.75rem', color: '#059669', marginTop: '0.25rem' }}>
                        Notes: {rep.resolution_notes}
                      </div>
                    )}
                  </td>
                  <td>{rep.date || 'Recent'}</td>
                  <td>
                    {rep.status !== 'resolved' ? (
                      <button
                        type="button"
                        className="portal-btn portal-btn-sm portal-btn-primary"
                        onClick={() => {
                          setSelectedReport(rep)
                          setResolveNotes('')
                        }}
                      >
                        Investigate & Resolve
                      </button>
                    ) : (
                      <span style={{ fontSize: '0.8rem', color: '#16a34a', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                        <CheckIcon size={13} strokeWidth={2.5} /> Closed
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Resolve Modal */}
      {selectedReport && (
        <div className="modal-overlay" onClick={() => setSelectedReport(null)}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
            <div className="modal-header">
              <h2>Resolve Incident: {selectedReport.id}</h2>
              <button type="button" className="close-btn" onClick={() => setSelectedReport(null)} aria-label="Close modal"><CloseIcon size={16} /></button>
            </div>
            <form onSubmit={handleResolveSubmit} className="modal-body">
              <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '6px', marginBottom: '1rem' }}>
                <p style={{ margin: '0 0 0.5rem 0' }}><strong>Target:</strong> {selectedReport.target_name}</p>
                <p style={{ margin: 0 }}><strong>Complaint:</strong> {selectedReport.reason}</p>
              </div>

              <div className="form-group" style={{ marginBottom: '1.25rem' }}>
                <label style={{ display: 'block', fontWeight: 600, marginBottom: '0.4rem', fontSize: '0.9rem' }}>
                  Investigation Findings & Resolution Notes
                </label>
                <textarea
                  rows={3}
                  className="portal-input"
                  placeholder="e.g., Contacted seller; verified batch certificate; item was verified genuine."
                  value={resolveNotes}
                  onChange={(e) => setResolveNotes(e.target.value)}
                  required
                  style={{ width: '100%', padding: '0.65rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
                <button
                  type="button"
                  className="portal-btn portal-btn-secondary"
                  onClick={() => setSelectedReport(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="portal-btn portal-btn-primary">
                  Mark as Resolved
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

