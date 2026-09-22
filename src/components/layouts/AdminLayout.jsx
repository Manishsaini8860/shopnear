import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../useAuth'
import { AccessBanner } from '../common/AccessBanner'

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
              ☰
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
              <span className="lock-icon">🔒</span>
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
              <span className="nav-icon">📊</span>
              Dashboard Overview
            </NavLink>

            <NavLink
              to="/admin/applications"
              className={({ isActive }) => (isActive ? 'admin-nav-item active' : 'admin-nav-item')}
              onClick={() => setSidebarOpen(false)}
            >
              <span className="nav-icon">📝</span>
              Seller Applications
            </NavLink>

            <NavLink
              to="/admin/products"
              className={({ isActive }) => (isActive ? 'admin-nav-item active' : 'admin-nav-item')}
              onClick={() => setSidebarOpen(false)}
            >
              <span className="nav-icon">🏷️</span>
              Product Moderation
            </NavLink>

            <NavLink
              to="/admin/sellers"
              className={({ isActive }) => (isActive ? 'admin-nav-item active' : 'admin-nav-item')}
              onClick={() => setSidebarOpen(false)}
            >
              <span className="nav-icon">🏪</span>
              Seller Management
            </NavLink>

            <NavLink
              to="/admin/customers"
              className={({ isActive }) => (isActive ? 'admin-nav-item active' : 'admin-nav-item')}
              onClick={() => setSidebarOpen(false)}
            >
              <span className="nav-icon">👥</span>
              Customer Directory
            </NavLink>

            <NavLink
              to="/admin/promotions"
              className={({ isActive }) => (isActive ? 'admin-nav-item active' : 'admin-nav-item')}
              onClick={() => setSidebarOpen(false)}
            >
              <span className="nav-icon">💎</span>
              Premium Promotions
            </NavLink>

            <NavLink
              to="/admin/reports"
              className={({ isActive }) => (isActive ? 'admin-nav-item active' : 'admin-nav-item')}
              onClick={() => setSidebarOpen(false)}
            >
              <span className="nav-icon">🚨</span>
              Reports &amp; Flags
            </NavLink>

            <NavLink
              to="/admin/audit"
              className={({ isActive }) => (isActive ? 'admin-nav-item active' : 'admin-nav-item')}
              onClick={() => setSidebarOpen(false)}
            >
              <span className="nav-icon">📜</span>
              Audit Logs
            </NavLink>
          </nav>

          <div className="admin-sidebar-footer">
            <p>Admin Privilege Level 1</p>
            <p className="subtext">All actions are recorded to audit logs.</p>
          </div>
        </aside>

        <main className="admin-main-viewport">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

