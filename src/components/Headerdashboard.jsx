import { useContext } from 'react'
import { AuthContext } from '../context/AuthContext'
import NotificationBell from './NotificationBell'

function Header({ onNavigate }) {
  const { user, logout } = useContext(AuthContext)
  return (
    <header id="header" className="header fixed-top d-flex align-items-center">
      <div className="d-flex align-items-center justify-content-between">
        <a href="#dashboard" className="logo d-flex align-items-center">
          <div
            className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
            style={{
              width: '32px',
              height: '32px',
              background: 'var(--accent-gradient)',
              color: '#ffffff'
            }}
          >
            <i className="bi bi-laptop" style={{ fontSize: '15px' }}></i>
          </div>
          <span className="d-none d-lg-inline-flex align-items-center gap-2">
            NEXUS
            <span
              className="badge rounded-pill"
              style={{
                fontSize: '0.68rem',
                fontWeight: 700,
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent-primary)',
                padding: '4px 8px'
              }}
            >
              Admin
            </span>
          </span>
        </a>
        <i className="bi bi-list toggle-sidebar-btn" title="Đóng / mở menu"></i>
      </div>

      <div className="search-bar d-none d-md-block">
        <form
          className="search-form d-flex align-items-center"
          onSubmit={(e) => { e.preventDefault() }}
        >
          <input type="text" name="query" placeholder="Tìm nhanh trong quản trị..." title="Nhập từ khóa tìm kiếm" />
          <button type="submit" title="Tìm kiếm"><i className="bi bi-search"></i></button>
        </form>
      </div>

      <nav className="header-nav ms-auto">
        <ul className="d-flex align-items-center gap-2">
          <li className="nav-item">
            <NotificationBell onNavigate={onNavigate} />
          </li>

          <li className="nav-item dropdown pe-2">
            <a className="nav-link nav-profile d-flex align-items-center pe-0 gap-2" href="#" data-bs-toggle="dropdown">
              <img
                src={user?.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150'}
                alt="Profile"
                className="rounded-circle"
              />
              <span className="d-none d-md-block dropdown-toggle fw-semibold" style={{ fontSize: '0.86rem', color: 'var(--text-primary)' }}>
                {user?.name || 'Admin'}
              </span>
            </a>

            <ul className="dropdown-menu dropdown-menu-end dropdown-menu-arrow profile shadow-sm border" style={{ borderColor: 'var(--border-color)', borderRadius: '12px' }}>
              <li className="dropdown-header">
                <h6 className="mb-0 fw-bold">{user?.name || 'Admin'}</h6>
                <span className="text-muted" style={{ fontSize: '0.75rem' }}>{user?.role || 'STAFF'}</span>
              </li>
              <li>
                <hr className="dropdown-divider" />
              </li>

              <li>
                <a className="dropdown-item d-flex align-items-center gap-2" href="#dashboard/profile">
                  <i className="bi bi-person"></i>
                  <span>Thông tin cá nhân</span>
                </a>
              </li>
              <li>
                <a className="dropdown-item d-flex align-items-center gap-2" href="#dashboard/settings">
                  <i className="bi bi-gear"></i>
                  <span>Cài đặt hệ thống</span>
                </a>
              </li>
              <li>
                <hr className="dropdown-divider" />
              </li>
              <li>
                <a className="dropdown-item d-flex align-items-center gap-2 text-danger" href="#" onClick={(e) => { e.preventDefault(); logout(); }}>
                  <i className="bi bi-box-arrow-right"></i>
                  <span>Đăng xuất</span>
                </a>
              </li>
            </ul>
          </li>
        </ul>
      </nav>
    </header>
  )
}

export default Header
