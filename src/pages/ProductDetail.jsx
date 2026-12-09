import { useState, useContext, useEffect, useMemo } from 'react'
import { ProductContext, formatDisplayPrice, DEFAULT_LOW_STOCK_THRESHOLD } from '../context/ProductContext'
import { CartContext } from '../context/CartContext'
import ProductCard from '../components/ProductCard'
import SEO from '../components/SEO'
import {
  ShieldCheck,
  Minus,
  Plus,
  ShoppingCart,
  GitCompare,
  Truck,
  Headphones,
  CreditCard,
  CheckCircle2,
  Sparkles
} from 'lucide-react'
import { motion } from 'framer-motion'

const ProductDetail = ({ productId, setCurrentPage, onSelectProduct, onBuyNow }) => {
  const { addToCart } = useContext(CartContext)
  const { products, loading, compareItems, toggleCompare } = useContext(ProductContext)

  const product = products.find(p => String(p.id) === String(productId) || p.slug === productId)
  const [quantity, setQuantity] = useState(1)

  const getConfigurations = (p) => {
    if (!p) return ['Standard Configuration']
    const ram = p.ram || '16 GB'
    const storage = p.storage || '512 GB'

    let upgradedRam = '32 GB'
    if (ram.includes('8')) upgradedRam = '16 GB'
    else if (ram.includes('16')) upgradedRam = '32 GB'
    else if (ram.includes('32')) upgradedRam = '64 GB'
    else upgradedRam = ram

    return [
      `${ram} RAM / ${storage}`,
      `${upgradedRam} RAM / 1 TB SSD (Hiệu năng cao)`
    ]
  }

  const configurations = useMemo(() => getConfigurations(product), [product])
  const [selectedConfig, setSelectedConfig] = useState(null)
  const [activeImage, setActiveImage] = useState(null)

  useEffect(() => {
    if (product) {
      setActiveImage(product.image)
      setSelectedConfig(getConfigurations(product)[0])
      setQuantity(1)
    }
  }, [product])

  if (loading && products.length === 0) {
    return (
      <div className="container py-5 text-center d-flex align-items-center justify-content-center" style={{ minHeight: '60vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Đang tải thông tin sản phẩm...</span>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="container py-5 text-center">
        <h2 className="fs-3 mb-3 display-font text-dark">Không tìm thấy sản phẩm</h2>
        <button className="btn nx-btn-primary" onClick={() => setCurrentPage('shop')}>
          Quay lại cửa hàng
        </button>
      </div>
    )
  }

  const isCompared = compareItems.some(item => item.id === product.id)
  const isUpgraded = selectedConfig === configurations[1]
  const currentPrice = isUpgraded ? product.price + 2500000 : product.price

  const relatedProducts = products
    .filter(p => p.category === product.category && String(p.id) !== String(product.id))
    .slice(0, 4)

  const stock = product.stockQuantity != null ? product.stockQuantity : 50
  const handleQtyChange = (val) => {
    const current = parseInt(quantity, 10) || 1
    const newQty = current + val
    if (newQty >= 1 && newQty <= stock) setQuantity(newQty)
  }

  const handleQtyInputChange = (e) => {
    const digits = e.target.value.replace(/\D/g, '')
    if (digits === '') {
      setQuantity('')
      return
    }
    const parsed = parseInt(digits, 10)
    if (stock > 0 && parsed > stock) {
      setQuantity(stock)
    } else {
      setQuantity(parsed)
    }
  }

  const getValidQuantity = () => {
    const parsed = parseInt(quantity, 10)
    if (Number.isNaN(parsed) || parsed < 1) return 1
    return stock > 0 ? Math.min(parsed, stock) : 1
  }

  const handleQtyBlur = () => {
    setQuantity(getValidQuantity())
  }

  const handleAddToCart = () => {
    const validQty = getValidQuantity()
    setQuantity(validQty)
    addToCart(product, validQty, selectedConfig)
  }

  const handleBuyNow = () => {
    const validQty = getValidQuantity()
    setQuantity(validQty)
    const added = addToCart(product, validQty, selectedConfig)
    if (added && onBuyNow) {
      onBuyNow()
    }
  }

  const productSchema = {
    '@context': 'https://schema.org/',
    '@type': 'Product',
    'name': product.name,
    'image': [window.location.origin + product.image],
    'description': product.description,
    'sku': product.id,
    'brand': { '@type': 'Brand', 'name': product.brand || 'NEXUS' },
    'offers': {
      '@type': 'Offer',
      'url': window.location.href,
      'priceCurrency': 'VND',
      'price': currentPrice.toString(),
      'itemCondition': 'https://schema.org/NewCondition',
      'availability': stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock'
    }
  }

  return (
    <>
      <SEO
        title={product.name}
        description={product.shortDescription}
        keywords={`${product.name}, laptop, ${product.category}, ${product.brand}, nexus tech`}
        schema={productSchema}
      />

      <div className="w-100 py-4" style={{ backgroundColor: 'var(--bg-primary)' }}>
        <div className="container-xl px-3 px-md-4">

          {/* Breadcrumb */}
          <nav aria-label="breadcrumb" className="mb-3">
            <ol className="breadcrumb mb-0" style={{ fontSize: '0.82rem' }}>
              <li className="breadcrumb-item">
                <a href="#home" onClick={(e) => { e.preventDefault(); setCurrentPage('home') }} className="text-secondary">Trang chủ</a>
              </li>
              <li className="breadcrumb-item">
                <a href="#shop" onClick={(e) => { e.preventDefault(); setCurrentPage(`shop?cat=${encodeURIComponent(product.category || '')}`) }} className="text-secondary">
                  {product.category || 'Laptop'}
                </a>
              </li>
              <li className="breadcrumb-item active fw-semibold text-truncate" style={{ maxWidth: '320px', color: 'var(--accent-primary)' }}>
                {product.name}
              </li>
            </ol>
          </nav>

          {/* Main 3-Column E-Commerce Product Box */}
          <div className="bg-white rounded-4 border p-3 p-md-4 shadow-sm mb-4 text-start" style={{ borderColor: 'var(--border-color)' }}>
            <div className="row g-4">
              {/* Cột 1: Ảnh & Gallery + Nút So sánh AI */}
              <div className="col-12 col-lg-5">
                <div
                  className="p-4 rounded-4 text-center d-flex align-items-center justify-content-center bg-white border"
                  style={{ borderColor: 'var(--border-color)', minHeight: '350px' }}
                >
                  <motion.img
                    key={activeImage || product.image}
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.25 }}
                    src={activeImage || product.image}
                    alt={product.name}
                    className="img-fluid"
                    style={{ maxHeight: '310px', objectFit: 'contain' }}
                  />
                </div>

                {product.imagesList && product.imagesList.length > 1 && (
                  <div className="d-flex gap-2 justify-content-center mt-3 flex-wrap">
                    {product.imagesList.map((imgUrl, idx) => (
                      <div
                        key={idx}
                        onClick={() => setActiveImage(imgUrl)}
                        className="p-1 rounded-3 bg-white"
                        style={{
                          width: '60px',
                          height: '60px',
                          border: (activeImage || product.image) === imgUrl ? '2px solid var(--accent-primary)' : '1px solid var(--border-color)',
                          cursor: 'pointer'
                        }}
                      >
                        <img src={imgUrl} alt={`Ảnh ${idx + 1}`} className="img-fluid h-100 w-100 object-fit-contain" />
                      </div>
                    ))}
                  </div>
                )}

                <div className="d-flex gap-2 mt-3">
                  <button
                    type="button"
                    onClick={() => toggleCompare(product)}
                    className={`btn btn-sm flex-fill py-2 fw-semibold d-flex align-items-center justify-content-center gap-2 ${isCompared ? 'btn-primary' : 'btn-outline-secondary'}`}
                    style={{ borderRadius: '10px' }}
                  >
                    <GitCompare size={16} />
                    {isCompared ? 'Đã thêm vào So sánh' : 'Thêm vào So sánh'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      window.dispatchEvent(new CustomEvent('nexus:open-ai-chat', {
                        detail: { prompt: `Tư vấn cho mình về mẫu ${product.name} hoặc gợi ý máy cùng tầm giá` }
                      }))
                    }}
                    className="btn btn-sm btn-outline-primary py-2 px-3 fw-semibold d-inline-flex align-items-center gap-1"
                    style={{ borderRadius: '10px' }}
                  >
                    <Sparkles size={15} /> Hỏi AI
                  </button>
                </div>
              </div>

              {/* Cột 2: Thông tin mua hàng & Cấu hình */}
              <div className="col-12 col-lg-4 d-flex flex-column">
                <div className="d-flex align-items-center gap-2 mb-2 flex-wrap">
                  <span className="badge rounded-pill px-2 py-1 fw-bold" style={{ backgroundColor: '#eff6ff', color: 'var(--accent-primary)', fontSize: '0.72rem' }}>
                    {product.brand || 'NEXUS'}
                  </span>
                  <span className="text-secondary" style={{ fontSize: '0.8rem' }}>
                    Danh mục: <strong>{product.category}</strong>
                  </span>
                </div>

                <h1 className="fs-4 display-font mb-2 fw-bold text-dark" style={{ lineHeight: '1.3' }}>
                  {product.name}
                </h1>

                <div className="mb-3">
                  {stock === 0 ? (
                    <span className="badge bg-danger bg-opacity-10 text-danger border py-1 px-2 rounded-2" style={{ fontSize: '0.78rem' }}>
                      Tạm hết hàng
                    </span>
                  ) : stock <= (product.lowStockThreshold != null ? product.lowStockThreshold : DEFAULT_LOW_STOCK_THRESHOLD) ? (
                    <span className="badge bg-warning bg-opacity-10 text-warning border py-1 px-2 rounded-2" style={{ fontSize: '0.78rem' }}>
                      Chỉ còn {stock} sản phẩm
                    </span>
                  ) : (
                    <span className="d-inline-flex align-items-center gap-1 fw-semibold" style={{ fontSize: '0.82rem', color: '#059669' }}>
                      <CheckCircle2 size={15} /> Còn hàng ({stock} máy sẵn sàng giao)
                    </span>
                  )}
                </div>

                {/* Hộp Giá Bán Đỏ TMĐT */}
                <div className="p-3 rounded-3 mb-3" style={{ backgroundColor: '#fef2f2', border: '1px solid #fecdd3' }}>
                  <div className="text-secondary mb-1" style={{ fontSize: '0.76rem' }}>Giá bán ưu đãi:</div>
                  <div className="pv-price fs-3" style={{ color: 'var(--color-price)' }}>
                    {stock <= 0 ? 'Liên hệ' : formatDisplayPrice(currentPrice)}
                  </div>
                </div>

                {product.shortDescription && (
                  <p className="text-secondary mb-3" style={{ fontSize: '0.86rem', lineHeight: '1.55' }}>
                    {product.shortDescription}
                  </p>
                )}

                {/* Chọn cấu hình */}
                <div className="mb-3">
                  <span className="d-block text-dark fw-semibold fs-8 mb-2">Phiên bản cấu hình:</span>
                  <div className="d-flex flex-column gap-2">
                    {configurations.map((config) => {
                      const isSelected = selectedConfig === config
                      return (
                        <button
                          key={config}
                          type="button"
                          onClick={() => setSelectedConfig(config)}
                          className="btn text-start p-2 px-3 rounded-3 d-flex align-items-center justify-content-between"
                          style={{
                            backgroundColor: isSelected ? '#eff6ff' : '#ffffff',
                            borderColor: isSelected ? 'var(--accent-primary)' : 'var(--border-color-strong)',
                            borderWidth: '1.5px',
                            borderStyle: 'solid',
                            color: 'var(--text-primary)'
                          }}
                        >
                          <span className="fs-8 fw-semibold">{config}</span>
                          {isSelected && <CheckCircle2 size={15} style={{ color: 'var(--accent-primary)' }} />}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Số lượng */}
                <div className="d-flex align-items-center gap-3 mb-4">
                  <span className="text-dark fw-semibold fs-8">Số lượng:</span>
                  <div className="d-flex align-items-center border rounded-3 bg-white" style={{ overflow: 'hidden', width: '126px', height: '38px', borderColor: 'var(--border-color-strong)' }}>
                    <button
                      type="button"
                      className="btn btn-link text-dark flex-grow-1 h-100 d-flex align-items-center justify-content-center p-0 border-0"
                      onClick={() => handleQtyChange(-1)}
                      disabled={stock === 0}
                    >
                      <Minus size={14} />
                    </button>
                    <input
                      type="text"
                      inputMode="numeric"
                      aria-label="Số lượng sản phẩm"
                      value={quantity}
                      onChange={handleQtyInputChange}
                      onBlur={handleQtyBlur}
                      disabled={stock === 0}
                      className="form-control bg-transparent text-dark fw-bold text-center border-0 shadow-none p-0"
                      style={{ width: '44px', height: '100%' }}
                    />
                    <button
                      type="button"
                      className="btn btn-link text-dark flex-grow-1 h-100 d-flex align-items-center justify-content-center p-0 border-0"
                      onClick={() => handleQtyChange(1)}
                      disabled={stock === 0}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>

                {/* CTA Buttons */}
                <div className="mt-auto d-flex flex-column gap-2">
                  <button
                    type="button"
                    className="btn pv-btn-buy py-3 w-100 d-flex align-items-center justify-content-center gap-2"
                    onClick={handleBuyNow}
                    disabled={stock === 0}
                  >
                    {stock === 0 ? 'TẠM HẾT HÀNG' : 'MUA NGAY · GIAO HÀNG TẬN NƠI'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-primary py-2 w-100 d-flex align-items-center justify-content-center gap-2 fw-semibold"
                    onClick={handleAddToCart}
                    disabled={stock === 0}
                    style={{ borderRadius: '10px' }}
                  >
                    <ShoppingCart size={17} /> Thêm Vào Giỏ Hàng
                  </button>
                </div>
              </div>

              {/* Cột 3: Hộp Chính sách bán hàng NEXUS */}
              <div className="col-12 col-lg-3">
                <div className="p-3 rounded-4 border h-100" style={{ backgroundColor: '#f8fafc', borderColor: 'var(--border-color)' }}>
                  <h3 className="fs-6 fw-bold text-dark mb-3 pb-2 border-bottom display-font">
                    Chính sách bán hàng
                  </h3>
                  <div className="d-flex flex-column gap-3" style={{ fontSize: '0.82rem' }}>
                    <div className="d-flex align-items-start gap-2">
                      <CheckCircle2 size={17} className="flex-shrink-0 mt-1" style={{ color: '#10b981' }} />
                      <div>
                        <strong className="text-dark d-block">Sản phẩm chính hãng 100%</strong>
                        <span className="text-secondary">Nguyên seal, đầy đủ hóa đơn VAT.</span>
                      </div>
                    </div>
                    <div className="d-flex align-items-start gap-2">
                      <ShieldCheck size={17} className="flex-shrink-0 mt-1" style={{ color: 'var(--accent-primary)' }} />
                      <div>
                        <strong className="text-dark d-block">Bảo hành 24 tháng 1 đổi 1</strong>
                        <span className="text-secondary">Hoàn tiền 100% nếu phát hiện hàng giả.</span>
                      </div>
                    </div>
                    <div className="d-flex align-items-start gap-2">
                      <Truck size={17} className="flex-shrink-0 mt-1" style={{ color: 'var(--accent-primary)' }} />
                      <div>
                        <strong className="text-dark d-block">Miễn phí giao hàng toàn quốc</strong>
                        <span className="text-secondary">Áp dụng cho mọi đơn hàng từ 15 triệu đồng.</span>
                      </div>
                    </div>
                    <div className="d-flex align-items-start gap-2">
                      <CreditCard size={17} className="flex-shrink-0 mt-1" style={{ color: 'var(--accent-primary)' }} />
                      <div>
                        <strong className="text-dark d-block">Thanh toán VNPAY QR & COD</strong>
                        <span className="text-secondary">Bảo mật, nhanh chóng, kiểm tra máy trước khi nhận.</span>
                      </div>
                    </div>
                    <div className="d-flex align-items-start gap-2">
                      <Headphones size={17} className="flex-shrink-0 mt-1" style={{ color: 'var(--accent-primary)' }} />
                      <div>
                        <strong className="text-dark d-block">Hỗ trợ kỹ thuật trọn đời</strong>
                        <span className="text-secondary">Cài đặt phần mềm & vệ sinh máy miễn phí.</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Mô tả & Bảng Thông số kỹ thuật */}
          <div className="bg-white rounded-4 border p-3 p-md-4 shadow-sm mb-4 text-start" style={{ borderColor: 'var(--border-color)' }}>
            <div className="d-flex border-bottom mb-3" style={{ borderColor: 'var(--border-color)' }}>
              <span
                className="text-uppercase px-2 pb-2 fs-7 fw-bold text-dark"
                style={{ borderBottom: '2.5px solid var(--accent-primary)' }}
              >
                Thông số kỹ thuật chi tiết
              </span>
            </div>

            {product.description && (
              <p className="text-secondary mb-4" style={{ fontSize: '0.9rem', lineHeight: '1.65' }}>
                {product.description}
              </p>
            )}

            <div className="table-responsive rounded-3 border" style={{ borderColor: 'var(--border-color)' }}>
              <table className="table table-striped table-bordered mb-0">
                <tbody>
                  {Object.entries(product.specs).map(([key, value]) => (
                    <tr key={key}>
                      <td className="fw-semibold text-secondary w-25 bg-light" style={{ fontSize: '0.88rem' }}>{key}</td>
                      <td className="text-dark" style={{ fontSize: '0.88rem' }}>{value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Sản phẩm tương tự */}
          {relatedProducts.length > 0 && (
            <div className="pv-section-card text-start">
              <h2 className="fs-5 text-dark display-font fw-bold mb-3">SẢN PHẨM TƯƠNG TỰ</h2>
              <div className="row g-3">
                {relatedProducts.map((p) => (
                  <div key={p.id} className="col-12 col-sm-6 col-lg-3">
                    <ProductCard
                      product={p}
                      onSelectProduct={onSelectProduct}
                      setCurrentPage={setCurrentPage}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  )
}

export default ProductDetail
