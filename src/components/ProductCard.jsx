import { useContext } from 'react'
import { CartContext } from '../context/CartContext'
import { ShoppingCart, GitCompare, Cpu, HardDrive, Monitor, MemoryStick, CheckCircle2 } from 'lucide-react'
import { motion } from 'framer-motion'
import { ProductContext, formatDisplayPrice } from '../context/ProductContext'

const shortenSpec = (val, maxLen = 20) => {
  if (!val) return null
  const clean = String(val).trim()
  if (!clean || clean === '-') return null
  return clean.length > maxLen ? `${clean.slice(0, maxLen)}…` : clean
}

const ProductCard = ({ product, onSelectProduct }) => {
  const { addToCart } = useContext(CartContext)
  const { compareItems, toggleCompare } = useContext(ProductContext)
  const isCompared = compareItems.some(item => item.id === product.id)
  const stock = product.stockQuantity != null ? product.stockQuantity : 50

  const handleQuickAdd = (e) => {
    e.stopPropagation()
    if (stock <= 0) return
    addToCart(product, 1)
  }

  const handleCardClick = () => {
    const slugOrId = product.slug || String(product.id)
    onSelectProduct(slugOrId)
    window.location.hash = `product/${slugOrId}`
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const cpu = shortenSpec(product.cpuTechnology || product.specs?.['Công nghệ CPU'], 16) || 'Core / Ryzen'
  const gpu = shortenSpec(product.gpuCard || product.specs?.['Card đồ họa (GPU)'], 16) || 'Đồ họa tích hợp'
  const ram = shortenSpec(product.ram || product.specs?.['Dung lượng RAM'], 12) || '16 GB'
  const ssd = shortenSpec(product.storage || product.specs?.['Ổ cứng (Storage)'], 12) || '512 GB SSD'
  const screen = shortenSpec(product.screenSize || product.specs?.['Kích thước màn hình'], 12)

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.25 }}
      onClick={handleCardClick}
      className="tech-card h-100 cursor-pointer"
      style={{ borderRadius: '14px' }}
    >
      {/* Image Frame */}
      <div
        className="position-relative d-flex align-items-center justify-content-center p-3 bg-white"
        style={{ aspectRatio: '16/11', borderBottom: '1px solid #f1f5f9', overflow: 'hidden' }}
      >
        {product.tag && (
          <span
            className="position-absolute top-0 start-0 m-2 badge rounded-pill px-2 py-1 text-uppercase fw-bold"
            style={{
              fontSize: '0.66rem',
              backgroundColor: product.tag === 'Sale' || product.tag === 'Hot' ? 'var(--color-price)' : 'var(--accent-primary)',
              color: '#ffffff',
              zIndex: 5
            }}
          >
            {product.tag}
          </span>
        )}
        {product.brand && (
          <span
            className="position-absolute top-0 end-0 m-2 px-2 py-1 rounded-2 fw-semibold"
            style={{
              fontSize: '0.68rem',
              backgroundColor: '#f8fafc',
              color: '#475569',
              border: '1px solid #e5e7eb',
              zIndex: 5
            }}
          >
            {product.brand}
          </span>
        )}

        <img
          src={product.image}
          alt={product.name}
          className="tech-card-img img-fluid"
          loading="lazy"
          style={{ maxHeight: '165px', objectFit: 'contain' }}
        />
      </div>

      {/* Card Body */}
      <div className="p-3 d-flex flex-column flex-grow-1 text-start bg-white">
        {/* Title */}
        <h3
          className="mb-2"
          style={{
            fontSize: '0.92rem',
            fontWeight: 700,
            color: '#111827',
            minHeight: '40px',
            overflow: 'hidden',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            lineHeight: '1.38'
          }}
        >
          {product.name}
        </h3>

        {/* GearVN / Phong Vũ Gray Spec Box */}
        <div className="pv-spec-box mb-3">
          <div className="pv-spec-item" title={product.cpuTechnology || ''}>
            <Cpu size={13} className="flex-shrink-0 text-secondary" />
            <span>{cpu}</span>
          </div>
          <div className="pv-spec-item" title={product.gpuCard || ''}>
            <Monitor size={13} className="flex-shrink-0 text-secondary" />
            <span>{gpu}</span>
          </div>
          <div className="pv-spec-item" title={product.ram || ''}>
            <MemoryStick size={13} className="flex-shrink-0 text-secondary" />
            <span>{ram}</span>
          </div>
          <div className="pv-spec-item" title={product.storage || ''}>
            <HardDrive size={13} className="flex-shrink-0 text-secondary" />
            <span>{screen ? `${ssd} · ${screen}` : ssd}</span>
          </div>
        </div>

        {/* Price + Stock + Actions */}
        <div className="mt-auto pt-2" style={{ borderTop: '1px solid #f1f5f9' }}>
          <div className="d-flex align-items-baseline justify-content-between gap-2 mb-2">
            <span className="pv-price" style={{ fontSize: '1.08rem', color: stock <= 0 ? '#94a3b8' : 'var(--color-price)' }}>
              {stock <= 0 ? 'Liên hệ' : formatDisplayPrice(product.price, product.displayPrice)}
            </span>
            {stock > 0 ? (
              <span className="d-inline-flex align-items-center gap-1 fw-medium" style={{ fontSize: '0.7rem', color: '#059669' }}>
                <CheckCircle2 size={12} /> Còn hàng
              </span>
            ) : (
              <span className="fw-semibold" style={{ fontSize: '0.7rem', color: '#e11d48' }}>
                Hết hàng
              </span>
            )}
          </div>

          <div className="d-flex gap-2">
            <button
              type="button"
              className={`btn btn-sm flex-fill d-flex align-items-center justify-content-center gap-1 fw-semibold ${isCompared ? 'btn-primary' : 'btn-outline-secondary'}`}
              style={{ borderRadius: '8px', fontSize: '0.76rem', padding: '6px 8px' }}
              onClick={(e) => {
                e.stopPropagation()
                toggleCompare(product)
              }}
              title={isCompared ? 'Xóa khỏi so sánh' : 'Thêm vào so sánh AI'}
            >
              <GitCompare size={14} />
              <span>{isCompared ? 'Đã chọn' : 'So sánh'}</span>
            </button>
            <button
              type="button"
              className="btn btn-sm btn-primary flex-fill d-flex align-items-center justify-content-center gap-1 fw-semibold"
              style={{ borderRadius: '8px', fontSize: '0.76rem', padding: '6px 8px' }}
              onClick={handleQuickAdd}
              disabled={stock <= 0}
              title={stock <= 0 ? 'Hết hàng' : 'Thêm vào giỏ hàng'}
            >
              <ShoppingCart size={14} />
              <span>Thêm giỏ</span>
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export default ProductCard
