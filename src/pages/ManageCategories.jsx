import { useState, useEffect, useContext } from 'react';
import { apiService } from '../services/api';
import { useToast } from '../context/ToastContext';
import { ProductContext } from '../context/ProductContext';
import { Loader2, Plus, Edit2, Trash2, ArrowRightLeft, Tag, Layers } from 'lucide-react';

function ManageCategories() {
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalMode, setModalMode] = useState(null); // { action: 'create' | 'edit' | 'reassign', type: 'category' | 'brand', id?: number, name?: string }
  const [targetName, setTargetName] = useState('');
  const [targetDesc, setTargetDesc] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { showToast } = useToast();
  const { fetchProducts, refreshCategories } = useContext(ProductContext);

  const fetchSummary = async () => {
    try {
      setLoading(true);
      const data = await apiService.categories.getSummary();
      setCategories(data.categories || []);
      setBrands(data.brands || []);
    } catch (err) {
      showToast({ type: 'error', title: 'Lỗi tải dữ liệu', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
  }, []);

  const syncAll = async () => {
    await fetchSummary();
    if (refreshCategories) await refreshCategories();
    if (fetchProducts) await fetchProducts();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!modalMode) return;
    try {
      setSubmitting(true);
      if (modalMode.action === 'create') {
        const res = await apiService.categories.create(modalMode.type, targetName, targetDesc);
        showToast({ type: 'success', title: 'Thêm mới thành công', message: res.message });
      } else if (modalMode.action === 'edit') {
        const res = await apiService.categories.update(modalMode.id, modalMode.type, targetName, targetDesc);
        showToast({ type: 'success', title: 'Cập nhật thành công', message: res.message });
      } else if (modalMode.action === 'reassign') {
        const res = await apiService.categories.reassign(modalMode.type, modalMode.name, targetName);
        showToast({ type: 'success', title: 'Chuyển phân loại thành công', message: res.message });
      }
      setModalMode(null);
      setTargetName('');
      setTargetDesc('');
      await syncAll();
    } catch (err) {
      showToast({ type: 'error', title: 'Thao tác thất bại', message: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (item, type) => {
    if (!window.confirm(`Bạn chắc chắn muốn xóa ${type === 'brand' ? 'thương hiệu' : 'danh mục'} "${item.name}"?`)) {
      return;
    }
    try {
      const res = await apiService.categories.remove(item.id, type);
      showToast({ type: 'success', title: 'Đã xóa', message: res.message });
      await syncAll();
    } catch (err) {
      showToast({ type: 'error', title: 'Không thể xóa', message: err.message });
    }
  };

  const renderTable = (title, icon, items, type) => (
    <div className="card h-100">
      <div className="card-body pt-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className="card-title d-flex align-items-center gap-2 mb-0 p-0">
            {icon} {title} ({items.length})
          </h5>
          <button
            className="btn btn-sm btn-primary d-flex align-items-center gap-1"
            onClick={() => {
              setModalMode({ action: 'create', type });
              setTargetName('');
              setTargetDesc('');
            }}
          >
            <Plus size={14} /> Thêm {type === 'brand' ? 'thương hiệu' : 'danh mục'}
          </button>
        </div>

        {items.length === 0 ? (
          <p className="text-muted">Chưa có dữ liệu.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead className="table-light">
                <tr>
                  <th>Tên</th>
                  <th>Mô tả</th>
                  <th className="text-center">Số SP</th>
                  <th className="text-end">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {items.map(item => (
                  <tr key={item.id || item.name}>
                    <td className="fw-semibold">{item.name}</td>
                    <td className="text-muted small">{item.description || '—'}</td>
                    <td className="text-center">
                      <span className="badge bg-primary rounded-pill">{item.count}</span>
                    </td>
                    <td className="text-end">
                      <div className="btn-group btn-group-sm">
                        <button
                          className="btn btn-outline-primary"
                          title="Sửa"
                          onClick={() => {
                            setModalMode({ action: 'edit', type, id: item.id, name: item.name });
                            setTargetName(item.name);
                            setTargetDesc(item.description || '');
                          }}
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          className="btn btn-outline-warning"
                          title="Chuyển sản phẩm sang nhóm khác"
                          onClick={() => {
                            setModalMode({ action: 'reassign', type, name: item.name });
                            setTargetName('');
                          }}
                        >
                          <ArrowRightLeft size={14} />
                        </button>
                        <button
                          className="btn btn-outline-danger"
                          title="Xóa"
                          onClick={() => handleDelete(item, type)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <main id="main" className="main">
      <div className="pagetitle mb-4">
        <h1>Quản lý danh mục</h1>
        <nav>
          <ol className="breadcrumb">
            <li className="breadcrumb-item"><a href="#dashboard">Trang chủ</a></li>
            <li className="breadcrumb-item active">Quản lý danh mục</li>
          </ol>
        </nav>
      </div>

      {loading ? (
        <div className="text-center py-5">
          <Loader2 size={32} className="spinner-border text-primary border-0" />
          <p className="mt-2 text-muted">Đang tải danh mục và thương hiệu...</p>
        </div>
      ) : (
        <div className="row g-4">
          <div className="col-lg-6">
            {renderTable('Danh mục sản phẩm', <Layers size={18} className="text-primary" />, categories, 'category')}
          </div>
          <div className="col-lg-6">
            {renderTable('Thương hiệu (Brand)', <Tag size={18} className="text-danger" />, brands, 'brand')}
          </div>
        </div>
      )}

      {modalMode && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <form className="modal-content" onSubmit={handleSubmit}>
              <div className="modal-header">
                <h5 className="modal-title fw-bold">
                  {modalMode.action === 'create'
                    ? `Thêm ${modalMode.type === 'brand' ? 'thương hiệu' : 'danh mục'} mới`
                    : modalMode.action === 'edit'
                    ? `Sửa ${modalMode.type === 'brand' ? 'thương hiệu' : 'danh mục'}: ${modalMode.name}`
                    : `Chuyển sản phẩm từ "${modalMode.name}"`}
                </h5>
                <button type="button" className="btn-close" onClick={() => setModalMode(null)}></button>
              </div>
              <div className="modal-body">
                {modalMode.action === 'reassign' ? (
                  <>
                    <p className="text-muted small">
                      Chọn danh mục/thương hiệu thay thế để chuyển toàn bộ sản phẩm đang kinh doanh.
                    </p>
                    <label className="form-label fw-semibold">Chuyển sang</label>
                    <select
                      className="form-select"
                      required
                      value={targetName}
                      onChange={(e) => setTargetName(e.target.value)}
                    >
                      <option value="">-- Chọn thay thế --</option>
                      {(modalMode.type === 'category' ? categories : brands)
                        .filter(i => i.name !== modalMode.name)
                        .map(i => (
                          <option key={i.name} value={i.name}>{i.name} ({i.count} SP)</option>
                        ))}
                    </select>
                  </>
                ) : (
                  <div className="d-flex flex-column gap-3">
                    <div>
                      <label className="form-label fw-semibold">Tên *</label>
                      <input
                        type="text"
                        className="form-control"
                        required
                        placeholder={modalMode.type === 'brand' ? 'Ví dụ: ASUS, Dell, Apple...' : 'Ví dụ: Laptop Gaming, Laptop Văn phòng...'}
                        value={targetName}
                        onChange={(e) => setTargetName(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="form-label fw-semibold">Mô tả</label>
                      <textarea
                        className="form-control"
                        rows="2"
                        placeholder="Mô tả ngắn (tùy chọn)..."
                        value={targetDesc}
                        onChange={(e) => setTargetDesc(e.target.value)}
                      />
                    </div>
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModalMode(null)}>Hủy</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Đang lưu...' : 'Xác nhận'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

export default ManageCategories;
