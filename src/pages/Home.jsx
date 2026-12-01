import { useContext, useState, useEffect } from 'react'
import { ProductContext } from '../context/ProductContext'
import ProductCard from '../components/ProductCard'
import SEO from '../components/SEO'
import {
  ShieldCheck,
  Truck,
  Headphones,
  ChevronRight,
  Cpu,
  Laptop,
  Palette,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Flame,
  CreditCard,
  Tag
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import bannerImg from '../assets/laptop_gaming.png'
import laptopOfficeImg from '../assets/laptop_office.png'
import laptopGraphicsImg from '../assets/laptop_graphics.png'

const BRANDS = ['ASUS', 'Lenovo', 'Dell', 'HP', 'Acer', 'MSI', 'Apple']

const Home = ({ setCurrentPage, onSelectProduct }) => {
  const { products, categories } = useContext(ProductContext)
  const [activeHeroAd, setActiveHeroAd] = useState(0)
  const [adDirection, setAdDirection] = useState(1)

  const dynamicCategories = (categories || []).filter(c => c.id !== 'all')

  // Featured & Sale products (up to 4 or 8 items for full e-commerce grid)
  const featuredProducts = (products.filter(p => p.tag === 'Hot' || p.price >= 25000000).length > 0
    ? products.filter(p => p.tag === 'Hot' || p.price >= 25000000)
    : products
  ).slice(0, 8)

  const saleProducts = (products.filter(p => p.tag === 'Sale' || p.price < 22000000).length > 0
    ? products.filter(p => p.tag === 'Sale' || p.price < 22000000)
    : products
  ).slice(0, 4)

  // Top 2 categories by product count for category showcase sections
  const categorySections = dynamicCategories
    .map(cat => ({
      ...cat,
      items: products.filter(p => p.category === cat.id).slice(0, 4)
    }))
    .filter(sec => sec.items.length > 0)
    .slice(0, 2)

  // Auto-play hero slider
  useEffect(() => {
    const timer = setInterval(() => {
      setAdDirection(1)
      setActiveHeroAd(prev => (prev + 1) % 3)
    }, 5500)
    return () => clearInterval(timer)
  }, [])

  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    'name': 'NEXUS Tech',
    'url': window.location.origin,
    'description': 'Hệ thống phân phối Laptop cao cấp chính hãng từ các thương hiệu hàng đầu.',
    'potentialAction': {
      '@type': 'SearchAction',
      'target': `${window.location.origin}/#shop?search={search_term_string}`,
      'query-input': 'required name=search_term_string'
    }
  }

  const navigateShop = (query = '') => {
    setCurrentPage(query ? `shop?${query}` : 'shop')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const adBanners = [
    {
      id: 0,
      tagline: 'LAPTOP AI THẾ HỆ MỚI 2026',
      title: 'Hiệu Năng Đột Phá Với NPU Thông Minh',
      desc: 'Intel Core Ultra, AMD Ryzen AI & Apple M-Series. Màn hình OLED chuẩn màu, mỏng nhẹ vượt trội.',
      cta: 'Khám phá ngay',
      image: laptopGraphicsImg,
      query: ''
    },
    {
      id: 1,
      tagline: 'GAMING RTX SERIES · CHIẾN GAME CỰC ĐỈNH',
      title: 'Laptop Gaming Card Rời Siêu Khủng',
      desc: 'Tản nhiệt buồng hơi, màn hình 165Hz–240Hz mượt mà. Chinh phục mọi tựa game AAA và đồ họa 3D.',
      cta: 'Xem Laptop Gaming',
      image: bannerImg,
      query: 'cat=Laptop Gaming'
    },
    {
      id: 2,
      tagline: 'BACK TO SCHOOL & VĂN PHÒNG',
      title: 'Laptop Mỏng Nhẹ · Giá Tốt Cho HSSV',
      desc: 'Pin bền bỉ cả ngày, thiết kế sang trọng, bảo hành chính hãng 24 tháng lỗi 1 đổi 1.',
      cta: 'Xem Laptop Văn Phòng',
      image: laptopOfficeImg,
      query: 'cat=Laptop Văn phòng'
    }
  ]

  const currentAd = adBanners[activeHeroAd]

  const adVariants = {
    enter: (dir) => ({ x: dir > 0 ? 80 : -80, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (dir) => ({ x: dir < 0 ? 80 : -80, opacity: 0 })
  }

  return (
    <>
      <SEO
        title="Trang Chủ | NEXUS Tech - Hệ Thống Laptop Chính Hãng"
        description="Mua laptop Gaming, Văn phòng, Đồ họa chính hãng tại NEXUS Tech. Bộ lọc cấu hình chuyên sâu và Trợ lý AI so sánh chọn mua."
        keywords="laptop, laptop gaming, laptop van phong, laptop do hoa, nexus tech, asus, lenovo, dell, hp, macbook"
        schema={websiteSchema}
      />

      <div className="w-100 py-3 py-md-4" style={{ backgroundColor: 'var(--bg-primary)' }}>
        <div className="container-xl px-3 px-md-4">

          {/* KHỐI 1: BỐ CỤC 3 CỘT CHUẨN PHONG VŨ / GEARVN */}
          <div className="row g-3 align-items-stretch mb-3">
            {/* Cột trái: Menu danh mục dọc */}
            <div className="col-lg-3 d-none d-lg-block">
              <div className="pv-cat-menu d-flex flex-column justify-content-between">
                <div>
                  <div className="px-2 py-2 text-uppercase fw-bold text-muted" style={{ fontSize: '0.7rem', letterSpacing: '0.07em' }}>
                    Danh mục Laptop
                  </div>
                  <button type="button" className="pv-cat-item fw-semibold" onClick={() => navigateShop('')}>
                    <span className="d-flex align-items-center gap-2">
                      <Laptop size={16} style={{ color: 'var(--accent-primary)' }} /> Tất cả Laptop
                    </span>
                    <ChevronRight size={14} className="text-muted" />
                  </button>
                  {dynamicCategories.map((cat, idx) => {
                    const Icon = idx % 3 === 0 ? Cpu : idx % 3 === 1 ? Laptop : Palette
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        className="pv-cat-item"
                        onClick={() => navigateShop(`cat=${encodeURIComponent(cat.id)}`)}
                      >
                        <span className="d-flex align-items-center gap-2 text-truncate">
                          <Icon size={15} className="text-secondary flex-shrink-0" />
                          <span className="text-truncate">{cat.name}</span>
                        </span>
                        <ChevronRight size={14} className="text-muted flex-shrink-0" />
                      </button>
                    )
                  })}

                  <div className="my-2" style={{ borderTop: '1px solid var(--border-color)' }}></div>
                  <div className="px-2 py-1 text-uppercase fw-bold text-muted" style={{ fontSize: '0.7rem', letterSpacing: '0.07em' }}>
                    Theo tầm giá
                  </div>
                  <button type="button" className="pv-cat-item" onClick={() => navigateShop('price=under15m')}>
                    <span className="d-flex align-items-center gap-2"><Tag size={14} className="text-secondary" /> Laptop dưới 15 triệu</span>
                    <ChevronRight size={14} className="text-muted" />
                  </button>
                  <button type="button" className="pv-cat-item" onClick={() => navigateShop('price=15to25m')}>
                    <span className="d-flex align-items-center gap-2"><Tag size={14} className="text-secondary" /> Laptop 15 - 25 triệu</span>
                    <ChevronRight size={14} className="text-muted" />
                  </button>
                  <button type="button" className="pv-cat-item" onClick={() => navigateShop('price=over40m')}>
                    <span className="d-flex align-items-center gap-2"><Tag size={14} className="text-secondary" /> Laptop Cao cấp trên 40 triệu</span>
                    <ChevronRight size={14} className="text-muted" />
                  </button>
                </div>

                <button
                  type="button"
                  className="pv-cat-item mt-2 fw-bold"
                  style={{ backgroundColor: '#eff6ff', color: 'var(--accent-primary)' }}
                  onClick={() => { setCurrentPage('compare'); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
                >
                  <span className="d-flex align-items-center gap-2">
                    <Sparkles size={15} /> Trợ lý AI So sánh
                  </span>
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>

            {/* Cột giữa: Banner Slider Lớn */}
            <div className="col-12 col-lg-6">
              <div className="pv-hero-banner h-100 p-4 p-md-5 d-flex flex-column justify-content-between">
                <AnimatePresence mode="wait" custom={adDirection}>
                  <motion.div
                    key={activeHeroAd}
                    custom={adDirection}
                    variants={adVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.32, ease: 'easeInOut' }}
                    className="row align-items-center g-3 flex-grow-1"
                  >
                    <div className="col-12 col-sm-7 text-start">
                      <span
                        className="badge rounded-pill mb-2 px-3 py-1 fw-semibold"
                        style={{ backgroundColor: 'rgba(255,255,255,0.16)', color: '#dbeafe', fontSize: '0.7rem', letterSpacing: '0.06em' }}
                      >
                        {currentAd.tagline}
                      </span>
                      <h1 className="display-font fw-extrabold text-white mb-2" style={{ fontSize: 'clamp(1.45rem, 2.5vw, 2rem)', lineHeight: '1.2' }}>
                        {currentAd.title}
                      </h1>
                      <p className="mb-3" style={{ color: '#dbeafe', fontSize: '0.86rem', lineHeight: '1.55' }}>
                        {currentAd.desc}
                      </p>
                      <button
                        type="button"
                        onClick={() => navigateShop(currentAd.query)}
                        className="btn btn-light fw-bold px-3 py-2 rounded-3 d-inline-flex align-items-center gap-2"
                        style={{ color: '#1e3a8a', fontSize: '0.85rem' }}
                      >
                        {currentAd.cta} <ArrowRight size={15} />
                      </button>
                    </div>
                    <div className="col-12 col-sm-5 d-flex justify-content-center">
                      <img
                        src={currentAd.image}
                        alt={currentAd.title}
                        className="img-fluid"
                        style={{ maxHeight: '215px', objectFit: 'contain', filter: 'drop-shadow(0 16px 24px rgba(0,0,0,0.35))' }}
                      />
                    </div>
                  </motion.div>
                </AnimatePresence>

                {/* Slider controls */}
                <div className="d-flex align-items-center justify-content-between pt-3">
                  <div className="d-flex align-items-center gap-2">
                    {adBanners.map((b, idx) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => { setAdDirection(idx > activeHeroAd ? 1 : -1); setActiveHeroAd(idx) }}
                        className="btn p-0 border-0 rounded-pill"
                        style={{
                          width: activeHeroAd === idx ? '24px' : '8px',
                          height: '7px',
                          backgroundColor: activeHeroAd === idx ? '#ffffff' : 'rgba(255,255,255,0.35)',
                          transition: 'all 0.25s ease'
                        }}
                        aria-label={`Banner ${idx + 1}`}
                      />
                    ))}
                  </div>
                  <div className="d-flex gap-2">
                    <button
                      type="button"
                      onClick={() => { setAdDirection(-1); setActiveHeroAd(prev => (prev - 1 + 3) % 3) }}
                      className="btn btn-sm rounded-circle p-0 d-flex align-items-center justify-content-center"
                      style={{ width: '30px', height: '30px', backgroundColor: 'rgba(255,255,255,0.16)', color: '#ffffff', border: 'none' }}
                      aria-label="Banner trước"
                    >
                      <ArrowLeft size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => { setAdDirection(1); setActiveHeroAd(prev => (prev + 1) % 3) }}
                      className="btn btn-sm rounded-circle p-0 d-flex align-items-center justify-content-center"
                      style={{ width: '30px', height: '30px', backgroundColor: 'rgba(255,255,255,0.16)', color: '#ffffff', border: 'none' }}
                      aria-label="Banner sau"
                    >
                      <ArrowRight size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Cột phải: 2 Thẻ Promo (AI So sánh + Văn phòng) */}
            <div className="col-12 col-lg-3 d-flex flex-column gap-3">
              {/* Promo 1: AI Compare */}
              <div
                onClick={() => { setCurrentPage('compare'); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
                className="p-3 rounded-4 text-start cursor-pointer flex-fill d-flex flex-column justify-content-between"
                style={{
                  background: 'linear-gradient(135deg, #1d4ed8 0%, #4f46e5 100%)',
                  color: '#ffffff',
                  boxShadow: 'var(--shadow-sm)'
                }}
              >
                <div>
                  <span className="badge rounded-pill mb-2 px-2 py-1" style={{ backgroundColor: 'rgba(255,255,255,0.18)', color: '#ffffff', fontSize: '0.68rem' }}>
                    <Sparkles size={11} className="me-1" /> TÍNH NĂNG MỚI
                  </span>
                  <h3 className="fs-6 fw-bold mb-1" style={{ color: '#ffffff' }}>Trợ lý AI So sánh Laptop</h3>
                  <p className="mb-2" style={{ color: '#e0e7ff', fontSize: '0.78rem', lineHeight: '1.45' }}>
                    Chấm điểm cấu hình, chỉ ra ưu/nhược điểm giúp bạn chọn đúng máy trong 5 giây.
                  </p>
                </div>
                <span className="fw-bold d-inline-flex align-items-center gap-1" style={{ fontSize: '0.8rem', color: '#ffffff' }}>
                  So sánh ngay <ArrowRight size={14} />
                </span>
              </div>

              {/* Promo 2: Laptop Văn phòng */}
              <div
                onClick={() => navigateShop('price=15to25m')}
                className="p-3 rounded-4 text-start cursor-pointer flex-fill bg-white border d-flex align-items-center justify-content-between gap-2"
                style={{ borderColor: 'var(--border-color)', boxShadow: 'var(--shadow-xs)' }}
              >
                <div>
                  <span className="badge rounded-pill mb-1 px-2 py-1 fw-bold" style={{ backgroundColor: '#fef2f2', color: 'var(--color-price)', fontSize: '0.68rem' }}>
                    ƯU ĐÃI TẦM TRUNG
                  </span>
                  <h3 className="fs-6 fw-bold mb-1 text-dark">Laptop 15 - 25 Triệu</h3>
                  <p className="text-secondary mb-2" style={{ fontSize: '0.76rem', lineHeight: '1.4' }}>
                    Cân bằng hiệu năng học tập, văn phòng & đồ họa nhẹ.
                  </p>
                  <span className="fw-bold d-inline-flex align-items-center gap-1" style={{ fontSize: '0.78rem', color: 'var(--accent-primary)' }}>
                    Xem ngay <ChevronRight size={14} />
                  </span>
                </div>
                <img src={laptopOfficeImg} alt="Laptop Văn phòng" style={{ width: '78px', height: '66px', objectFit: 'contain' }} className="flex-shrink-0" />
              </div>
            </div>
          </div>

          {/* KHỐI 2: DẢI THƯƠNG HIỆU + 4 CAM KẾT GỌN */}
          <div className="bg-white rounded-4 border p-3 mb-3" style={{ borderColor: 'var(--border-color)' }}>
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 pb-3 mb-3" style={{ borderBottom: '1px solid var(--border-color)' }}>
              <span className="fw-bold text-uppercase text-secondary" style={{ fontSize: '0.75rem', letterSpacing: '0.06em' }}>
                Thương hiệu nổi bật:
              </span>
              <div className="d-flex flex-wrap gap-2 flex-grow-1 justify-content-start justify-content-md-end">
                {BRANDS.map((brand) => (
                  <button
                    key={brand}
                    type="button"
                    className="pv-brand-pill"
                    onClick={() => navigateShop(`brand=${encodeURIComponent(brand)}`)}
                  >
                    {brand}
                  </button>
                ))}
              </div>
            </div>

            <div className="row g-3 text-start">
              {[
                { icon: Truck, title: 'Miễn phí vận chuyển', sub: 'Đơn hàng từ 15.000.000 ₫' },
                { icon: ShieldCheck, title: 'Bảo hành chính hãng', sub: '24 tháng lỗi 1 đổi 1' },
                { icon: CreditCard, title: 'Thanh toán linh hoạt', sub: 'Hỗ trợ VNPAY QR & COD' },
                { icon: Headphones, title: 'Tư vấn kỹ thuật 24/7', sub: 'Hỗ trợ chọn máy bằng AI' }
              ].map((item, idx) => {
                const IconComp = item.icon
                return (
                  <div key={idx} className="col-6 col-lg-3">
                    <div className="d-flex align-items-center gap-2">
                      <div
                        className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0"
                        style={{ width: '38px', height: '38px', backgroundColor: '#eff6ff', color: 'var(--accent-primary)' }}
                      >
                        <IconComp size={18} />
                      </div>
                      <div className="lh-sm">
                        <div className="fw-bold text-dark" style={{ fontSize: '0.82rem' }}>{item.title}</div>
                        <div className="text-secondary" style={{ fontSize: '0.73rem' }}>{item.sub}</div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* KHỐI 3A: DEAL GIÁ TỐT / KHUYẾN MÃI */}
          <section id="sale-section" className="pv-section-card mb-4">
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 pb-3 mb-3" style={{ borderBottom: '1px solid var(--border-color)' }}>
              <div className="d-flex align-items-center gap-2">
                <span
                  className="d-inline-flex align-items-center justify-content-center rounded-3"
                  style={{ width: '34px', height: '34px', backgroundColor: '#fef2f2', color: 'var(--color-price)' }}
                >
                  <Flame size={19} />
                </span>
                <div className="text-start">
                  <h2 className="fs-5 mb-0 display-font fw-bold" style={{ color: 'var(--color-price)' }}>
                    LAPTOP GIÁ TỐT MỖI NGÀY
                  </h2>
                </div>
              </div>
              <button
                type="button"
                className="btn btn-link p-0 text-decoration-none fw-semibold d-inline-flex align-items-center gap-1"
                style={{ color: 'var(--accent-primary)', fontSize: '0.86rem' }}
                onClick={() => navigateShop('')}
              >
                Xem tất cả <ChevronRight size={16} />
              </button>
            </div>

            <div className="row g-3">
              {saleProducts.map((product) => (
                <div key={product.id} className="col-12 col-sm-6 col-lg-3">
                  <ProductCard
                    product={product}
                    onSelectProduct={onSelectProduct}
                    setCurrentPage={setCurrentPage}
                  />
                </div>
              ))}
            </div>
          </section>

          {/* KHỐI 3B: LAPTOP NỔI BẬT / BÁN CHẠY */}
          <section id="featured-section" className="pv-section-card mb-4">
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 pb-3 mb-3" style={{ borderBottom: '1px solid var(--border-color)' }}>
              <h2 className="fs-5 mb-0 display-font fw-bold text-dark">LAPTOP NỔI BẬT & HIỆU NĂNG CAO</h2>
              <div className="d-flex flex-wrap align-items-center gap-2">
                {dynamicCategories.slice(0, 3).map(c => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => navigateShop(`cat=${encodeURIComponent(c.id)}`)}
                    className="btn btn-sm bg-light border text-secondary fw-medium"
                    style={{ borderRadius: '999px', fontSize: '0.76rem' }}
                  >
                    {c.name}
                  </button>
                ))}
                <button
                  type="button"
                  className="btn btn-link p-0 ms-1 text-decoration-none fw-semibold d-inline-flex align-items-center gap-1"
                  style={{ color: 'var(--accent-primary)', fontSize: '0.86rem' }}
                  onClick={() => navigateShop('')}
                >
                  Xem tất cả <ChevronRight size={16} />
                </button>
              </div>
            </div>

            <div className="row g-3">
              {featuredProducts.map((product) => (
                <div key={product.id} className="col-12 col-sm-6 col-lg-3">
                  <ProductCard
                    product={product}
                    onSelectProduct={onSelectProduct}
                    setCurrentPage={setCurrentPage}
                  />
                </div>
              ))}
            </div>
          </section>

          {/* KHỐI 3C: CÁC KHU VỰC SẢN PHẨM THEO DANH MỤC */}
          {categorySections.map((sec) => (
            <section key={sec.id} className="pv-section-card mb-4">
              <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 pb-3 mb-3" style={{ borderBottom: '1px solid var(--border-color)' }}>
                <div className="text-start">
                  <h2 className="fs-5 mb-0 display-font fw-bold text-dark text-uppercase">{sec.name}</h2>
                  {sec.description && <p className="text-secondary mb-0" style={{ fontSize: '0.8rem' }}>{sec.description}</p>}
                </div>
                <button
                  type="button"
                  className="btn btn-link p-0 text-decoration-none fw-semibold d-inline-flex align-items-center gap-1"
                  style={{ color: 'var(--accent-primary)', fontSize: '0.86rem' }}
                  onClick={() => navigateShop(`cat=${encodeURIComponent(sec.id)}`)}
                >
                  Xem tất cả {sec.name} <ChevronRight size={16} />
                </button>
              </div>

              <div className="row g-3">
                {sec.items.map((product) => (
                  <div key={product.id} className="col-12 col-sm-6 col-lg-3">
                    <ProductCard
                      product={product}
                      onSelectProduct={onSelectProduct}
                      setCurrentPage={setCurrentPage}
                    />
                  </div>
                ))}
              </div>
            </section>
          ))}

        </div>
      </div>
    </>
  )
}

export default Home
