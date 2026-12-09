import { useEffect, useState, useContext, useMemo } from 'react';
import { ProductContext, formatDisplayPrice } from '../context/ProductContext';
import { motion } from 'framer-motion';
import {
  X,
  GitCompare,
  Search,
  SlidersHorizontal
} from 'lucide-react';
import SEO from '../components/SEO';

const Compare = ({ setCurrentPage }) => {
  const { products, compareItems, toggleCompare, clearCompare } = useContext(ProductContext);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [pickerQueries, setPickerQueries] = useState(['', '']);
  const [onlyDifferences, setOnlyDifferences] = useState(false);
  const maxCompare = 2;

  useEffect(() => {
    setSelectedProducts(compareItems);

    if (window.location.hash.startsWith('#compare')) {
      const ids = compareItems.map(p => p.id).join(',');
      if (ids) {
        window.location.hash = `#compare?ids=${ids}`;
      } else {
        window.location.hash = `#compare`;
      }
    }
  }, [compareItems]);

  const handleAddProductSelect = (prod) => {
    if (prod) {
      toggleCompare(prod);
    }
  };

  const handleRemoveProduct = (prod) => {
    toggleCompare(prod);
  };

  const getFilteredPickerList = (slotIdx) => {
    const q = (pickerQueries[slotIdx] || '').trim().toLowerCase();
    const available = products.filter(p => !selectedProducts.some(sp => sp.id === p.id));
    if (!q) return available.slice(0, 25);
    return available
      .filter(p => {
        const hay = `${p.name || ''} ${p.brand || ''} ${p.cpuTechnology || ''} ${p.gpuCard || ''} ${p.ram || ''}`.toLowerCase();
        return hay.includes(q);
      })
      .slice(0, 25);
  };

  const renderValue = (product, key) => {
    const val = product.specs[key] ?? '-';
    const othersSame = selectedProducts.every(p => (p.specs[key] ?? '-') === val);

    return (
      <td
        key={`${product.id}-${key}`}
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

  const allKeys = useMemo(
    () => Array.from(new Set(selectedProducts.flatMap(p => Object.keys(p.specs)))),
    [selectedProducts]
  );

  const visibleSpecKeys = useMemo(() => {
    if (!onlyDifferences) return allKeys;
    return allKeys.filter(key => {
      const vals = selectedProducts.map(p => p.specs[key] ?? '-');
      return !vals.every(v => v === vals[0]);
    });
  }, [allKeys, onlyDifferences, selectedProducts]);

  const pricesDiff = selectedProducts.length >= 2 && !selectedProducts.every(item => item.price === selectedProducts[0].price);
  const brandsDiff = selectedProducts.length >= 2 && !selectedProducts.every(item => (item.brand || 'NEXUS') === (selectedProducts[0].brand || 'NEXUS'));
  const totalDiffCount = useMemo(() => {
    if (selectedProducts.length < 2) return 0;
    const specDiffs = allKeys.filter(key => {
      const vals = selectedProducts.map(p => p.specs[key] ?? '-');
      return !vals.every(v => v === vals[0]);
    }).length;
    return specDiffs + (pricesDiff ? 1 : 0) + (brandsDiff ? 1 : 0);
  }, [allKeys, selectedProducts, pricesDiff, brandsDiff]);

  if (selectedProducts.length < 2) {
    return (
      <>
        <SEO title="So Sánh Laptop | NEXUS Tech" description="Tìm kiếm và chọn 2 laptop để đối chiếu chi tiết 36 thông số kỹ thuật." />
        <div className="container py-5 px-3 px-md-5 text-center text-dark">
          <div className="d-flex flex-column align-items-center gap-2 mb-4">
            <div className="p-3 bg-primary bg-opacity-10 rounded-circle" style={{ color: 'var(--accent-primary)' }}>
              <GitCompare size={42} />
            </div>
            <h1 className="fs-2 fw-bold display-font text-dark mb-1">So Sánh Thông Số Laptop</h1>
            <p className="text-secondary mb-0" style={{ maxWidth: '520px', fontSize: '0.92rem' }}>
              Tìm kiếm và chọn 2 mẫu laptop để đối chiếu trực quan toàn bộ cấu hình CPU, GPU, RAM, ổ cứng, màn hình, pin và giá bán.
            </p>
          </div>

          <div className="row g-4 justify-content-center mb-4">
            {[...Array(maxCompare)].map((_, idx) => {
              const chosen = selectedProducts[idx];
              const pickerItems = getFilteredPickerList(idx);
              return (
                <div key={idx} className="col-12 col-md-6 col-lg-5">
                  <div
                    className="p-4 rounded-4 text-center d-flex flex-column align-items-center justify-content-center border bg-white shadow-sm h-100"
                    style={{ minHeight: '380px', borderColor: 'var(--border-color)' }}
                  >
                    {chosen ? (
                      <div className="d-flex flex-column align-items-center w-100">
                        <span className="badge bg-primary bg-opacity-10 text-primary mb-3 px-3 py-1">
                          Máy {idx === 0 ? 'A' : 'B'} đã chọn
                        </span>
                        <div className="p-3 bg-light rounded-3 mb-3 d-flex align-items-center justify-content-center" style={{ width: '130px', height: '130px' }}>
                          <img src={chosen.image} alt={chosen.name} className="img-fluid object-fit-contain h-100" />
                        </div>
                        <h3 className="fs-6 fw-bold text-dark px-2 mb-2" style={{ lineHeight: '1.4' }}>{chosen.name}</h3>
                        <span className="text-danger fw-bold display-font mb-3">{formatDisplayPrice(chosen.price, chosen.displayPrice)}</span>
                        <button className="btn btn-outline-danger btn-sm" onClick={() => handleRemoveProduct(chosen)} style={{ borderRadius: '8px' }}>
                          Đổi máy khác
                        </button>
                      </div>
                    ) : (
                      <div className="w-100 text-start d-flex flex-column h-100">
                        <div className="d-flex align-items-center justify-content-between mb-2">
                          <h3 className="fs-6 fw-bold text-dark mb-0">Chọn Laptop {idx === 0 ? 'thứ nhất' : 'thứ hai'}</h3>
                          <span className="text-muted" style={{ fontSize: '0.75rem' }}>{products.length} mẫu</span>
                        </div>

                        <div className="position-relative mb-3">
                          <Search size={15} className="position-absolute text-secondary" style={{ left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
                          <input
                            type="text"
                            className="form-control bg-light text-dark border"
                            placeholder="Tìm tên máy, hãng, CPU, GPU, RAM..."
                            value={pickerQueries[idx]}
                            onChange={(e) => {
                              const val = e.target.value;
                              setPickerQueries(prev => prev.map((q, i) => (i === idx ? val : q)));
                            }}
                            style={{ paddingLeft: '36px', height: '40px', fontSize: '0.85rem', borderRadius: '10px' }}
                          />
                        </div>

                        <div className="d-flex flex-column gap-2 overflow-auto pe-1" style={{ maxHeight: '255px' }}>
                          {pickerItems.length === 0 ? (
                            <div className="text-center text-secondary py-4" style={{ fontSize: '0.84rem' }}>
                              Không tìm thấy laptop khớp từ khóa.
                            </div>
                          ) : (
                            pickerItems.map(p => (
                              <button
                                key={p.id}
                                type="button"
                                onClick={() => handleAddProductSelect(p)}
                                className="btn text-start p-2 rounded-3 border bg-white d-flex align-items-center gap-2 hover-shadow"
                                style={{ borderColor: '#e2e8f0', transition: 'all 0.15s ease' }}
                              >
                                <div className="p-1 bg-light rounded-2 border flex-shrink-0 d-flex align-items-center justify-content-center" style={{ width: '48px', height: '48px' }}>
                                  <img src={p.image} alt={p.name} className="img-fluid object-fit-contain h-100" loading="lazy" />
                                </div>
                                <div className="flex-grow-1 min-w-0">
                                  <div className="fw-semibold text-dark text-truncate" style={{ fontSize: '0.82rem' }}>{p.name}</div>
                                  <div className="text-secondary text-truncate" style={{ fontSize: '0.72rem' }}>
                                    {[p.cpuTechnology, p.ram, p.gpuCard].filter(Boolean).join(' · ') || p.brand || 'Laptop'}
                                  </div>
                                  <div className="text-danger fw-bold display-font" style={{ fontSize: '0.78rem' }}>
                                    {formatDisplayPrice(p.price, p.displayPrice)}
                                  </div>
                                </div>
                              </button>
                            ))
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="d-flex justify-content-center gap-3">
            <button className="btn btn-outline-secondary outline-btn" onClick={() => setCurrentPage('shop')}>Quay lại cửa hàng</button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <SEO title="So Sánh Laptop | NEXUS Tech" description="So sánh chi tiết cấu hình thông số kỹ thuật 2 dòng laptop." />
      <motion.div
        className="container py-5 px-3 px-md-5 text-start"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
          <div>
            <span className="text-danger text-uppercase fw-bold tracking-widest fs-8 mb-2 d-block" style={{ letterSpacing: '0.15em', fontSize: '0.75rem', color: 'var(--accent-red)' }}>
              ĐỐI CHIẾU CẤU HÌNH
            </span>
            <h2 className="fs-2 display-font text-dark mb-0">So Sánh Thông Số Laptop</h2>
          </div>
          <button className="btn btn-outline-danger" onClick={clearCompare} style={{ borderRadius: '8px' }}>
            Xóa so sánh
          </button>
        </div>

        {/* Thanh điều khiển bảng thông số */}
        <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-2 px-1">
          <div className="text-secondary" style={{ fontSize: '0.84rem' }}>
            Đang hiển thị <strong className="text-dark">{visibleSpecKeys.length + (onlyDifferences ? (pricesDiff ? 1 : 0) + (brandsDiff ? 1 : 0) : 2)}</strong> dòng
            {' '}(<strong className="text-primary">{totalDiffCount}</strong> điểm khác biệt trên {allKeys.length + 2} thông số)
          </div>
          <div className="form-check form-switch d-flex align-items-center gap-2 mb-0">
            <input
              className="form-check-input cursor-pointer"
              type="checkbox"
              role="switch"
              id="onlyDiffSwitch"
              checked={onlyDifferences}
              onChange={(e) => setOnlyDifferences(e.target.checked)}
            />
            <label className="form-check-label fw-semibold text-dark cursor-pointer d-inline-flex align-items-center gap-1" htmlFor="onlyDiffSwitch" style={{ fontSize: '0.85rem' }}>
              <SlidersHorizontal size={14} style={{ color: '#4f46e5' }} /> Chỉ hiện điểm khác biệt
            </label>
          </div>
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
              {(!onlyDifferences || pricesDiff) && (
                <tr>
                  <td className="fw-semibold text-secondary" style={{ fontSize: '0.875rem' }}>Giá bán lẻ</td>
                  {selectedProducts.map(p => {
                    const val = formatDisplayPrice(p.price, p.displayPrice);
                    return (
                      <td
                        key={p.id}
                        style={{
                          fontSize: '0.875rem',
                          backgroundColor: pricesDiff ? 'rgba(79, 70, 229, 0.05)' : 'transparent',
                          color: 'var(--accent-primary)',
                          fontWeight: '700',
                          borderLeft: pricesDiff ? '3px solid var(--accent-primary)' : '1px solid var(--border-color)'
                        }}
                      >
                        <div className="d-flex align-items-center justify-content-between">
                          <span>{val}</span>
                          {pricesDiff && (
                            <span className="badge px-2 py-1" style={{ fontSize: '0.65rem', backgroundColor: 'var(--accent-red)', color: '#ffffff', borderRadius: '4px' }}>
                              Giá khác biệt
                            </span>
                          )}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              )}

              {(!onlyDifferences || brandsDiff) && (
                <tr>
                  <td className="fw-semibold text-secondary" style={{ fontSize: '0.875rem' }}>Thương hiệu</td>
                  {selectedProducts.map(p => {
                    const val = p.brand || 'NEXUS';
                    return (
                      <td
                        key={p.id}
                        style={{
                          fontSize: '0.875rem',
                          backgroundColor: brandsDiff ? 'rgba(79, 70, 229, 0.05)' : 'transparent',
                          color: brandsDiff ? 'var(--accent-primary)' : 'var(--text-secondary)',
                          fontWeight: brandsDiff ? '600' : 'normal',
                          borderLeft: brandsDiff ? '3px solid var(--accent-primary)' : '1px solid var(--border-color)',
                          transition: 'var(--transition-fast)'
                        }}
                      >
                        <div className="d-flex align-items-center justify-content-between">
                          <span>{val}</span>
                          {brandsDiff && (
                            <span className="badge px-2 py-1" style={{ fontSize: '0.65rem', backgroundColor: 'var(--accent-red)', color: '#ffffff', borderRadius: '4px' }}>
                              Khác biệt
                            </span>
                          )}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              )}

              {visibleSpecKeys.map(key => {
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
