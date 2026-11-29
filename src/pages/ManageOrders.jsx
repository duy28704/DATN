import { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import { useToast } from '../context/ToastContext';
import { Loader2, Search, Eye, CheckCircle, Truck, XCircle, DollarSign, X } from 'lucide-react';

function ManageOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { showToast } = useToast();

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const data = await apiService.orders.getAll();
      setOrders(data);
    } catch (err) {
      showToast({ type: 'error', title: 'Lỗi tải đơn hàng', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      setSubmitting(true);
      await apiService.orders.updateStatus(orderId, newStatus);
      showToast({ type: 'success', title: 'Thành công', message: `Đã cập nhật đơn #${orderId} sang trạng thái "${newStatus}"` });
      await fetchOrders();
      if (selectedOrder?.id === orderId) {
        setSelectedOrder(prev => ({ ...prev, status: newStatus }));
      }
    } catch (err) {
      showToast({ type: 'error', title: 'Lỗi cập nhật', message: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmCancel = async (e) => {
    e.preventDefault();
    if (!cancelTarget) return;
    try {
      setSubmitting(true);
      await apiService.orders.cancel(cancelTarget.id, cancelReason);
      showToast({ type: 'success', title: 'Đã hủy đơn hàng', message: `Đơn #${cancelTarget.id} đã được hủy và hoàn kho tự động.` });
      setCancelTarget(null);
      setCancelReason('');
      await fetchOrders();
    } catch (err) {
      showToast({ type: 'error', title: 'Lỗi hủy đơn', message: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status) => {
    const s = (status || '').toLowerCase();
    if (s.includes('hoàn tất') || s.includes('đã thanh toán')) return 'bg-success';
    if (s.includes('đang giao')) return 'bg-primary';
    if (s.includes('hủy') || s.includes('thất bại')) return 'bg-danger';
    return 'bg-warning text-dark';
  };

  const filteredOrders = orders.filter(o => {
    const matchesSearch = !searchTerm.trim() ||
      (o.id || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (o.customerName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (o.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (o.phone || '').includes(searchTerm);
    const matchesStatus = statusFilter === 'ALL' || (o.status || '').toLowerCase() === statusFilter.toLowerCase();
    return matchesSearch && matchesStatus;
  });

  return (
    <main id="main" className="main">
      <div className="pagetitle mb-4">
        <h1>Quản lý đơn hàng</h1>
        <nav>
          <ol className="breadcrumb">
            <li className="breadcrumb-item"><a href="#dashboard">Trang chủ</a></li>
            <li className="breadcrumb-item active">Quản lý đơn hàng</li>
          </ol>
        </nav>
      </div>

      <section className="section">
        <div className="card">
          <div className="card-body pt-4">
            <div className="d-flex flex-wrap gap-3 justify-content-between align-items-center mb-4">
              <div className="input-group" style={{ maxWidth: '360px' }}>
                <span className="input-group-text"><Search size={16} /></span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Tìm mã đơn, tên khách, email, SĐT..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="d-flex gap-2 align-items-center">
                <select
                  className="form-select"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  style={{ minWidth: '180px' }}
                >
                  <option value="ALL">Tất cả trạng thái</option>
                  <option value="Chờ xác nhận">Chờ xác nhận</option>
                  <option value="Chờ thanh toán">Chờ thanh toán</option>
                  <option value="Đã thanh toán">Đã thanh toán</option>
                  <option value="Đang giao">Đang giao</option>
                  <option value="Hoàn tất">Hoàn tất</option>
                  <option value="Đã hủy">Đã hủy</option>
                  <option value="Thanh toán thất bại">Thanh toán thất bại</option>
                </select>
                <button className="btn btn-outline-secondary" onClick={fetchOrders} disabled={loading}>
                  Làm mới
                </button>
              </div>
            </div>

            {loading ? (
              <div className="text-center py-5">
                <Loader2 size={32} className="spinner-border text-primary border-0" />
                <p className="mt-2 text-muted">Đang tải danh sách đơn hàng...</p>
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="text-center py-5 text-muted">Không có đơn hàng nào phù hợp.</div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle">
                  <thead className="table-light">
                    <tr>
                      <th>Mã đơn</th>
                      <th>Khách hàng</th>
                      <th>Ngày đặt</th>
                      <th>Thanh toán</th>
                      <th>Tổng tiền</th>
                      <th>Trạng thái</th>
                      <th className="text-end">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.map(order => {
                      const isCancelledOrDone = ['Đã hủy', 'Hoàn tất'].includes(order.status);
                      return (
                        <tr key={order.id}>
                          <td className="fw-bold">#{order.id}</td>
                          <td>
                            <div className="fw-semibold">{order.customerName}</div>
                            <small className="text-muted">{order.email} | {order.phone}</small>
                          </td>
                          <td>{order.orderDate}</td>
                          <td>
                            <span className="badge bg-light text-dark border text-uppercase">{order.paymentMethod}</span>
                          </td>
                          <td className="fw-bold text-danger">
                            {(order.total || 0).toLocaleString('vi-VN')} ₫
                          </td>
                          <td>
                            <span className={`badge ${getStatusBadge(order.status)}`}>{order.status}</span>
                          </td>
                          <td className="text-end">
                            <div className="btn-group btn-group-sm">
                              <button
                                className="btn btn-outline-info"
                                title="Xem chi tiết"
                                onClick={() => setSelectedOrder(order)}
                              >
                                <Eye size={14} />
                              </button>
                              {order.paymentMethod?.toLowerCase() === 'cod' && order.status === 'Chờ xác nhận' && (
                                <button
                                  className="btn btn-outline-success"
                                  title="Xác nhận thu tiền COD"
                                  disabled={submitting}
                                  onClick={() => handleUpdateStatus(order.id, 'Đã thanh toán')}
                                >
                                  <DollarSign size={14} />
                                </button>
                              )}
                              {!isCancelledOrDone && order.status !== 'Đang giao' && (
                                <button
                                  className="btn btn-outline-primary"
                                  title="Chuyển Đang giao"
                                  disabled={submitting}
                                  onClick={() => handleUpdateStatus(order.id, 'Đang giao')}
                                >
                                  <Truck size={14} />
                                </button>
                              )}
                              {!isCancelledOrDone && (
                                <button
                                  className="btn btn-outline-success"
                                  title="Hoàn tất đơn"
                                  disabled={submitting}
                                  onClick={() => handleUpdateStatus(order.id, 'Hoàn tất')}
                                >
                                  <CheckCircle size={14} />
                                </button>
                              )}
                              {!isCancelledOrDone && (
                                <button
                                  className="btn btn-outline-danger"
                                  title="Hủy đơn hàng"
                                  disabled={submitting}
                                  onClick={() => { setCancelTarget(order); setCancelReason(''); }}
                                >
                                  <XCircle size={14} />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">Chi tiết đơn hàng #{selectedOrder.id}</h5>
                <button type="button" className="btn-close" onClick={() => setSelectedOrder(null)}></button>
              </div>
              <div className="modal-body">
                <div className="row g-3 mb-3">
                  <div className="col-md-6">
                    <p className="mb-1"><strong>Khách hàng:</strong> {selectedOrder.customerName}</p>
                    <p className="mb-1"><strong>Email:</strong> {selectedOrder.email}</p>
                    <p className="mb-1"><strong>SĐT:</strong> {selectedOrder.phone}</p>
                    <p className="mb-1"><strong>Địa chỉ:</strong> {selectedOrder.address}</p>
                    {selectedOrder.note && <p className="mb-1"><strong>Ghi chú:</strong> {selectedOrder.note}</p>}
                  </div>
                  <div className="col-md-6">
                    <p className="mb-1"><strong>Trạng thái:</strong> <span className={`badge ${getStatusBadge(selectedOrder.status)}`}>{selectedOrder.status}</span></p>
                    <p className="mb-1"><strong>Phương thức:</strong> {selectedOrder.paymentMethod?.toUpperCase()}</p>
                    {selectedOrder.transactionRef && <p className="mb-1"><strong>Mã GD VNPAY:</strong> {selectedOrder.transactionRef}</p>}
                    <p className="mb-1"><strong>Ngày đặt:</strong> {selectedOrder.orderDate}</p>
                    {selectedOrder.updatedBy && <p className="mb-1"><strong>Cập nhật bởi:</strong> {selectedOrder.updatedBy}</p>}
                  </div>
                </div>
                <h6 className="fw-bold border-top pt-3">Sản phẩm trong đơn</h6>
                <table className="table table-sm">
                  <thead>
                    <tr>
                      <th>Sản phẩm</th>
                      <th>Cấu hình</th>
                      <th className="text-center">SL</th>
                      <th className="text-end">Đơn giá</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(selectedOrder.items || []).map((item, idx) => (
                      <tr key={idx}>
                        <td>{item.name}</td>
                        <td>{item.configuration || 'Standard'}</td>
                        <td className="text-center">{item.quantity}</td>
                        <td className="text-end">{(item.price || 0).toLocaleString('vi-VN')} ₫</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="text-end border-top pt-2">
                  <div className="fs-5 text-danger fw-bold">Tổng cộng: {(selectedOrder.total || 0).toLocaleString('vi-VN')} ₫</div>
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-secondary" onClick={() => setSelectedOrder(null)}>Đóng</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Order Modal */}
      {cancelTarget && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <form className="modal-content" onSubmit={handleConfirmCancel}>
              <div className="modal-header">
                <h5 className="modal-title text-danger fw-bold">Hủy đơn hàng #{cancelTarget.id}</h5>
                <button type="button" className="btn-close" onClick={() => setCancelTarget(null)}></button>
              </div>
              <div className="modal-body">
                <p>Hệ thống sẽ tự động hoàn trả tồn kho cho các sản phẩm trong đơn này.</p>
                <label className="form-label fw-semibold">Lý do hủy đơn</label>
                <textarea
                  className="form-control"
                  rows="3"
                  required
                  placeholder="Nhập lý do hủy đơn..."
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setCancelTarget(null)}>Đóng</button>
                <button type="submit" className="btn btn-danger" disabled={submitting}>
                  {submitting ? 'Đang xử lý...' : 'Xác nhận hủy đơn'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

export default ManageOrders;
