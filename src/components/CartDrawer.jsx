import { useContext, useState, useEffect } from 'react'
import { CartContext } from '../context/CartContext'
import { AuthContext } from '../context/AuthContext'
import { ProductContext } from '../context/ProductContext'
import { apiService, validators } from '../services/api'
import { useToast } from '../context/ToastContext'
import { X, Plus, Minus, Trash2, ShieldCheck, ShoppingBag, ArrowRight, Truck, QrCode, Loader2, ExternalLink } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { motion, AnimatePresence } from 'framer-motion'

const CartItemQuantityInput = ({ quantity, onCommit }) => {
  const [draft, setDraft] = useState(String(quantity))

  useEffect(() => {
    setDraft(String(quantity))
  }, [quantity])

  const commit = () => {
    const parsed = parseInt(draft, 10)
    if (Number.isNaN(parsed) || parsed < 1) {
      if (draft !== '' && parsed < 1) {
        onCommit(1)
      }
      setDraft(String(quantity))
      return
    }
    onCommit(parsed)
  }

  return (
    <input
      type="text"
      inputMode="numeric"
      aria-label="Số lượng trong giỏ"
      value={draft}
      onChange={(e) => setDraft(e.target.value.replace(/\D/g, ''))}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault()
          e.currentTarget.blur()
        }
      }}
      className="form-control bg-transparent text-white fs-7 fw-medium text-center border-0 shadow-none p-0"
      style={{ width: '40px' }}
    />
  )
}

