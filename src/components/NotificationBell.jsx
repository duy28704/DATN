import { useState, useEffect, useContext, useRef, useCallback } from 'react'
import { Bell, ShoppingBag, Package, Info, Tag, CheckCheck } from 'lucide-react'
import { AuthContext } from '../context/AuthContext'
import { apiService } from '../services/api'

const ADMIN_ROUTE_MAP = [
  ['/admin/orders', 'dashboard/orders'],
  ['/admin/products', 'dashboard/products'],
  ['/admin/trash', 'dashboard/trash'],
  ['/admin/inventory', 'dashboard/inventory'],
  ['/admin/users', 'dashboard/users'],
  ['/admin/categories', 'dashboard/categories']
]

export default function NotificationBell({ onNavigate }) {
  const { user } = useContext(AuthContext)
  const [unreadCount, setUnreadCount] = useState(0)
  const [notifications, setNotifications] = useState([])
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const dropdownRef = useRef(null)

  const fetchUnreadCount = useCallback(async () => {
    if (!user) return
    try {
      const count = await apiService.notifications.getUnreadCount()
      setUnreadCount(count)
    } catch (err) {
      console.error('Lỗi khi lấy số thông báo chưa đọc:', err)
    }
  }, [user])

  const fetchNotifications = useCallback(async () => {
    if (!user) return
    setLoading(true)
    try {
      const data = await apiService.notifications.getAll({ page: 0, size: 10 })
      setNotifications(data.content || [])
    } catch (err) {
      console.error('Lỗi khi lấy danh sách thông báo:', err)
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    if (!user) return
    let cancelled = false

    const loadCount = async () => {
      await Promise.resolve()
      if (!cancelled) {
        fetchUnreadCount()
      }
    }

    loadCount()
    const interval = setInterval(fetchUnreadCount, 15000)
    return () => {
      cancelled = true
      clearInterval(interval)
    }
  }, [user, fetchUnreadCount])

  useEffect(() => {
    if (!isOpen) return
    let cancelled = false

    const loadList = async () => {
      await Promise.resolve()
      if (!cancelled) {
        fetchNotifications()
      }
    }

    loadList()
    return () => {
      cancelled = true
    }
  }, [isOpen, fetchNotifications])

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const resolveTargetRoute = (url) => {
    if (!url) return null
    for (const [prefix, route] of ADMIN_ROUTE_MAP) {
      if (url.startsWith(prefix)) return route
    }
    if (url.startsWith('/admin')) return 'dashboard'
    if (url.startsWith('/profile')) return 'login'
    return null
  }

  const handleMarkAsRead = async (id, url) => {
    try {
      await apiService.notifications.markAsRead(id)
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n))
      fetchUnreadCount()
      const target = resolveTargetRoute(url)
      if (target) {
        setIsOpen(false)
        if (onNavigate) {
          onNavigate(target)
        } else {
          window.location.assign(`#${target}`)
        }
      }
    } catch (err) {
      console.error('Lỗi khi đánh dấu đã đọc:', err)
    }
  }

  const handleMarkAllAsRead = async () => {
    try {
      await apiService.notifications.markAllAsRead()
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })))
      setUnreadCount(0)
    } catch (err) {
      console.error('Lỗi khi đánh dấu tất cả đã đọc:', err)
    }
  }

  const getTypeIcon = (type) => {
    switch (type) {
      case 'ORDER':
        return <ShoppingBag size={16} style={{ color: '#e11d48' }} />
      case 'INVENTORY':
        return <Package size={16} style={{ color: '#f59e0b' }} />
      case 'PROMOTION':
        return <Tag size={16} style={{ color: '#0284c7' }} />
      default:
        return <Info size={16} style={{ color: '#4f46e5' }} />
    }
  }

  if (!user) return null

  return (
    <div className="position-relative" ref={dropdownRef}>
      <button
        type="button"
        className="nx-icon-btn position-relative"
        onClick={() => setIsOpen(!isOpen)}
        title="Thông báo"
        aria-label="Thông báo"
        style={{ color: 'var(--text-primary)' }}
      >
        <Bell size={20} />
        {unreadCount > 0 && (
          <span
            className="badge rounded-pill d-flex align-items-center justify-content-center"
            style={{
              position: 'absolute',
              top: '2px',
              right: '2px',
              backgroundColor: '#e11d48',
              color: '#ffffff',
              fontSize: '0.62rem',
              minWidth: '18px',
              height: '18px',
              padding: '0 4px'
            }}
          >
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          className="position-absolute end-0 mt-2 shadow-lg overflow-hidden"
          style={{
            width: 'min(360px, calc(100vw - 24px))',
            backgroundColor: '#ffffff',
            border: '1px solid var(--border-color)',
            borderRadius: '14px',
            zIndex: 1080
          }}
        >
          <div
            className="p-3 d-flex align-items-center justify-content-between"
            style={{ borderBottom: '1px solid var(--border-color)', backgroundColor: '#ffffff' }}
          >
            <h6 className="mb-0 fw-bold fs-7" style={{ color: 'var(--text-primary)' }}>THÔNG BÁO</h6>
            {notifications.some(n => !n.isRead) && (
              <button
                type="button"
                className="btn btn-link p-0 border-0 fs-8 d-flex align-items-center gap-1 text-decoration-none fw-semibold"
                style={{ color: 'var(--accent-primary)' }}
                onClick={handleMarkAllAsRead}
              >
                <CheckCheck size={14} /> Đánh dấu đã đọc
              </button>
            )}
          </div>

          <div className="overflow-auto" style={{ maxHeight: '380px' }}>
            {loading ? (
              <div className="text-center py-4 fs-8" style={{ color: 'var(--text-secondary)' }}>Đang tải thông báo...</div>
            ) : notifications.length === 0 ? (
              <div className="text-center py-4 fs-8" style={{ color: 'var(--text-secondary)' }}>Bạn không có thông báo nào.</div>
            ) : (
              notifications.map((item) => (
                <div
                  key={item.id}
                  className="p-3 cursor-pointer transition-smooth"
                  style={{
                    backgroundColor: !item.isRead ? '#eff6ff' : '#ffffff',
                    borderBottom: '1px solid var(--border-color)'
                  }}
                  onClick={() => handleMarkAsRead(item.id, item.referenceUrl)}
                >
                  <div className="d-flex align-items-start gap-3">
                    <div
                      className="p-2 rounded-3 flex-shrink-0"
                      style={{ backgroundColor: '#f1f5f9', border: '1px solid var(--border-color)' }}
                    >
                      {getTypeIcon(item.type)}
                    </div>
                    <div className="flex-grow-1 min-w-0">
                      <div className="d-flex align-items-center justify-content-between gap-2">
                        <h6
                          className={`fs-8 mb-1 text-truncate ${!item.isRead ? 'fw-bold' : 'fw-medium'}`}
                          style={{ color: !item.isRead ? 'var(--text-primary)' : 'var(--text-secondary)' }}
                        >
                          {item.title}
                        </h6>
                        {!item.isRead && (
                          <span
                            className="rounded-circle d-inline-block flex-shrink-0"
                            style={{ width: '7px', height: '7px', backgroundColor: '#e11d48' }}
                          />
                        )}
                      </div>
                      <p className="fs-8 mb-1 text-break" style={{ color: '#475569' }}>{item.content}</p>
                      <span style={{ fontSize: '0.68rem', color: '#94a3b8' }}>
                        {item.createdAt ? new Date(item.createdAt).toLocaleString('vi-VN') : ''}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}
