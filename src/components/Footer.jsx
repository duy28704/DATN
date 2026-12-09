import { useState } from 'react'
import { Send, Laptop } from 'lucide-react'

const Footer = ({ setCurrentPage }) => {
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)

  const handleSubscribe = (e) => {
    e.preventDefault()
    if (email.trim()) {
      setSubscribed(true)
      setEmail('')
      setTimeout(() => setSubscribed(false), 3000)
    }
  }

  const handleNav = (page) => {
    setCurrentPage(page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer className="w-100 py-5 mt-auto bg-white" style={{ borderTop: '1px solid var(--border-color)' }}>
      <div className="container px-4 px-md-5">
        <div className="row g-4 justify-content-between text-start">
          {/* Brand Info */}
          <div className="col-12 col-lg-4">
            <div className="d-flex align-items-center gap-2 mb-3">
              <div
                className="d-flex align-items-center justify-content-center rounded-3"
                style={{
                  width: '32px',
                  height: '32px',
                  background: 'var(--accent-gradient)',
                  color: '#ffffff'
                }}
              >
                <Laptop size={16} />
              </div>
              <h3 className="fs-4 mb-0 display-font fw-extrabold" style={{ letterSpacing: '0.06em', color: 'var(--text-primary)' }}>
                NEXUS<span style={{ color: 'var(--accent-primary)' }}>.</span>
              </h3>
            </div>
            <p className="fs-7 text-secondary mb-4" style={{ lineHeight: '1.65' }}>
              Hệ thống phân phối Laptop chính hãng thế hệ mới — kết hợp trải nghiệm mua sắm tinh gọn, đối chiếu cấu hình chuyên sâu và Chatbot AI gợi ý chọn mua.
            </p>
            <div className="d-flex align-items-center gap-2">
              {[
                { label: 'Facebook', icon: <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg> },
                { label: 'Twitter', icon: <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"/></svg> },
                { label: 'Instagram', icon: <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg> },
                { label: 'GitHub', icon: <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg> }
              ].map((s) => (
                <a
                  key={s.label}
                  href="#"
                  onClick={(e) => e.preventDefault()}
                  aria-label={s.label}
                  className="nx-icon-btn border"
                  style={{ width: '36px', height: '36px', borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }}
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Quick Sitemap Links */}
          <div className="col-6 col-md-3 col-lg-2">
            <h4 className="text-uppercase mb-3 display-font fw-bold" style={{ fontSize: '0.8rem', letterSpacing: '0.08em', color: 'var(--text-primary)' }}>
              Khám Phá
            </h4>
            <ul className="list-unstyled d-flex flex-column gap-2" style={{ fontSize: '0.875rem' }}>
              <li>
                <a href="#home" className="text-secondary" onClick={(e) => { e.preventDefault(); handleNav('home'); }}>
                  Trang chủ
                </a>
              </li>
              <li>
                <a href="#shop" className="text-secondary" onClick={(e) => { e.preventDefault(); handleNav('shop'); }}>
                  Tất cả laptop
                </a>
              </li>
              <li>
                <a href="#compare" className="text-secondary" onClick={(e) => { e.preventDefault(); handleNav('compare'); }}>
                  So sánh Laptop
                </a>
              </li>
              <li>
                <a href="#login" className="text-secondary" onClick={(e) => { e.preventDefault(); handleNav('login'); }}>
                  Tài khoản
                </a>
              </li>
            </ul>
          </div>

          {/* Core Categories */}
          <div className="col-6 col-md-3 col-lg-2">
            <h4 className="text-uppercase mb-3 display-font fw-bold" style={{ fontSize: '0.8rem', letterSpacing: '0.08em', color: 'var(--text-primary)' }}>
              Danh Mục
            </h4>
            <ul className="list-unstyled d-flex flex-column gap-2" style={{ fontSize: '0.875rem' }}>
              <li>
                <a href="#shop" className="text-secondary" onClick={(e) => { e.preventDefault(); handleNav('shop?cat=Laptop Gaming'); }}>
                  Laptop Gaming
                </a>
              </li>
              <li>
                <a href="#shop" className="text-secondary" onClick={(e) => { e.preventDefault(); handleNav('shop?cat=Laptop Văn phòng'); }}>
                  Laptop Văn phòng
                </a>
              </li>
              <li>
                <a href="#shop" className="text-secondary" onClick={(e) => { e.preventDefault(); handleNav('shop?cat=Laptop Đồ họa'); }}>
                  Đồ họa & AI
                </a>
              </li>
              <li>
                <a href="#shop" className="text-secondary" onClick={(e) => { e.preventDefault(); handleNav('shop'); }}>
                  Phân khúc cao cấp
                </a>
              </li>
            </ul>
          </div>

          {/* Newsletter section */}
          <div className="col-12 col-md-6 col-lg-3">
            <h4 className="text-uppercase mb-3 display-font fw-bold" style={{ fontSize: '0.8rem', letterSpacing: '0.08em', color: 'var(--text-primary)' }}>
              Bản Tin Công Nghệ
            </h4>
            <p className="fs-7 text-secondary mb-3">
              Nhận thông báo sớm nhất về các mẫu laptop AI thế hệ mới và chương trình ưu đãi đặc quyền.
            </p>
            <form onSubmit={handleSubscribe} className="position-relative w-100">
              <input
                type="email"
                required
                className="tech-input w-100 pe-5 fs-7"
                placeholder="Địa chỉ Email của bạn"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{ height: '42px', fontSize: '0.85rem' }}
              />
              <button
                type="submit"
                className="btn position-absolute top-50 end-0 translate-middle-y p-0 border-0 me-3"
                style={{ color: 'var(--accent-primary)', transition: 'var(--transition-fast)' }}
                aria-label="Đăng ký nhận tin"
              >
                <Send size={17} />
              </button>
            </form>
            {subscribed && (
              <p className="fs-8 mt-2 fw-semibold mb-0" style={{ color: '#10b981' }}>
                Đăng ký thành công! Cảm ơn bạn.
              </p>
            )}
          </div>
        </div>

        <div className="w-100 my-4" style={{ borderTop: '1px solid var(--border-color)' }}></div>

        {/* Bottom copyright */}
        <div className="d-flex flex-column flex-md-row align-items-center justify-content-between gap-3 text-secondary" style={{ fontSize: '0.82rem' }}>
          <div>
            &copy; {new Date().getFullYear()} NEXUS Tech. Mọi quyền được bảo lưu. Light Modern Tech Design System.
          </div>
          <div className="d-flex align-items-center gap-3">
            <a href="#" onClick={(e) => e.preventDefault()} className="text-secondary">Điều khoản sử dụng</a>
            <span style={{ color: 'var(--border-color-strong)' }}>|</span>
            <a href="#" onClick={(e) => e.preventDefault()} className="text-secondary">Chính sách bảo mật</a>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