const CartDrawer = ({ isOpen, onClose, setCurrentPage, initialStep = 'cart' }) => {
  const {
    cartItems,
    updateQuantity,
    setItemQuantity,
    removeFromCart,
    cartSubtotal,
    cartShipping,
    cartTotal,
    clearCart
  } = useContext(CartContext)

  const { user } = useContext(AuthContext)
  const { refreshProducts } = useContext(ProductContext)
  const { showToast } = useToast()

  const [checkoutStep, setCheckoutStep] = useState(initialStep) // 'cart', 'checkout', 'success'

  useEffect(() => {
    if (isOpen) {
      setCheckoutStep(initialStep)
    }
  }, [isOpen, initialStep])
  const [formData, setFormData] = useState({ name: '', phone: '', address: '', note: '' })
  const [paymentMethod, setPaymentMethod] = useState('cod') // 'cod', 'vnpay'
  const [isOrdering, setIsOrdering] = useState(false)
  const [placedOrder, setPlacedOrder] = useState(null)

  // Field validation errors
  const [checkoutErrors, setCheckoutErrors] = useState({ name: '', phone: '', address: '' })

  // Auto pre-fill checkout details if user is logged in
  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        phone: user.phone || '',
        address: user.address || '',
        note: ''
      })
    }
  }, [user, isOpen])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    setCheckoutErrors((prev) => ({ ...prev, [name]: '' }))
  }

  const handleOrderSubmit = async (e) => {
    e.preventDefault()
    setCheckoutErrors({ name: '', phone: '', address: '' })

    let hasErr = false
    const infoErrs = { name: '', phone: '', address: '' }

    // Validate delivery fields
    const nameVal = validators.name(formData.name)
    if (nameVal) {
      infoErrs.name = nameVal
      hasErr = true
    }

    const phoneVal = validators.phone(formData.phone)
    if (phoneVal) {
      infoErrs.phone = phoneVal
      hasErr = true
    }

    const addrVal = validators.address(formData.address)
    if (addrVal) {
      infoErrs.address = addrVal
      hasErr = true
    }

    if (hasErr) {
      setCheckoutErrors(infoErrs)
      return
    }

    setIsOrdering(true)

    // Construct checkout payload
    const orderPayload = {
      email: user?.email || 'guest@nexus.com',
      customerName: formData.name,
      phone: formData.phone,
      address: formData.address,
      note: formData.note,
      paymentMethod: paymentMethod,
      items: cartItems.map(item => ({
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        configuration: item.configuration,
        image: item.image
      })),
      total: cartTotal
    }

    try {
      const resultOrder = await apiService.orders.checkout(orderPayload)
      if (refreshProducts) {
        refreshProducts()
      }
      if (resultOrder && resultOrder.paymentUrl) {
        clearCart()
        setPlacedOrder(resultOrder)
        setCheckoutStep('vnpay_qr')
        showToast({ type: 'success', title: 'Đã tạo mã QR VNPAY', message: 'Quét mã QR hoặc nhấn mở cổng VNPAY để hoàn tất thanh toán.' })
        return
      }
      setPlacedOrder(resultOrder)
      setCheckoutStep('success')
    } catch (err) {
      showToast({ type: 'error', title: 'Lỗi đặt hàng', message: err.message || 'Có lỗi xảy ra khi tạo đơn hàng.' })
    } finally {
      setIsOrdering(false)
    }
  }

  const handleSuccessClose = () => {
    clearCart()
    setCheckoutStep('cart')
    setFormData({ name: '', phone: '', address: '', note: '' })
    setPaymentMethod('cod')
    setPlacedOrder(null)
    setCheckoutErrors({ name: '', phone: '', address: '' })
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-end" style={{ zIndex: 1050 }}>
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.7 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="position-absolute top-0 start-0 w-100 h-100 bg-black"
        style={{ cursor: 'pointer' }}
      />

      {/* Slide-out Drawer Panel */}
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="position-relative h-100 glass-panel d-flex flex-column text-white shadow-lg"
        style={{ width: '100%', maxWidth: '480px', backgroundColor: 'var(--bg-secondary)', borderLeft: '1px solid var(--border-color)' }}
      >
        {/* Drawer Header */}
        <div className="p-4 d-flex align-items-center justify-content-between" style={{ borderBottom: '1px solid var(--border-color)' }}>
          <div className="d-flex align-items-center gap-2">
            <ShoppingBag size={20} className="text-danger" />
            <h2 className="fs-5 mb-0 text-uppercase tracking-wider display-font">Giỏ Hàng</h2>
          </div>
          <button className="btn btn-link text-white p-0 border-0" onClick={onClose} aria-label="Đóng giỏ hàng">
            <X size={22} />
          </button>
        </div>

        {/* Step 1: Cart Items Listing */}
        {checkoutStep === 'cart' && (
          <>
            <div className="flex-grow-1 overflow-auto p-4">
              {cartItems.length === 0 ? (
                <div className="h-100 d-flex flex-column align-items-center justify-content-center text-center gap-3">
                  <ShoppingBag size={48} className="text-secondary" />
                  <p className="text-secondary mb-0">Giỏ hàng của bạn đang trống.</p>
                  <button
                    className="btn btn-sm btn-danger glow-btn"
                    onClick={() => { onClose(); setCurrentPage('shop'); }}
                  >
                    Mua sắm ngay
                  </button>
                </div>
              ) : (
                <div className="d-flex flex-column gap-4">
                  {cartItems.map((item) => (
                    <div key={`${item.id}-${item.configuration}`} className="d-flex gap-3 align-items-start pb-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                      <div className="p-2 bg-black rounded" style={{ width: '70px', height: '70px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <img src={item.image} alt={item.name} className="img-fluid" style={{ maxHeight: '100%', objectFit: 'contain' }} />
                      </div>
                      <div className="flex-grow-1">
                        <h3 className="fs-7 text-white fw-semibold mb-1 display-font" style={{ fontSize: '0.9rem' }}>{item.name}</h3>
                        <p className="fs-8 text-danger mb-2" style={{ fontSize: '0.75rem' }}>Cấu hình: {item.configuration}</p>

                        <div className="d-flex align-items-center justify-content-between">
                          {/* Quantity selector */}
                          <div className="d-flex align-items-center border border-secondary rounded" style={{ overflow: 'hidden' }}>
                            <button
                              className="btn btn-sm text-white px-2 py-0 border-0"
                              onClick={() => updateQuantity(item.id, item.configuration, -1)}
                            >
                              <Minus size={12} />
                            </button>
                            <CartItemQuantityInput
                              quantity={item.quantity}
                              onCommit={(qty) => setItemQuantity(item.id, item.configuration, qty)}
                            />
                            <button
                              className="btn btn-sm text-white px-2 py-0 border-0"
                              onClick={() => updateQuantity(item.id, item.configuration, 1)}
                            >
                              <Plus size={12} />
                            </button>
                          </div>

                          {/* Price */}
                          <span className="fs-7 fw-bold display-font">{(item.price * item.quantity).toLocaleString('vi-VN')} ₫</span>
                        </div>
                      </div>

                      {/* Delete button */}
                      <button
                        className="btn btn-link text-secondary hover-red p-0 border-0"
                        onClick={() => removeFromCart(item.id, item.configuration)}
                        title="Xóa sản phẩm"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Cart Footer Summary */}
            {cartItems.length > 0 && (
              <div className="p-4" style={{ backgroundColor: 'rgba(0,0,0,0.2)', borderTop: '1px solid var(--border-color)' }}>
                <div className="d-flex justify-content-between mb-2">
                  <span className="text-secondary fs-7">Tạm tính:</span>
                  <span className="text-white fw-medium display-font">{cartSubtotal.toLocaleString('vi-VN')} ₫</span>
                </div>
                <div className="d-flex justify-content-between mb-2">
                  <span className="text-secondary fs-7">Vận chuyển:</span>
                  <span className="text-white fw-medium display-font">
                    {cartShipping === 0 ? 'Miễn phí' : `${cartShipping.toLocaleString('vi-VN')} ₫`}
                  </span>
                </div>
                {cartShipping > 0 && (
                  <p className="fs-8 text-secondary mb-3" style={{ fontSize: '0.75rem' }}>
                    *Miễn phí vận chuyển cho đơn hàng trên 15.000.000 ₫
                  </p>
                )}
                <div className="h-line w-100 my-3" style={{ borderTop: '1px dashed var(--border-color)' }}></div>
                <div className="d-flex justify-content-between mb-4">
                  <span className="text-white fw-semibold">Tổng thanh toán:</span>
                  <span className="text-danger fw-bold fs-4 display-font">{cartTotal.toLocaleString('vi-VN')} ₫</span>
                </div>

                <button
                  className="btn btn-danger w-100 py-3 glow-btn d-flex align-items-center justify-content-center gap-2"
                  onClick={() => {
                    if (!user) {
                      showToast({ type: 'error', title: 'Yêu cầu đăng nhập', message: 'Vui lòng đăng nhập để tiến hành đặt hàng!' })
                      onClose()
                      setCurrentPage('login')
                      return
                    }
                    setCheckoutStep('checkout')
                  }}
                >
                  Tiến Hành Đặt Hàng <ArrowRight size={16} />
                </button>
              </div>
            )}
          </>
        )}

        {/* Step 2: Checkout Information & Payment Form */}
        {checkoutStep === 'checkout' && (
          <div className="flex-grow-1 overflow-auto p-4 d-flex flex-column">
            <form onSubmit={handleOrderSubmit} className="d-flex flex-column gap-4">

              {/* Shipping info */}
              <div>
                <h3 className="fs-7 text-uppercase tracking-wider mb-3 display-font" style={{ color: 'var(--accent-red)' }}>
                  1. THÔNG TIN GIAO HÀNG
                </h3>
                <div className="d-flex flex-column gap-3">
                  <div>
                    <label className="form-label text-secondary fs-8 mb-1">Họ và Tên người nhận</label>
                    <input
                      type="text"
                      required
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      className={`form-control tech-input py-2 fs-7 w-100 ${checkoutErrors.name ? 'is-invalid border-danger' : ''}`}
                      placeholder="Họ và tên"
                    />
                    {checkoutErrors.name && <span className="text-danger fs-8 mt-1 d-block">{checkoutErrors.name}</span>}
                  </div>
                  <div>
                    <label className="form-label text-secondary fs-8 mb-1">Số Điện Thoại</label>
                    <input
                      type="tel"
                      required
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      className={`form-control tech-input py-2 fs-7 w-100 ${checkoutErrors.phone ? 'is-invalid border-danger' : ''}`}
                      placeholder="Số điện thoại liên hệ"
                    />
                    {checkoutErrors.phone && <span className="text-danger fs-8 mt-1 d-block">{checkoutErrors.phone}</span>}
                  </div>
                  <div>
                    <label className="form-label text-secondary fs-8 mb-1">Địa Chỉ Nhận Hàng</label>
                    <input
                      type="text"
                      required
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      className={`form-control tech-input py-2 fs-7 w-100 ${checkoutErrors.address ? 'is-invalid border-danger' : ''}`}
                      placeholder="Số nhà, tên đường, quận/tỉnh"
                    />
                    {checkoutErrors.address && <span className="text-danger fs-8 mt-1 d-block">{checkoutErrors.address}</span>}
                  </div>
                  <div>
                    <label className="form-label text-secondary fs-8 mb-1">Ghi chú (Tùy chọn)</label>
                    <textarea
                      name="note"
                      value={formData.note}
                      onChange={handleInputChange}
                      rows="2"
                      className="form-control tech-input py-2 fs-7 w-100"
                      placeholder="Lưu ý cho shipper..."
                    />
                  </div>
                </div>
              </div>

              {/* Payment methods */}
              <div>
                <h3 className="fs-7 text-uppercase tracking-wider mb-3 display-font" style={{ color: 'var(--accent-red)' }}>
                  2. PHƯƠNG THỨC THANH TOÁN
                </h3>

                <div className="d-flex flex-column gap-2">
                  {/* Option 1: COD */}
                  <label
                    className={`p-3 rounded border text-start cursor-pointer d-flex flex-column transition-smooth ${paymentMethod === 'cod' ? 'border-danger bg-danger bg-opacity-5' : 'border-secondary'}`}
                    style={{ cursor: 'pointer' }}
                  >
                    <div className="d-flex align-items-center justify-content-between">
                      <div className="d-flex align-items-center gap-2">
                        <input
                          type="radio"
                          name="payment"
                          checked={paymentMethod === 'cod'}
                          onChange={() => setPaymentMethod('cod')}
                          className="form-check-input"
                          style={{ accentColor: 'var(--accent-red)' }}
                        />
                        <span className="fs-7 fw-medium text-white">Thanh toán khi nhận hàng (COD)</span>
                      </div>
                      <Truck size={18} className="text-secondary" />
                    </div>
                    {paymentMethod === 'cod' && (
                      <p className="text-muted fs-8 mt-2 mb-0" style={{ fontSize: '0.75rem' }}>
                        Quý khách sẽ thanh toán tiền mặt trực tiếp cho nhân viên giao hàng sau khi kiểm tra sản phẩm.
                      </p>
                    )}
                  </label>

                  {/* Option 2: VNPAY QR */}
                  <label
                    className={`p-3 rounded border text-start cursor-pointer d-flex flex-column transition-smooth ${paymentMethod === 'vnpay' ? 'border-danger bg-danger bg-opacity-5' : 'border-secondary'}`}
                    style={{ cursor: 'pointer' }}
                  >
                    <div className="d-flex align-items-center justify-content-between">
                      <div className="d-flex align-items-center gap-2">
                        <input
                          type="radio"
                          name="payment"
                          checked={paymentMethod === 'vnpay'}
                          onChange={() => setPaymentMethod('vnpay')}
                          className="form-check-input"
                          style={{ accentColor: 'var(--accent-red)' }}
                        />
                        <span className="fs-7 fw-medium text-white">Thanh toán qua VNPAY QR</span>
                      </div>

                      <div className="d-flex align-items-center gap-2">
                        <QrCode size={18} className="text-secondary" />
                        <span className="fw-bold fs-7 display-font" style={{ letterSpacing: '0.5px' }}>
                          <span className="text-primary">VN</span><span className="text-danger">PAY</span>
                        </span>
                      </div>
                    </div>

                    {paymentMethod === 'vnpay' && (
                      <p className="text-muted fs-8 mt-2 mb-0" style={{ fontSize: '0.75rem' }}>
                        Hệ thống sẽ hiển thị mã QR VNPAY để bạn quét mã thanh toán hoặc mở cổng VNPAY-QR.
                      </p>
                    )}
                  </label>
                </div>
              </div>

              {/* Sticky bottom price and buttons */}
              <div className="mt-4 pt-3 text-start" style={{ borderTop: '1px solid var(--border-color)' }}>
                <div className="d-flex justify-content-between mb-4 align-items-center">
                  <span className="text-white fw-semibold">Tổng thanh toán:</span>
                  <span className="text-danger fw-bold fs-4 display-font">{cartTotal.toLocaleString('vi-VN')} ₫</span>
                </div>

                <div className="d-flex gap-2">
                  <button
                    type="button"
                    className="btn btn-outline-secondary flex-fill py-3 fs-7 text-white"
                    style={{ borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }}
                    onClick={() => setCheckoutStep('cart')}
                  >
                    Quay Lại
                  </button>
                  <button
                    type="submit"
                    disabled={isOrdering}
                    className="btn btn-danger flex-fill py-3 glow-btn fs-7 d-flex align-items-center justify-content-center gap-2"
                  >
                    {isOrdering ? (
                      <Loader2 size={16} className="spinner-border spinner-border-sm border-0" />
                    ) : (
                      'Xác Nhận Mua'
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>
        )}

        {/* Step 2.5: VNPAY QR Code Payment */}
        {checkoutStep === 'vnpay_qr' && placedOrder && placedOrder.paymentUrl && (
          <div className="flex-grow-1 overflow-auto p-4 d-flex flex-column align-items-center justify-content-center text-center gap-3">
            <div className="d-flex align-items-center gap-2">
              <QrCode size={22} className="text-danger" />
              <h3 className="fs-5 text-white mb-0 display-font">QUÉT MÃ QR VNPAY</h3>
            </div>
            <p className="text-secondary fs-8 mb-0" style={{ maxWidth: '340px' }}>
              Quét mã QR bên dưới bằng điện thoại hoặc ứng dụng hỗ trợ để mở trang thanh toán VNPAY-QR cho đơn hàng <span className="text-white fw-bold">#{placedOrder.id || placedOrder.orderId}</span>.
            </p>

            <div className="p-3 bg-white rounded shadow-sm d-inline-flex align-items-center justify-content-center">
              <QRCodeSVG
                value={placedOrder.paymentUrl}
                size={210}
                level="M"
                includeMargin
              />
            </div>

            <div className="w-100 p-3 rounded bg-black text-start" style={{ border: '1px solid var(--border-color)', fontSize: '0.85rem' }}>
              <div className="d-flex justify-content-between mb-1">
                <span className="text-secondary">Mã đơn hàng:</span>
                <span className="text-white fw-bold display-font">#{placedOrder.id || placedOrder.orderId}</span>
              </div>
              <div className="d-flex justify-content-between mb-1">
                <span className="text-secondary">Số tiền thanh toán:</span>
                <span className="text-danger fw-bold display-font">{(placedOrder.total || 0).toLocaleString('vi-VN')} ₫</span>
              </div>
              <p className="text-muted mb-0 mt-2" style={{ fontSize: '0.75rem' }}>
                * Giao dịch VNPAY có hiệu lực trong vòng 15 phút kể từ lúc khởi tạo.
              </p>
            </div>

            <div className="w-100 d-flex flex-column gap-2 mt-1">
              <button
                type="button"
                className="btn btn-danger w-100 py-3 glow-btn d-flex align-items-center justify-content-center gap-2 fw-bold"
                onClick={() => {
                  window.location.href = placedOrder.paymentUrl
                }}
              >
                <ExternalLink size={16} /> Mở Cổng Thanh Toán VNPAY-QR
              </button>
              <button
                type="button"
                className="btn btn-outline-secondary w-100 py-2 fs-7 text-white"
                style={{ borderColor: 'var(--border-color)' }}
                onClick={() => {
                  handleSuccessClose()
                  if (setCurrentPage) setCurrentPage('profile')
                }}
              >
                Đóng & Xem Đơn Hàng
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Success Confirmation Receipt Page */}
        {checkoutStep === 'success' && placedOrder && (
          <div className="flex-grow-1 p-4 d-flex flex-column align-items-center justify-content-center text-center gap-4">
            <div className="p-3 bg-danger rounded-circle bg-opacity-10 d-inline-flex" style={{ color: 'var(--accent-red)' }}>
              <ShieldCheck size={64} className="pulse-glow-element" />
            </div>
            <div>
              <h3 className="fs-4 text-white mb-2 display-font">ĐẶT HÀNG THÀNH CÔNG!</h3>
              <p className="text-secondary fs-7">
                Cảm ơn bạn đã mua sắm tại NEXUS Tech. Đơn hàng của bạn đang được xử lý.
              </p>
            </div>

            {/* Receipt details */}
            <div className="w-100 text-start p-3 rounded bg-black" style={{ border: '1px solid var(--border-color)', fontSize: '0.85rem' }}>
              <p className="text-danger fw-semibold mb-2 uppercase tracking-widest">HÓA ĐƠN ĐƠN HÀNG</p>
              <p className="text-secondary mb-1">Mã đơn: <span className="text-white fw-bold display-font">#{placedOrder.id}</span></p>
              <p className="text-secondary mb-1">Khách hàng: <span className="text-white fw-medium">{placedOrder.customerName}</span></p>
              <p className="text-secondary mb-1">Số điện thoại: <span className="text-white fw-medium">{placedOrder.phone}</span></p>
              <p className="text-secondary mb-1">Giao tới: <span className="text-white fw-medium">{placedOrder.address}</span></p>
              <p className="text-secondary mb-1">Phương thức: <span className="text-white fw-medium text-capitalize">{placedOrder.paymentMethod}</span></p>
              <div className="h-line w-100 my-2" style={{ borderTop: '1px dashed var(--border-color)' }}></div>
              <p className="text-secondary mb-1">
                Tổng cộng: <span className="text-danger fw-bold display-font fs-6">{placedOrder.total.toLocaleString('vi-VN')} ₫</span>
              </p>
              <p className="text-muted mb-0 fs-8 text-center mt-2" style={{ fontSize: '0.75rem' }}>
                Hóa đơn ảo được lưu trong Lịch sử mua hàng của bạn.
              </p>
            </div>

            <button
              className="btn btn-danger w-100 py-3 glow-btn"
              onClick={handleSuccessClose}
            >
              Tiếp tục Mua sắm
            </button>
          </div>
        )}
      </motion.div>
    </div>
  )
}

export default CartDrawer
