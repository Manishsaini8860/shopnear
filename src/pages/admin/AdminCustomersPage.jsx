import { useState, useEffect } from 'react'
import { dataService } from '../../services/dataService'

export function AdminCustomersPage() {
  const [customers, setCustomers] = useState([])
  const [search, setSearch] = useState('')

  function loadCustomers() {
    setCustomers(dataService.getAllCustomers())
  }

  useEffect(() => {
    loadCustomers()
  }, [])

  const orders = dataService.getState().orders || []

  const filtered = customers.filter((c) => {
    return (
      !search ||
      c.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      c.email?.toLowerCase().includes(search.toLowerCase()) ||
      c.mobile?.includes(search)
    )
  })

  return (
    <div className="portal-content-container">
      <div className="portal-page-header">
        <div>
          <h1>Customer Accounts Directory</h1>
          <p className="portal-header-subtitle">
            View registered local shoppers, account status, and order activity.
          </p>
        </div>
      </div>

      <div className="catalog-filter-bar" style={{ marginBottom: '1.5rem' }}>
        <input
          type="text"
          className="portal-input"
          placeholder="Search shoppers by name, email, or mobile..."
          aria-label="Search shoppers by name, email, or mobile"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ width: '100%', maxWidth: '400px', padding: '0.6rem 0.8rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
        />
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state-box">
          <div className="empty-state-icon">👥</div>
          <h3>No customers found</h3>
          <p>No customer accounts match your search.</p>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="portal-table">
            <thead>
              <tr>
                <th>Customer Name</th>
                <th>Email</th>
                <th>Mobile Number</th>
                <th>Orders Placed</th>
                <th>Status</th>
                <th>Registered Date</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((cust) => {
                const customerOrders = orders.filter((o) => o.customer_id === cust.id)
                return (
                  <tr key={cust.id}>
                    <td><strong>{cust.full_name}</strong></td>
                    <td>{cust.email}</td>
                    <td>📞 {cust.mobile || 'N/A'}</td>
                    <td>
                      <span className="badge badge-neutral">
                        {customerOrders.length} orders
                      </span>
                    </td>
                    <td>
                      <span className="status-badge status-approved">Active</span>
                    </td>
                    <td>
                      {new Date(cust.created_at || '2026-09-01').toLocaleDateString()}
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

