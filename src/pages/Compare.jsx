import { useEffect, useState, useContext } from 'react';
import { ProductContext, formatDisplayPrice } from '../context/ProductContext';
import { CartContext } from '../context/CartContext';
import { apiService } from '../services/api';
import { motion } from 'framer-motion';
import {
  Check,
  X,
  GitCompare,
  Sparkles,
  Award,
  CheckCircle2,
  AlertCircle,
  ShoppingCart,
  Eye,
  Loader2
} from 'lucide-react';
import SEO from '../components/SEO';

const USAGE_OPTIONS = [
  { id: 'general', label: 'Tổng quan & Cân bằng' },
  { id: 'office', label: 'Văn phòng & Học tập' },
  { id: 'gaming', label: 'Gaming & Esports' },
  { id: 'design', label: 'Đồ họa / Video / AI' },
  { id: 'portable', label: 'Mỏng nhẹ & Pin lâu' }
];

const Compare = ({ setCurrentPage }) => {
  const { products, compareItems, toggleCompare, clearCompare } = useContext(ProductContext);
  const { addToCart } = useContext(CartContext);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [usageNeed, setUsageNeed] = useState('general');
  const [customPrompt, setCustomPrompt] = useState('');
  const [aiAdvice, setAiAdvice] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const maxCompare = 2;

  useEffect(() => {
    // Đồng bộ danh sách sản phẩm so sánh từ context toàn cục
    setSelectedProducts(compareItems);
    setAiAdvice(null);
    setAiError('');

    // Cập nhật URL hash để đồng bộ với các sản phẩm đang so sánh
    if (window.location.hash.startsWith('#compare')) {
      const ids = compareItems.map(p => p.id).join(',');
      if (ids) {
        window.location.hash = `#compare?ids=${ids}`;
      } else {
        window.location.hash = `#compare`;
      }
    }
  }, [compareItems]);

  const handleAskAi = async (overrideNeed) => {
    if (selectedProducts.length < 2) return;
    const activeNeed = typeof overrideNeed === 'string' ? overrideNeed : usageNeed;
    setAiLoading(true);
    setAiError('');
    try {
      const ids = selectedProducts.map(p => Number(p.id));
      const data = await apiService.products.getAiCompareAdvice(ids, activeNeed, customPrompt);
      setAiAdvice(data);
    } catch (err) {
      setAiError(err.message || 'Không thể phân tích so sánh lúc này. Vui lòng thử lại.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleViewProductDetail = (prod) => {
    if (!prod) return;
    const slugOrId = prod.slug || String(prod.id);
    window.location.hash = `product/${slugOrId}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddProductSelect = (id) => {
    const prod = products.find(p => String(p.id) === String(id));
    if (prod) {
      toggleCompare(prod);
    }
  };

  const handleRemoveProduct = (prod) => {
    toggleCompare(prod);
  };

  // Render từng thuộc tính và highlight sự khác biệt
  const renderValue = (product, key) => {
    const val = product.specs[key] ?? '-';
    // Kiểm tra xem tất cả các sản phẩm đang so sánh có cùng giá trị cho thuộc tính này không
    const othersSame = selectedProducts.every(p => (p.specs[key] ?? '-') === val);

    return (
      <td
        style={{
          fontSize: '0.875rem',
          backgroundColor: !othersSame ? 'rgba(79, 70, 229, 0.05)' : 'transparent',
          color: !othersSame ? 'var(--accent-primary)' : 'var(--text-secondary)',
          fontWeight: !othersSame ? '600' : 'normal',
          borderLeft: !othersSame ? '3px solid var(--accent-primary)' : '1px solid var(--border-color)',
          transition: 'var(--transition-fast)'
        }}
      >
        <div className="d-flex align-items-center justify-content-between gap-2">
          <span>{val}</span>
          {!othersSame && selectedProducts.length > 1 && (
            <span
              className="badge px-2 py-1 flex-shrink-0"
              style={{
                fontSize: '0.65rem',
                backgroundColor: 'var(--accent-red)',
                color: '#ffffff',
                borderRadius: '4px',
                fontWeight: '700'
              }}
            >
              Khác biệt
            </span>
          )}
        </div>
      </td>
    );
  };

  // Nếu chưa đủ 2 sản phẩm so sánh
  if (selectedProducts.length < 2) {
    return (
      <>
        <SEO title="So Sánh Laptop" description="So sánh chi tiết thông số kỹ thuật giữa các dòng laptop." />
        <div className="container py-5 px-4 px-md-5 text-center text-dark">
          <div className="d-flex flex-column align-items-center gap-3 mb-5">
            <div className="p-3 bg-primary bg-opacity-10 rounded-circle text-primary" style={{ color: 'var(--accent-red)' }}>
              <GitCompare size={48} />
            </div>
            <h1 className="fs-2 fw-bold display-font text-dark">So Sánh Laptop</h1>
            <p className="text-secondary max-w-400">
              Vui lòng chọn 2 sản phẩm laptop để so sánh chi tiết cấu hình, bộ nhớ, card đồ họa và mức giá.
            </p>
          </div>

          <div className="row g-4 justify-content-center mb-5">
            {[...Array(maxCompare)].map((_, idx) => (
              <div key={idx} className="col-12 col-md-5">
                <div
                  className="glass-panel p-4 rounded-4 text-center d-flex flex-column align-items-center justify-content-center border"
                  style={{ minHeight: '300px', backgroundColor: '#ffffff', borderColor: 'var(--border-color)' }}
                >
                  {selectedProducts[idx] ? (
                    <div className="d-flex flex-column align-items-center w-100">
                      <div className="p-3 bg-light rounded-3 mb-3 d-flex align-items-center justify-content-center" style={{ width: '120px', height: '120px' }}>
                        <img src={selectedProducts[idx].image} alt={selectedProducts[idx].name} className="img-fluid object-fit-contain h-100" />
                      </div>
                      <h3 className="fs-6 fw-bold text-dark text-truncate w-100 px-3 mb-2">{selectedProducts[idx].name}</h3>
                      <span className="text-danger fw-bold display-font mb-3">{formatDisplayPrice(selectedProducts[idx].price, selectedProducts[idx].displayPrice)}</span>
                      <button className="btn btn-outline-danger btn-sm" onClick={() => handleRemoveProduct(selectedProducts[idx])} style={{ borderRadius: '6px' }}>
                        Xóa khỏi so sánh
                      </button>
                    </div>
                  ) : (
                    <div className="w-100 px-3">
                      <div className="p-3 bg-light rounded-circle mb-3 d-inline-flex text-secondary" style={{ width: '60px', height: '60px', alignItems: 'center', justifyContent: 'center' }}>
                        +
                      </div>
                      <h3 className="fs-6 fw-bold text-secondary mb-3">Chọn laptop so sánh</h3>
                      <select
                        className="form-select bg-white text-dark border-secondary fs-7"
                        onChange={(e) => handleAddProductSelect(e.target.value)}
                        defaultValue=""
                        style={{ height: '42px', borderRadius: '8px' }}
                      >
                        <option value="" disabled>-- Chọn sản phẩm --</option>
                        {products
                          .filter(p => !selectedProducts.some(sp => sp.id === p.id))
                          .map(p => (
                            <option key={p.id} value={p.id}>{p.name}</option>
                          ))}
                      </select>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="d-flex justify-content-center gap-3">
            <button className="btn btn-outline-secondary outline-btn" onClick={() => setCurrentPage('shop')}>Quay lại cửa hàng</button>
          </div>
        </div>
      </>
    );
  }

  // Thu thập tất cả các spec keys có trong các sản phẩm so sánh
  const allKeys = Array.from(
    new Set(selectedProducts.flatMap(p => Object.keys(p.specs)))
  );

  return (
    <>
      <SEO title="So Sánh Laptop | NEXUS Tech" description="So sánh chi tiết cấu hình thông số kỹ thuật 2 dòng laptop." />
      <motion.div
        className="container py-5 px-4 px-md-5 text-start"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
          <div>
            <span className="text-danger text-uppercase fw-bold tracking-widest fs-8 mb-2 d-block" style={{ letterSpacing: '0.15em', fontSize: '0.75rem', color: 'var(--accent-red)' }}>
              ĐỐI CHIẾU CẤU HÌNH
            </span>
            <h2 className="fs-2 display-font text-dark mb-0">So Sánh Sản Phẩm</h2>
          </div>
          <button className="btn btn-outline-danger" onClick={clearCompare} style={{ borderRadius: '6px' }}>
            Xóa so sánh
          </button>
        </div>

        {/* Trợ lý AI Tư vấn Chọn Mua */}
        <div
          className="rounded-4 border shadow-sm p-4 mb-4"
          style={{
            background: 'linear-gradient(135deg, #ffffff 0%, #f5f3ff 100%)',
            borderColor: 'rgba(79, 70, 229, 0.25)'
          }}
        >
          <div className="d-flex align-items-start justify-content-between flex-wrap gap-3 mb-3">
            <div className="d-flex align-items-center gap-3">
              <div
                className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                style={{
                  width: '44px',
                  height: '44px',
                  background: 'var(--accent-gradient)',
                  color: '#ffffff'
                }}
              >
                <Sparkles size={22} />
              </div>
              <div>
                <h3 className="fs-5 fw-bold text-dark mb-1 d-flex align-items-center gap-2">
                  Trợ lý AI Tư vấn Chọn Mua
                  <span
                    className="badge"
                    style={{
                      fontSize: '0.68rem',
                      backgroundColor: 'var(--accent-soft)',
                      color: 'var(--accent-primary)'
                    }}
                  >
                    AI Advisor
                  </span>
                </h3>
                <p className="text-secondary mb-0" style={{ fontSize: '0.85rem' }}>
                  Chọn nhu cầu sử dụng của bạn để AI phân tích thông số kỹ thuật và gợi ý mẫu laptop đáng mua nhất.
                </p>
              </div>
            </div>
          </div>

          {/* Chọn nhu cầu nhanh */}
          <div className="d-flex flex-wrap gap-2 mb-3">
            {USAGE_OPTIONS.map(opt => {
              const active = usageNeed === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setUsageNeed(opt.id)}
                  className="btn btn-sm"
                  style={{
                    borderRadius: '999px',
                    padding: '6px 14px',
                    fontSize: '0.82rem',
                    fontWeight: active ? '600' : '500',
                    backgroundColor: active ? '#4f46e5' : '#ffffff',
                    color: active ? '#ffffff' : '#334155',
                    border: active ? '1px solid #4f46e5' : '1px solid #cbd5e1',
                    transition: 'all 0.2s ease'
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {/* Yêu cầu bổ sung + nút phân tích */}
          <div className="row g-2 align-items-center">
            <div className="col-12 col-md-8">
              <input
                type="text"
                className="form-control bg-white text-dark"
                placeholder="Yêu cầu thêm (không bắt buộc): VD ngân sách dưới 25 triệu, ưu tiên pin lâu, hay mang đi học..."
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleAskAi(); }}
                style={{ height: '42px', fontSize: '0.875rem', borderRadius: '10px' }}
              />
            </div>
            <div className="col-12 col-md-4">
              <button
                type="button"
                className="btn w-100 fw-semibold d-flex align-items-center justify-content-center gap-2 nx-btn-primary"
                disabled={aiLoading}
                onClick={() => handleAskAi()}
                style={{
                  height: '42px',
                  borderRadius: '10px',
                  fontSize: '0.875rem'
                }}
              >
                {aiLoading ? (
                  <>
                    <Loader2 size={16} className="spin" /> Đang phân tích bằng AI...
                  </>
                ) : (
                  <>
                    <Sparkles size={16} /> Phân tích & Gợi ý chọn mua
                  </>
                )}
              </button>
            </div>
          </div>

          {aiError && (
            <div className="alert alert-danger d-flex align-items-center gap-2 mt-3 mb-0 py-2" style={{ fontSize: '0.85rem' }}>
              <AlertCircle size={16} /> {aiError}
            </div>
          )}

          {/* Kết quả tư vấn từ AI */}
          {aiAdvice && (() => {
            const winnerProduct = selectedProducts.find(p => String(p.id) === String(aiAdvice.recommendedProductId)) || selectedProducts[0];
            return (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className="mt-4 pt-3 border-top"
              >
                {/* Thẻ sản phẩm AI đề xuất */}
                <div
                  className="p-3 rounded-3 mb-3 d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3"
                  style={{
                    backgroundColor: 'rgba(79, 70, 229, 0.06)',
                    border: '1px solid rgba(79, 70, 229, 0.25)'
                  }}
                >
                  <div className="d-flex align-items-center gap-3">
                    {winnerProduct && (
                      <div className="p-1 bg-white rounded border flex-shrink-0 d-flex align-items-center justify-content-center" style={{ width: '64px', height: '64px' }}>
                        <img src={winnerProduct.image} alt={winnerProduct.name} className="img-fluid object-fit-contain h-100" />
                      </div>
                    )}
                    <div>
                      <div className="d-flex align-items-center gap-2 mb-1 flex-wrap">
                        <span className="badge bg-primary d-inline-flex align-items-center gap-1" style={{ fontSize: '0.72rem' }}>
                          <Award size={13} /> AI Đề Xuất Tốt Nhất
                        </span>
                        <span className="text-muted" style={{ fontSize: '0.75rem' }}>
                          {aiAdvice.source === 'GEMINI_AI' ? 'Powered by Google Gemini AI' : 'Phân tích thông minh NEXUS AI'}
                        </span>
                      </div>
                      <div className="fw-bold text-dark fs-6">{aiAdvice.recommendedProductName}</div>
                      {winnerProduct && (
                        <div className="text-danger fw-bold display-font" style={{ fontSize: '0.9rem' }}>
                          {formatDisplayPrice(winnerProduct.price, winnerProduct.displayPrice)}
                        </div>
                      )}
                      <p className="text-dark mb-0 mt-1" style={{ fontSize: '0.85rem' }}>{aiAdvice.verdict}</p>
                    </div>
                  </div>
                  {winnerProduct && (
                    <div className="d-flex gap-2 flex-shrink-0">
                      <button
                        type="button"
                        className="btn btn-outline-primary btn-sm d-inline-flex align-items-center gap-1"
                        onClick={() => handleViewProductDetail(winnerProduct)}
                        style={{ borderRadius: '6px' }}
                      >
                        <Eye size={14} /> Xem chi tiết
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm d-inline-flex align-items-center gap-1"
                        onClick={() => addToCart(winnerProduct, 1)}
                        style={{ borderRadius: '6px' }}
                      >
                        <ShoppingCart size={14} /> Chọn mua ngay
                      </button>
                    </div>
                  )}
                </div>

                {/* Tóm tắt */}
                <p className="text-secondary mb-3" style={{ fontSize: '0.875rem', lineHeight: '1.5' }}>
                  <strong className="text-dark">Nhận xét tổng quan:</strong> {aiAdvice.summary}
                </p>

                {/* Phân tích chi tiết từng máy */}
                {Array.isArray(aiAdvice.insights) && aiAdvice.insights.length > 0 && (
                  <div className="row g-3">
                    {aiAdvice.insights.map((item) => {
                      const isWinner = String(item.productId) === String(aiAdvice.recommendedProductId);
                      return (
                        <div key={item.productId} className="col-12 col-md-6">
                          <div
                            className="p-3 rounded-3 h-100 bg-white border"
                            style={{
                              borderColor: isWinner ? '#4f46e5' : '#e2e8f0',
                              boxShadow: isWinner ? '0 4px 14px rgba(79, 70, 229, 0.1)' : 'none'
                            }}
                          >
                            <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                              <h4 className="fs-6 fw-bold text-dark mb-0" style={{ lineHeight: '1.35' }}>
                                {item.productName}
                              </h4>
                              <span
                                className={`badge flex-shrink-0 ${isWinner ? 'bg-primary' : 'bg-secondary'}`}
                                style={{ fontSize: '0.78rem' }}
                              >
                                {item.score}/100
                              </span>
                            </div>

                            <div className="progress mb-3" style={{ height: '6px', backgroundColor: '#e2e8f0' }}>
                              <div
                                className="progress-bar"
                                role="progressbar"
                                style={{
                                  width: `${Math.min(100, Math.max(0, item.score || 0))}%`,
                                  backgroundColor: isWinner ? '#4f46e5' : '#64748b'
                                }}
                              />
                            </div>

                            {Array.isArray(item.pros) && item.pros.length > 0 && (
                              <div className="mb-2">
                                <div className="fw-semibold text-success mb-1" style={{ fontSize: '0.8rem' }}>Điểm mạnh</div>
                                <ul className="list-unstyled mb-0 d-flex flex-column gap-1">
                                  {item.pros.map((pro, i) => (
                                    <li key={i} className="d-flex align-items-start gap-2 text-dark" style={{ fontSize: '0.82rem' }}>
                                      <CheckCircle2 size={14} className="text-success flex-shrink-0 mt-1" />
                                      <span>{pro}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}

                            {Array.isArray(item.cons) && item.cons.length > 0 && (
                              <div className="mb-2">
                                <div className="fw-semibold text-warning-emphasis mb-1" style={{ fontSize: '0.8rem' }}>Điểm cần lưu ý</div>
                                <ul className="list-unstyled mb-0 d-flex flex-column gap-1">
                                  {item.cons.map((con, i) => (
                                    <li key={i} className="d-flex align-items-start gap-2 text-secondary" style={{ fontSize: '0.82rem' }}>
                                      <AlertCircle size={14} className="text-warning flex-shrink-0 mt-1" />
                                      <span>{con}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}

                            {item.bestFor && (
                              <div className="mt-2 pt-2 border-top text-secondary" style={{ fontSize: '0.8rem' }}>
                                <strong className="text-dark">Phù hợp nhất với:</strong> {item.bestFor}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </motion.div>
            );
          })()}
        </div>

        <div className="table-responsive rounded-4 border shadow-sm" style={{ backgroundColor: '#ffffff', borderColor: 'var(--border-color)' }}>
          <table className="table table-striped table-bordered mb-0 align-middle">
            <thead>
              <tr style={{ backgroundColor: '#f8fafc' }}>
                <th className="text-dark fw-bold py-3" style={{ width: '20%', fontSize: '0.9rem' }}>Thông số kỹ thuật</th>
                {selectedProducts.map(p => (
                  <th key={p.id} className="text-dark py-3 position-relative" style={{ width: '40%', paddingRight: '40px' }}>
                    <div className="d-flex gap-3 align-items-center text-start">
                      <div className="p-1 rounded bg-light border d-flex align-items-center justify-content-center flex-shrink-0" style={{ width: '50px', height: '50px' }}>
                        <img src={p.image} alt={p.name} className="img-fluid object-fit-contain h-100" />
                      </div>
                      <div className="flex-grow-1 min-w-0">
                        <div className="fw-bold text-truncate-2 text-dark fs-7" style={{ maxWidth: '280px', fontSize: '0.85rem', lineHeight: '1.3' }}>{p.name}</div>
                        <div className="text-danger fw-bold fs-7 display-font mt-1">{formatDisplayPrice(p.price, p.displayPrice)}</div>
                      </div>
                    </div>
                    <button
                      className="btn btn-sm btn-link p-1 text-secondary hover-red border-0 position-absolute"
                      style={{ top: '10px', right: '10px', zIndex: 10 }}
                      onClick={() => handleRemoveProduct(p)}
                      title="Xóa khỏi so sánh"
                    >
                      <X size={16} />
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {/* So sánh giá bán */}
              <tr>
                <td className="fw-semibold text-secondary" style={{ fontSize: '0.875rem' }}>Giá bán lẻ</td>
                {selectedProducts.map(p => {
                  const val = formatDisplayPrice(p.price, p.displayPrice);
                  const pricesSame = selectedProducts.every(item => item.price === p.price);
                  return (
                    <td
                      key={p.id}
                      style={{
                        fontSize: '0.875rem',
                        backgroundColor: !pricesSame ? 'rgba(79, 70, 229, 0.05)' : 'transparent',
                        color: 'var(--accent-primary)',
                        fontWeight: '700',
                        borderLeft: !pricesSame ? '3px solid var(--accent-primary)' : '1px solid var(--border-color)'
                      }}
                    >
                      <div className="d-flex align-items-center justify-content-between">
                        <span>{val}</span>
                        {!pricesSame && (
                          <span className="badge px-2 py-1" style={{ fontSize: '0.65rem', backgroundColor: 'var(--accent-red)', color: '#ffffff', borderRadius: '4px' }}>
                            Giá khác biệt
                          </span>
                        )}
                      </div>
                    </td>
                  );
                })}
              </tr>

              {/* So sánh thương hiệu */}
              <tr>
                <td className="fw-semibold text-secondary" style={{ fontSize: '0.875rem' }}>Thương hiệu</td>
                {selectedProducts.map(p => {
                  const val = p.brand || 'NEXUS';
                  const brandsSame = selectedProducts.every(item => (item.brand || 'NEXUS') === val);
                  return (
                    <td
                      key={p.id}
                      style={{
                        fontSize: '0.875rem',
                        backgroundColor: !brandsSame ? 'rgba(79, 70, 229, 0.05)' : 'transparent',
                        color: !brandsSame ? 'var(--accent-primary)' : 'var(--text-secondary)',
                        fontWeight: !brandsSame ? '600' : 'normal',
                        borderLeft: !brandsSame ? '3px solid var(--accent-primary)' : '1px solid var(--border-color)',
                        transition: 'var(--transition-fast)'
                      }}
                    >
                      <div className="d-flex align-items-center justify-content-between">
                        <span>{val}</span>
                        {!brandsSame && (
                          <span className="badge px-2 py-1" style={{ fontSize: '0.65rem', backgroundColor: 'var(--accent-red)', color: '#ffffff', borderRadius: '4px' }}>
                            Khác biệt
                          </span>
                        )}
                      </div>
                    </td>
                  );
                })}
              </tr>

              {/* Các thông số specs kỹ thuật */}
              {allKeys.map(key => {
                const vals = selectedProducts.map(p => p.specs[key] ?? '-');
                const othersSame = vals.every(v => v === vals[0]);
                return (
                  <tr key={key}>
                    <td
                      className="fw-semibold text-secondary"
                      style={{
                        fontSize: '0.875rem',
                        color: !othersSame ? 'var(--text-primary)' : 'var(--text-secondary)',
                        backgroundColor: !othersSame ? '#f8fafc' : 'transparent'
                      }}
                    >
                      {key}
                    </td>
                    {selectedProducts.map(p => renderValue(p, key))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-5 d-flex gap-3">
          <button className="btn btn-outline-secondary outline-btn" onClick={() => setCurrentPage('shop')}>Quay lại cửa hàng</button>
          <button className="btn btn-danger glow-btn" onClick={() => setCurrentPage('home')}>Về trang chủ</button>
        </div>
      </motion.div>
    </>
  );
};

export default Compare;
