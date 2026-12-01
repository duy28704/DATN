import { useContext, useState, useEffect } from 'react'
import { CartContext } from '../context/CartContext'
import { AuthContext } from '../context/AuthContext'
import { ProductContext, formatDisplayPrice, transformDbProduct } from '../context/ProductContext'
import { useToast } from '../context/ToastContext'
import {
  ShoppingBag,
  User,
  Search,
  Menu,
  X,
  LogOut,
  Sparkles,
  Laptop,
  PhoneCall,
  Truck,
  ShieldCheck,
  LayoutGrid,
  ChevronDown
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { apiService } from '../services/api'

const Header = ({ currentPage, setCurrentPage, onCartOpen }) => {
  const { cartCount } = useContext(CartContext)
  const { user, logout } = useContext(AuthContext)
  const { categories, compareItems } = useContext(ProductContext)
  const { showToast } = useToast()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [catDropdownOpen, setCatDropdownOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [hoveredId, setHoveredId] = useState(null)

  // Autocomplete fetch suggestions
  useEffect(() => {
    if (!searchQuery.trim() || searchQuery.trim().length < 2) {
      setSuggestions([])
      setShowSuggestions(false)
      return
    }

    const delayDebounce = setTimeout(async () => {
      try {
        const data = await apiService.search.query({
          queryText: searchQuery.trim(),
          autocomplete: true,
          fuzzy: true
        })
        setSuggestions(data.slice(0, 6).map(transformDbProduct))
        setShowSuggestions(true)
      } catch (err) {
        console.error('Lỗi khi lấy gợi ý tìm kiếm:', err)
      }
    }, 280)

    return () => clearTimeout(delayDebounce)
  }, [searchQuery])

  // Close dropdowns when click outside
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (!e.target.closest('.search-container')) {
        setShowSuggestions(false)
      }
      if (!e.target.closest('.cat-dropdown-container')) {
        setCatDropdownOpen(false)
      }
    }
    document.addEventListener('click', handleOutsideClick)
    return () => document.removeEventListener('click', handleOutsideClick)
  }, [])

  const handleNav = (page) => {
    setCurrentPage(page)
    setMobileMenuOpen(false)
    setCatDropdownOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      setCurrentPage(`shop?search=${encodeURIComponent(searchQuery.trim())}`)
      setShowSuggestions(false)
      setSearchQuery('')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const isCompareActive = currentPage.startsWith('compare')
  const dynamicCategories = (categories || []).filter(c => c.id !== 'all')

  return (
    <>
      {/* Tầng 0: Top Utility Bar */}
      <div className="pv-topbar py-1 px-3 px-md-5 d-none d-md-block">
        <div className="container-xl d-flex align-items-center justify-content-between">
          <div className="d-flex align-items-center gap-4">
            <span className="d-inline-flex align-items-center gap-1 text-white">
              <PhoneCall size={13} /> Hotline: <strong>1800 6867</strong> (Miễn phí)
            </span>
            <span className="d-inline-flex align-items-center gap-1 text-white">
              <Truck size={13} /> Miễn phí giao hàng toàn quốc từ 15 triệu
            </span>
          </div>
          <div className="d-flex align-items-center gap-4">
            <span className="d-inline-flex align-items-center gap-1 text-white">
              <ShieldCheck size={13} /> Bảo hành chính hãng 1 đổi 1
            </span>
            <a
              href="#login"
              className="text-white fw-semibold text-decoration-none"
              onClick={(e) => { e.preventDefault(); handleNav('login'); }}
            >
              Tra cứu đơn hàng
            </a>
          </div>
        </div>
      </div>

      {/* Tầng 1: Main Sticky E-Commerce Header */}
      <header
        className="sticky-top w-100 bg-white"
        style={{
          zIndex: 1020,
          borderBottom: '1px solid var(--border-color)',
          boxShadow: '0 2px 10px rgba(15, 23, 42, 0.04)'
        }}
      >
        <div className="container-xl px-3 px-md-4 py-2">
          <div className="d-flex align-items-center justify-content-between gap-2 gap-md-3" style={{ minHeight: '56px' }}>
            {/* Brand Logo + Category Quick Button */}
            <div className="d-flex align-items-center gap-2 gap-md-3 flex-shrink-0">
              <a
                href="#home"
                className="d-flex align-items-center gap-2 text-decoration-none"
                onClick={(e) => { e.preventDefault(); handleNav('home'); }}
              >
                <div
                  className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                  style={{
                    width: '38px',
                    height: '38px',
                    background: 'var(--accent-gradient)',
                    color: '#ffffff',
                    boxShadow: '0 4px 12px rgba(29, 78, 216, 0.25)'
                  }}
                >
                  <Laptop size={20} />
                </div>
                <div className="d-flex flex-column lh-1 text-start">
                  <span className="fs-4 fw-extrabold display-font" style={{ color: 'var(--text-primary)', letterSpacing: '0.03em' }}>
                    NEXUS<span style={{ color: 'var(--color-price)' }}>.</span>
                  </span>
                  <span className="d-none d-sm-block text-muted" style={{ fontSize: '0.62rem', fontWeight: 600, letterSpacing: '0.08em' }}>
                    LAPTOP STORE
                  </span>
                </div>
              </a>

              {/* Category Dropdown Trigger */}
              <div className="position-relative d-none d-lg-block cat-dropdown-container">
                <button
                  type="button"
                  onClick={() => setCatDropdownOpen(!catDropdownOpen)}
                  className="btn btn-sm d-flex align-items-center gap-2 px-3 py-2 fw-semibold"
                  style={{
                    backgroundColor: '#eff6ff',
                    color: 'var(--accent-primary)',
                    border: '1px solid rgba(29, 78, 216, 0.2)',
                    borderRadius: '10px',
                    fontSize: '0.84rem'
                  }}
                >
                  <LayoutGrid size={16} />
                  <span>Danh mục</span>
                  <ChevronDown size={14} />
                </button>

                {catDropdownOpen && (
                  <div
                    className="position-absolute start-0 mt-2 bg-white rounded-4 shadow-lg p-2"
                    style={{ width: '250px', border: '1px solid var(--border-color)', zIndex: 1120 }}
                  >
                    <button
                      type="button"
                      className="pv-cat-item fw-semibold"
                      onClick={() => handleNav('shop')}
                    >
                      <span>Tất cả Laptop</span>
                      <span className="badge bg-light text-secondary border">All</span>
                    </button>
                    {dynamicCategories.map(cat => (
                      <button
                        key={cat.id}
                        type="button"
                        className="pv-cat-item"
                        onClick={() => handleNav(`shop?cat=${cat.id}`)}
                      >
                        <span className="text-truncate">{cat.name}</span>
                        {cat.count != null && <span className="badge bg-light text-secondary border">{cat.count}</span>}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Persistent Large Search Bar (Desktop & Tablet) */}
            <div className="flex-grow-1 position-relative search-container d-none d-md-block" style={{ maxWidth: '520px' }}>
              <form onSubmit={handleSearchSubmit} className="pv-search-box">
                <input
                  type="text"
                  className="pv-search-input"
                  placeholder="Bạn cần tìm laptop gì? (VD: ASUS ROG, Core Ultra, RTX 4060...)"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <button type="submit" className="pv-search-btn" aria-label="Tìm kiếm">
                  <Search size={18} />
                </button>
              </form>

              {/* Autocomplete Dropdown */}
              {showSuggestions && suggestions.length > 0 && (
                <div
                  className="position-absolute start-0 w-100 rounded-4 shadow-lg p-2 mt-2 bg-white"
                  style={{
                    top: '100%',
                    border: '1px solid var(--border-color)',
                    zIndex: 1130,
                    boxShadow: 'var(--shadow-lg)'
                  }}
                >
                  <div className="text-muted text-uppercase mb-1 px-2 pt-1 fw-bold" style={{ fontSize: '0.7rem', letterSpacing: '0.06em' }}>
                    Gợi ý sản phẩm phù hợp
                  </div>
                  {suggestions.map((p) => {
                    const firstImage = p.image || '/assets/nexus-keyboard.png'
                    const isOutOfStock = p.stockQuantity <= 0
                    const displayPriceStr = isOutOfStock ? 'Hết hàng' : formatDisplayPrice(p.price, p.displayPrice)
                    const isHovered = hoveredId === p.id

                    return (
                      <div
                        key={p.id}
                        className="d-flex align-items-center gap-3 p-2 rounded-3 cursor-pointer"
                        style={{
                          backgroundColor: isHovered ? '#eff6ff' : 'transparent',
                          borderLeft: isHovered ? '3px solid var(--accent-primary)' : '3px solid transparent',
                          transition: 'var(--transition-fast)'
                        }}
                        onMouseEnter={() => setHoveredId(p.id)}
                        onMouseLeave={() => setHoveredId(null)}
                        onClick={() => {
                          const slugOrId = p.slug || String(p.id)
                          setCurrentPage(`product/${slugOrId}`)
                          setShowSuggestions(false)
                          setSearchQuery('')
                        }}
                      >
                        <div className="p-1 bg-light rounded-3 flex-shrink-0 border d-flex align-items-center justify-content-center" style={{ width: '48px', height: '48px' }}>
                          <img src={firstImage} alt={p.name} className="img-fluid" style={{ maxHeight: '100%', objectFit: 'contain' }} />
                        </div>
                        <div className="flex-grow-1 min-w-0 text-start">
                          <h6 className="mb-0 fw-semibold text-truncate" style={{ fontSize: '0.86rem', color: 'var(--text-primary)' }}>{p.name}</h6>
                          <span className="text-secondary" style={{ fontSize: '0.73rem' }}>{p.brand} · {p.category}</span>
                        </div>
                        <div className="fw-bold flex-shrink-0 display-font" style={{ fontSize: '0.88rem', color: 'var(--color-price)' }}>
                          {displayPriceStr}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Right Actions with Clear Labels */}
            <div className="d-flex align-items-center gap-1 gap-sm-2 flex-shrink-0">
              {/* Compare AI */}
              <button
                type="button"
                className="pv-header-action d-none d-sm-inline-flex position-relative"
                onClick={() => handleNav('compare')}
                style={{
                  color: isCompareActive ? 'var(--accent-primary)' : 'var(--text-primary)',
                  backgroundColor: isCompareActive ? '#eff6ff' : 'transparent'
                }}
              >
                <Sparkles size={18} style={{ color: 'var(--accent-primary)' }} />
                <span className="d-none d-xl-inline">So sánh AI</span>
                {compareItems.length > 0 && (
                  <span
                    className="badge rounded-pill"
                    style={{ backgroundColor: 'var(--accent-primary)', color: '#ffffff', fontSize: '0.68rem' }}
                  >
                    {compareItems.length}
                  </span>
                )}
              </button>

              {/* Account */}
              <button
                type="button"
                className="pv-header-action"
                onClick={() => handleNav('login')}
                title={user ? `Tài khoản: ${user.name}` : 'Đăng nhập / Đăng ký'}
              >
                <div
                  className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                  style={{ width: '30px', height: '30px', backgroundColor: '#f1f5f9', color: 'var(--text-primary)' }}
                >
                  <User size={16} />
                </div>
                <div className="d-none d-lg-flex flex-column text-start lh-sm">
                  <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                    {user ? 'Xin chào' : 'Tài khoản'}
                  </span>
                  <span className="text-truncate" style={{ fontSize: '0.8rem', maxWidth: '105px' }}>
                    {user ? user.name : 'Đăng nhập'}
                  </span>
                </div>
              </button>

              {/* Cart */}
              <button
                type="button"
                className="pv-header-action position-relative"
                onClick={onCartOpen}
                aria-label="Mở giỏ hàng"
              >
                <div
                  className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 position-relative"
                  style={{ width: '32px', height: '32px', backgroundColor: '#eff6ff', color: 'var(--accent-primary)' }}
                >
                  <ShoppingBag size={17} />
                  <AnimatePresence>
                    {cartCount > 0 && (
                      <motion.span
                        key={cartCount}
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.5, opacity: 0 }}
                        transition={{ type: 'spring', stiffness: 500, damping: 15 }}
                        className="position-absolute top-0 start-100 translate-middle badge rounded-circle"
                        style={{
                          fontSize: '0.64rem',
                          minWidth: '18px',
                          height: '18px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          backgroundColor: 'var(--color-price)',
                          color: '#ffffff'
                        }}
                      >
                        {cartCount}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>
                <div className="d-none d-lg-flex flex-column text-start lh-sm">
                  <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontWeight: 500 }}>Giỏ hàng</span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-primary)' }}>{cartCount} sản phẩm</span>
                </div>
              </button>

              {/* Mobile Menu Toggle */}
              <button
                type="button"
                className="nx-icon-btn d-md-none"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label="Menu"
              >
                {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
              </button>
            </div>
          </div>

          {/* Mobile Search Bar */}
          <div className="d-md-none pt-2 pb-1 search-container position-relative">
            <form onSubmit={handleSearchSubmit} className="pv-search-box" style={{ height: '38px' }}>
              <input
                type="text"
                className="pv-search-input"
                placeholder="Tìm laptop, CPU, hãng..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button type="submit" className="pv-search-btn" aria-label="Tìm kiếm">
                <Search size={16} />
              </button>
            </form>
          </div>
        </div>

        {/* Tầng 2: Sub-Navigation Bar (Desktop) */}
        <div className="pv-subnav d-none d-md-block">
          <div className="container-xl px-3 px-md-4 py-1 d-flex align-items-center justify-content-between gap-2 overflow-auto">
            <div className="d-flex align-items-center gap-1">
              <a
                href="#home"
                className={`pv-subnav-link ${currentPage === 'home' ? 'active' : ''}`}
                onClick={(e) => { e.preventDefault(); handleNav('home'); }}
              >
                Trang Chủ
              </a>
              <a
                href="#shop"
                className={`pv-subnav-link ${currentPage === 'shop' ? 'active' : ''}`}
                onClick={(e) => { e.preventDefault(); handleNav('shop'); }}
              >
                Tất cả Laptop
              </a>
              {dynamicCategories.slice(0, 5).map(cat => (
                <a
                  key={cat.id}
                  href={`#shop?cat=${cat.id}`}
                  className={`pv-subnav-link ${currentPage.includes(`cat=${encodeURIComponent(cat.id)}`) || currentPage.includes(`cat=${cat.id}`) ? 'active' : ''}`}
                  onClick={(e) => { e.preventDefault(); handleNav(`shop?cat=${cat.id}`); }}
                >
                  {cat.name}
                </a>
              ))}
              <a
                href="#about"
                className="pv-subnav-link"
                onClick={(e) => {
                  e.preventDefault()
                  showToast({ type: 'info', title: 'Sắp ra mắt', message: 'Trang Về Chúng Tôi sẽ được cập nhật sớm nhất!' })
                }}
              >
                Chính sách & Hỗ trợ
              </a>
            </div>

            <a
              href="#compare"
              onClick={(e) => { e.preventDefault(); handleNav('compare'); }}
              className="badge rounded-pill px-3 py-2 text-decoration-none d-inline-flex align-items-center gap-1 flex-shrink-0"
              style={{
                background: 'var(--accent-gradient)',
                color: '#ffffff',
                fontSize: '0.76rem',
                fontWeight: 600
              }}
            >
              <Sparkles size={13} /> Trợ lý AI So sánh Laptop
            </a>
          </div>
        </div>
      </header>

      {/* Mobile Menu Panel */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.18 }}
            className="position-fixed w-100 d-md-none p-4 d-flex flex-column gap-2 shadow-lg bg-white"
            style={{
              top: '112px',
              left: 0,
              zIndex: 1015,
              borderBottom: '1px solid var(--border-color)'
            }}
          >
            <a
              href="#home"
              className={`nx-nav-link fs-6 ${currentPage === 'home' ? 'active' : ''}`}
              onClick={(e) => { e.preventDefault(); handleNav('home'); }}
            >
              Trang Chủ
            </a>
            <a
              href="#shop"
              className={`nx-nav-link fs-6 ${currentPage.startsWith('shop') ? 'active' : ''}`}
              onClick={(e) => { e.preventDefault(); handleNav('shop'); }}
            >
              Tất cả Laptop
            </a>
            <a
              href="#compare"
              className={`nx-nav-link fs-6 d-inline-flex align-items-center gap-2 ${isCompareActive ? 'active' : ''}`}
              onClick={(e) => { e.preventDefault(); handleNav('compare'); }}
            >
              <Sparkles size={15} style={{ color: 'var(--accent-primary)' }} />
              Trợ lý AI So sánh
            </a>
            {dynamicCategories.slice(0, 4).map(cat => (
              <a
                key={cat.id}
                href={`#shop?cat=${cat.id}`}
                className="nx-nav-link fs-7 text-secondary"
                onClick={(e) => { e.preventDefault(); handleNav(`shop?cat=${cat.id}`); }}
              >
                {cat.name}
              </a>
            ))}
            <div className="w-100 my-2" style={{ borderTop: '1px solid var(--border-color)' }}></div>
            {user ? (
              <div className="d-flex align-items-center justify-content-between pt-1">
                <button
                  className="btn btn-link p-0 text-decoration-none fw-semibold text-dark"
                  onClick={() => handleNav('login')}
                >
                  Xin chào, {user.name}
                </button>
                <button className="btn btn-sm btn-outline-danger d-flex align-items-center gap-1" onClick={logout}>
                  <LogOut size={15} /> Đăng xuất
                </button>
              </div>
            ) : (
              <a
                href="#login"
                className="btn nx-btn-primary w-100 py-2 text-center text-decoration-none"
                onClick={(e) => { e.preventDefault(); handleNav('login'); }}
              >
                Đăng Nhập / Đăng Ký
              </a>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

export default Header
