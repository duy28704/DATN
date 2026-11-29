import { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import { Loader2, Search, Eye, X, ShoppingBag, Lock, Unlock } from 'lucide-react';
import { useToast } from '../context/ToastContext';

const ORDER_STATUS_LABELS = {
  CHO_XAC_NHAN: { label: 'Chờ xác nhận', badge: 'bg-warning text-dark' },
  CHO_THANH_TOAN: { label: 'Chờ thanh toán', badge: 'bg-info text-dark' },
  DA_THANH_TOAN: { label: 'Đã thanh toán', badge: 'bg-primary' },
  DANG_GIAO: { label: 'Đang giao', badge: 'bg-primary' },
  HOAN_TAT: { label: 'Hoàn tất', badge: 'bg-success' },
  DA_HUY: { label: 'Đã hủy', badge: 'bg-danger' }
};

function ManageUsers() {
  const { showToast, showConfirm } = useToast();
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersError, setUsersError] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const [togglingId, setTogglingId] = useState(null);

  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerOrders, setCustomerOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  const fetchUsers = async () => {
    setUsersLoading(true);
    setUsersError('');
    try {
      const data = await apiService.users.getAll();
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      setUsersError(err.message || 'Lỗi khi tải danh sách khách hàng');
      showToast({ type: 'error', title: 'Lỗi tải dữ liệu', message: err.message });
    } finally {
      setUsersLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleViewCustomerOrders = async (customer) => {
    setSelectedCustomer(customer);
    setCustomerOrders([]);
    setOrdersLoading(true);
    try {
      const orders = await apiService.users.getOrders(customer.userId);
      setCustomerOrders(Array.isArray(orders) ? orders : []);
    } catch (err) {
      showToast({ type: 'error', title: 'Lỗi tải đơn hàng', message: err.message });
    } finally {
      setOrdersLoading(false);
    }
  };

  const handleToggleLock = (customer) => {
    const currentlyLocked = customer.enabled === false;
    const nextEnabled = currentlyLocked;
    const actionLabel = currentlyLocked ? 'mở khóa' : 'khóa';

    showConfirm({
      title: `${currentlyLocked ? 'Mở khóa' : 'Khóa'} tài khoản`,
      message: `Bạn có chắc chắn muốn ${actionLabel} tài khoản "${customer.name || customer.email}"?`,
      confirmText: currentlyLocked ? 'Mở khóa' : 'Khóa tài khoản',
      type: currentlyLocked ? 'info' : 'danger',
      onConfirm: async () => {
        setTogglingId(customer.userId);
        try {
          const updated = await apiService.users.updateLockStatus(customer.userId, nextEnabled);
          setUsers((prev) => prev.map((u) => (u.userId === customer.userId ? updated : u)));
          if (selectedCustomer && selectedCustomer.userId === customer.userId) {
            setSelectedCustomer(updated);
          }
          showToast({
            type: 'success',
            title: 'Thành công',
            message: `Đã ${actionLabel} tài khoản "${customer.name || customer.email}".`
          });
        } catch (err) {
          showToast({ type: 'error', title: 'Lỗi thao tác', message: err.message });
        } finally {
          setTogglingId(null);
        }
      }
    });
  };

  const customers = users.filter((u) => (u.role || '').toUpperCase() === 'CUSTOMER');
  const filteredCustomers = customers.filter((u) => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      (u.name || '').toLowerCase().includes(q) ||
      (u.email || '').toLowerCase().includes(q) ||
      (u.phone || '').toLowerCase().includes(q)
    );
  });

  return (
    <main id="main" className="main">
      <div className="pagetitle mb-4">
        <h1>Quản lý khách hàng</h1>
        <nav>
          <ol className="breadcrumb">
            <li className="breadcrumb-item"><a href="#dashboard">Trang chủ</a></li>
            <li className="breadcrumb-item active">Quản lý khách hàng</li>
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
                  placeholder="Tìm tên, email, SĐT..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                />
              </div>
              <div className="d-flex gap-2 align-items-center">
                <span className="text-muted small">Tổng: <strong>{filteredCustomers.length}</strong> khách hàng</span>
                <button className="btn btn-outline-secondary" onClick={fetchUsers} disabled={usersLoading}>
                  Làm mới
                </button>
              </div>
            </div>

            {usersError && (
              <div className="alert alert-danger py-2 fs-8">{usersError}</div>
            )}

            {usersLoading ? (
              <div className="text-center py-5">
                <Loader2 size={32} className="spinner-border text-primary border-0" />
                <p className="mt-2 text-muted">Đang tải danh sách khách hàng...</p>
              </div>
            ) : filteredCustomers.length === 0 ? (
              <div className="text-center py-5 text-muted">Không có khách hàng nào phù hợp.</div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle">
                  <thead className="table-light">
                    <tr>
                      <th>Khách hàng</th>
                      <th>Email</th>
                      <th>Số điện thoại</th>
                      <th>Địa chỉ</th>
                      <th>Ngày tham gia</th>
                      <th>Trạng thái</th>
                      <th className="text-end">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCustomers.map((c) => (
                      <tr key={c.userId}>
                        <td>
                          <div className="d-flex align-items-center gap-2">
                            <img
                              src={c.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100'}
                              alt={c.name}
                              className="rounded-circle object-fit-cover"
                              style={{ width: '36px', height: '36px' }}
                            />
                            <div>
                              <div className="fw-semibold">{c.name || 'Khách hàng'}</div>
                              
                            </div>
                          </div>
                        </td>
                        <td>{c.email}</td>
                        <td>{c.phone || '—'}</td>
                        <td style={{ maxWidth: '220px' }} className="text-truncate" title={c.address || ''}>
                          {c.address || '—'}
                        </td>
                        <td>{c.joinedDate || '—'}</td>
                        <td>
                          {c.enabled !== false ? (
                            <span className="badge bg-success">Hoạt động</span>
                          ) : (
                            <span className="badge bg-danger">Bị khóa</span>
                          )}
                        </td>
                        <td className="text-end">
                          <div className="btn-group btn-group-sm">
                            <button
                              className="btn btn-outline-info d-inline-flex align-items-center gap-1"
                              title="Xem thông tin & đơn hàng"
                              onClick={() => handleViewCustomerOrders(c)}
                            >
                              <Eye size={14} /> Xem đơn
                            </button>
                            <button
                              className={`btn ${c.enabled === false ? 'btn-outline-success' : 'btn-outline-warning'} d-inline-flex align-items-center gap-1`}
                              title={c.enabled === false ? 'Mở khóa tài khoản' : 'Khóa tài khoản'}
                              disabled={togglingId === c.userId}
                              onClick={() => handleToggleLock(c)}
                            >
                              {c.enabled === false ? <Unlock size={14} /> : <Lock size={14} />}
                              {c.enabled === false ? 'Mở khóa' : 'Khóa'}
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
      </section>

      {/* Modal xem chi tiết khách hàng & đơn hàng đã đặt */}
      {selectedCustomer && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }} tabIndex="-1">
          <div className="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title fw-bold d-flex align-items-center gap-2">
                  <ShoppingBag size={18} className="text-primary" />
                  Thông tin & Đơn hàng của {selectedCustomer.name || selectedCustomer.email}
                </h5>
                <button type="button" className="btn-close" onClick={() => setSelectedCustomer(null)} aria-label="Đóng" />
              </div>
              <div className="modal-body">
                <div className="p-3 rounded bg-light border mb-4">
                  <div className="d-flex align-items-center gap-3 mb-3 pb-3 border-bottom">
                    <img
                      src={selectedCustomer.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100'}
                      alt={selectedCustomer.name}
                      className="rounded-circle object-fit-cover border"
                      style={{ width: '56px', height: '56px' }}
                    />
                    <div>
                      <h6 className="fw-bold mb-0">{selectedCustomer.name || 'Chưa cập nhật'}</h6>
                      <small className="text-muted">ID: #{selectedCustomer.userId} | @{selectedCustomer.username} | Role: {selectedCustomer.role || 'CUSTOMER'}</small>
                    </div>
                  </div>
                  <div className="row g-2 fs-7">
                    <div className="col-md-6"><strong>Email:</strong> {selectedCustomer.email || '—'}</div>
                    <div className="col-md-6"><strong>Số điện thoại:</strong> {selectedCustomer.phone || '—'}</div>
                    <div className="col-md-6"><strong>Giới tính:</strong> {selectedCustomer.gender || '—'}</div>
                    <div className="col-md-6"><strong>Ngày sinh:</strong> {selectedCustomer.dob || '—'}</div>
                    <div className="col-12"><strong>Địa chỉ:</strong> {selectedCustomer.address || '—'}</div>
                    <div className="col-md-6"><strong>Ngày tham gia:</strong> {selectedCustomer.joinedDate || '—'}</div>
                    <div className="col-md-6">
                      <strong>Trạng thái tài khoản:</strong>{' '}
                      {selectedCustomer.enabled !== false ? <span className="badge bg-success">Hoạt động</span> : <span className="badge bg-danger">Bị khóa</span>}
                    </div>
                    <div className="col-md-6"><strong>Cập nhật cuối (updatedAt):</strong> {selectedCustomer.updatedAt ? new Date(selectedCustomer.updatedAt).toLocaleString('vi-VN') : '—'}</div>
                  </div>
                </div>

                <h6 className="fw-bold mb-3">Các đơn hàng đã đặt ({customerOrders.length})</h6>
                {ordersLoading ? (
                  <div className="text-center py-4">
                    <Loader2 size={24} className="spinner-border text-primary border-0" />
                  </div>
                ) : customerOrders.length === 0 ? (
                  <p className="text-muted text-center py-3 mb-0">Khách hàng này chưa đặt đơn hàng nào.</p>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-sm table-bordered align-middle">
                      <thead className="table-light">
                        <tr>
                          <th>Mã đơn</th>
                          <th>Ngày đặt</th>
                          <th>Thanh toán</th>
                          <th>Tổng tiền</th>
                          <th>Trạng thái</th>
                        </tr>
                      </thead>
                      <tbody>
                        {customerOrders.map((order) => {
                          const statusInfo = ORDER_STATUS_LABELS[order.status] || { label: order.status, badge: 'bg-secondary' };
                          return (
                            <tr key={order.id || order.orderId}>
                              <td className="fw-bold">#{order.id || order.orderId}</td>
                              <td>{order.orderDate || '—'}</td>
                              <td className="text-uppercase">{order.paymentMethod || '—'}</td>
                              <td className="fw-semibold text-danger">{(order.total || 0).toLocaleString('vi-VN')} ₫</td>
                              <td>
                                <span className={`badge ${statusInfo.badge}`}>{statusInfo.label}</span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setSelectedCustomer(null)}>
                  <X size={14} className="me-1" /> Đóng
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default ManageUsers;
