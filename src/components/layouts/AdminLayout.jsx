import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../useAuth'
import { AccessBanner } from '../common/AccessBanner'
import { LockIcon, MenuIcon } from '../common/Icons'

export function AdminLayout() {
  const { user, profile, logout } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  function handleLogout() {
    logout()
    navigate('/', { replace: true })
  }

  return (
    <div className="app-shell admin-shell">
      <AccessBanner />
      <header className="admin-header">
        <div className="admin-header-inner">
          <div className="header-left">
            <button
              type="button"
              className="admin-menu-toggle"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Toggle Admin Navigation"
            >
              <MenuIcon size={18} />
            </button>
            <Link to="/admin" className="brand-logo">
              <div className="brand-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                  <polyline points="9 22 9 12 15 12 15 22" />
                </svg>
              </div>
              <span className="brand-name" style={{ color: '#ffffff' }}>
                Shop<span className="brand-highlight">Near</span>
              </span>
              <span className="brand-badge" style={{ background: 'rgba(239, 68, 68, 0.2)', color: '#fca5a5', borderColor: 'rgba(239, 68, 68, 0.4)' }}>Admin</span>
            </Link>
          </div>

          <div className="admin-header-right">
            <span className="security-indicator" title="Private Admin Session">
              <LockIcon size={13} className="lock-icon" />
              <span className="security-label">Private Admin Session</span>
            </span>
            <span className="admin-user-tag">
              {profile?.full_name || user?.email || 'Administrator'}
            </span>
            <button
              type="button"
              className="btn btn-outline-danger btn-xs"
              onClick={handleLogout}
              title="Sign Out of Admin Portal"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <div className="admin-body-container">
        {sidebarOpen && (
          <div
            className="portal-sidebar-backdrop"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
        )}
        <aside className={`admin-sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
          <div className="admin-sidebar-title">
            <span>Administration</span>
          </div>

          <nav className="admin-nav-links">
            <NavLink
              to="/admin"
              end
              className={({ isActive }) => (isActive ? 'admin-nav-item active' : 'admin-nav-item')}
              onClick={() => setSidebarOpen(false)}
            >
              <span className="nav-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="7" height="9" />
                  <rect x="14" y="3" width="7" height="5" />
                  <rect x="14" y="12" width="7" height="9" />
                  <rect x="3" y="16" width="7" height="5" />
                </svg>
              </span>
              Dashboard Overview
            </NavLink>

            <NavLink
              to="/admin/applications"
              className={({ isActive }) => (isActive ? 'admin-nav-item active' : 'admin-nav-item')}
              onClick={() => setSidebarOpen(false)}
            >
              <span className="nav-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="16" y1="13" x2="8" y2="13" />
                  <line x1="16" y1="17" x2="8" y2="17" />
                  <polyline points="10 9 9 9 8 9" />
                </svg>
              </span>
              Seller Applications
            </NavLink>

            <NavLink
              to="/admin/products"
              className={({ isActive }) => (isActive ? 'admin-nav-item active' : 'admin-nav-item')}
              onClick={() => setSidebarOpen(false)}
            >
              <span className="nav-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
                  <line x1="7" y1="7" x2="7.01" y2="7" />
                </svg>
              </span>
              Product Moderation
            </NavLink>

            <NavLink
              to="/admin/sellers"
              className={({ isActive }) => (isActive ? 'admin-nav-item active' : 'admin-nav-item')}
              onClick={() => setSidebarOpen(false)}
            >
              <span className="nav-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                  <polyline points="9 22 9 12 15 12 15 22" />
                </svg>
              </span>
              Seller Management
            </NavLink>

            <NavLink
              to="/admin/customers"
              className={({ isActive }) => (isActive ? 'admin-nav-item active' : 'admin-nav-item')}
              onClick={() => setSidebarOpen(false)}
            >
              <span className="nav-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
              </span>
              Customer Directory
            </NavLink>

            <NavLink
              to="/admin/promotions"
              className={({ isActive }) => (isActive ? 'admin-nav-item active' : 'admin-nav-item')}
              onClick={() => setSidebarOpen(false)}
            >
              <span className="nav-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
              </span>
              Premium Promotions
            </NavLink>

            <NavLink
              to="/admin/reports"
              className={({ isActive }) => (isActive ? 'admin-nav-item active' : 'admin-nav-item')}
              onClick={() => setSidebarOpen(false)}
            >
              <span className="nav-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                  <line x1="12" y1="9" x2="12" y2="13" />
                  <line x1="12" y1="17" x2="12.01" y2="17" />
                </svg>
              </span>
              Reports &amp; Flags
            </NavLink>

            <NavLink
              to="/admin/audit"
              className={({ isActive }) => (isActive ? 'admin-nav-item active' : 'admin-nav-item')}
              onClick={() => setSidebarOpen(false)}
            >
              <span className="nav-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
              </span>
              Audit Logs
            </NavLink>
          </nav>

          <div className="admin-sidebar-footer">
            <p>Admin Privilege Level 1</p>
            <p className="subtext">All actions are recorded to audit logs.</p>
            <button
              type="button"
              className="btn btn-outline-danger btn-sm"
              style={{ width: '100%', marginTop: '12px' }}
              onClick={handleLogout}
            >
              Sign Out
            </button>
          </div>
        </aside>

        <main className="admin-main-viewport">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

