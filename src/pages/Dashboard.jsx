import { useContext, useState, useEffect } from 'react';
import { ProductContext } from '../context/ProductContext';
import { apiService } from '../services/api';
import { useToast } from '../context/ToastContext';
import { Search, AlertTriangle, TrendingUp, RefreshCw, Loader2, BarChart2 } from 'lucide-react';

function Dashboard() {
  const { products, categories } = useContext(ProductContext);
  const { showToast } = useToast();
  
  const [stats, setStats] = useState(null);
  const [dashStats, setDashStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loadingStats, setLoadingStats] = useState(true);
  const [syncing, setSyncing] = useState(false);

  const fetchStats = async () => {
    try {
      const [searchData, orderStats, allOrders] = await Promise.all([
        apiService.search.getStats().catch(() => null),
        apiService.orders.getDashboardStats().catch(() => null),
        apiService.orders.getAll().catch(() => [])
      ]);
      setStats(searchData);
      setDashStats(orderStats);
      setRecentOrders((allOrders || []).slice(0, 6));
    } catch (err) {
      console.error('Lỗi khi lấy thống kê dashboard:', err);
    } finally {
      setLoadingStats(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleSyncIndex = async () => {
    setSyncing(true);
    try {
      await apiService.search.syncIndex();
      showToast({
        type: 'success',
        title: 'Đồng bộ thành công',
        message: 'Đã hoàn thành đánh chỉ mục lại toàn bộ sản phẩm lên Elasticsearch.'
      });
      fetchStats();
    } catch (err) {
      console.error(err);
      showToast({
        type: 'error',
        title: 'Đồng bộ thất bại',
        message: err.message || 'Lỗi xảy ra trong quá trình đồng bộ chỉ mục.'
      });
    } finally {
      setSyncing(false);
    }
  };

  const totalProducts = products.length;
  
  // Calculate average price
  const avgPrice = totalProducts > 0 
    ? (products.reduce((acc, p) => acc + (parseFloat(p.price) || 0), 0) / totalProducts).toFixed(2) 
    : '0.00';

  // Count by dynamic category
  const categoryCounts = products.reduce((acc, p) => {
    const cat = p.category || 'Chưa phân loại';
    acc[cat] = (acc[cat] || 0) + 1;
    return acc;
  }, {});
  const dynamicCatEntries = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1]);

  // Find most expensive product
  const mostExpensiveProduct = products.length > 0
    ? [...products].sort((a, b) => b.price - a.price)[0]
    : null;

  return (
    <main id="main" className="main">
      <div className="pagetitle d-flex flex-wrap align-items-center justify-content-between gap-2">
        <div>
          <h1>Tổng quan hệ thống</h1>
          <nav>
            <ol className="breadcrumb">
              <li className="breadcrumb-item"><a href="#dashboard">Trang chủ</a></li>
              <li className="breadcrumb-item active">Tổng quan</li>
            </ol>
          </nav>
        </div>
      </div>

      <section className="section dashboard">
        <div className="row">
          <div className="col-lg-8">
            <div className="row">
              <div className="col-xxl-4 col-md-6">
                <div className="card info-card sales-card">
                  <div className="card-body">
                    <h5 className="card-title">Đơn hàng <span>| Hôm nay</span></h5>
                    <div className="d-flex align-items-center">
                      <div className="card-icon rounded-circle d-flex align-items-center justify-content-center">
                        <i className="bi bi-cart"></i>
                      </div>
                      <div className="ps-3">
                        <h6 className="text-dark">{dashStats?.todayOrders ?? 0}</h6>
                        <span className="text-muted small pt-1">Tổng: <strong>{dashStats?.totalOrders ?? 0}</strong> đơn</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-xxl-4 col-md-6">
                <div className="card info-card revenue-card">
                  <div className="card-body">
                    <h5 className="card-title">Doanh thu <span>| Tháng này</span></h5>
                    <div className="d-flex align-items-center">
                      <div className="card-icon rounded-circle d-flex align-items-center justify-content-center">
                        <i className="bi bi-currency-dollar"></i>
                      </div>
                      <div className="ps-3">
                        <h6 className="text-dark fs-5">{Number(dashStats?.thisMonthRevenue || 0).toLocaleString('vi-VN')} ₫</h6>
                        <span className="text-muted small pt-1">Tổng: <strong>{Number(dashStats?.totalRevenue || 0).toLocaleString('vi-VN')} ₫</strong></span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-xxl-4 col-xl-12">
                <div className="card info-card customers-card">
                  <div className="card-body">
                    <h5 className="card-title">Khách hàng <span>| Hệ thống</span></h5>
                    <div className="d-flex align-items-center">
                      <div className="card-icon rounded-circle d-flex align-items-center justify-content-center">
                        <i className="bi bi-people"></i>
                      </div>
                      <div className="ps-3">
                        <h6 className="text-dark">{dashStats?.newCustomers ?? 0}</h6>
                        <span className="text-muted small pt-1">Tháng này: <strong>+{dashStats?.thisMonthCustomers ?? 0}</strong></span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Total Searches Card */}
              <div className="col-xxl-4 col-md-6 text-start">
                <div className="card info-card sales-card">
                  <div className="card-body">
                    <h5 className="card-title">Lượt Tìm Kiếm <span>| Tổng số</span></h5>
                    <div className="d-flex align-items-center">
                      <div className="card-icon rounded-circle d-flex align-items-center justify-content-center bg-primary-light text-primary">
                        <Search size={22} />
                      </div>
                      <div className="ps-3">
                        <h6 className="text-dark">{stats?.totalSearches || 0}</h6>
                        <span className="text-muted small pt-2">truy vấn từ khách</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Hot Keyword Card */}
              <div className="col-xxl-4 col-md-6 text-start">
                <div className="card info-card revenue-card">
                  <div className="card-body">
                    <h5 className="card-title">Từ Khóa Hot <span>| Hàng đầu</span></h5>
                    <div className="d-flex align-items-center">
                      <div className="card-icon rounded-circle d-flex align-items-center justify-content-center bg-success-light text-success">
                        <TrendingUp size={22} />
                      </div>
                      <div className="ps-3">
                        <h6 className="text-dark text-truncate" style={{ maxWidth: '120px' }}>
                          {stats?.topKeywords && stats.topKeywords.length > 0 ? stats.topKeywords[0].keyword : 'N/A'}
                        </h6>
                        <span className="text-success small fw-bold">
                          {stats?.topKeywords && stats.topKeywords.length > 0 ? `${stats.topKeywords[0].count} lượt` : '0 lượt'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Zero Results Keyword Card */}
              <div className="col-xxl-4 col-md-6 text-start">
                <div className="card info-card customers-card">
                  <div className="card-body">
                    <h5 className="card-title">Không Tìm Thấy <span>| Từ khóa</span></h5>
                    <div className="d-flex align-items-center">
                      <div className="card-icon rounded-circle d-flex align-items-center justify-content-center bg-danger-light text-danger">
                        <AlertTriangle size={22} />
                      </div>
                      <div className="ps-3">
                        <h6 className="text-dark">
                          {stats?.zeroResultKeywords ? stats.zeroResultKeywords.length : 0}
                        </h6>
                        <span className="text-danger small fw-bold">từ khóa chưa đáp ứng</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-12">
                <div className="card info-card">
                  <div className="card-body">
                    <h5 className="card-title">Thống kê sản phẩm <span>| Thời gian thực</span></h5>
                    <div className="row g-4 pt-2">
                      <div className="col-md-4">
                        <div className="p-3 bg-light rounded border text-center">
                          <span className="text-muted fs-8 d-block mb-1">TỔNG SỐ SẢN PHẨM</span>
                          <strong className="fs-3 text-dark">{totalProducts}</strong>
                          <span className="d-block text-muted fs-9 mt-1">sản phẩm trong hệ thống</span>
                        </div>
                      </div>
                      <div className="col-md-4">
                        <div className="p-3 bg-light rounded-3 border text-center">
                          <span className="text-muted fs-8 d-block mb-1">GIÁ BÁN TRUNG BÌNH</span>
                          <strong className="fs-3" style={{ color: 'var(--accent-primary)' }}>{Number(avgPrice).toLocaleString('vi-VN')} ₫</strong>
                          <span className="d-block text-muted fs-9 mt-1">trên mỗi thiết bị</span>
                        </div>
                      </div>
                      <div className="col-md-4">
                        <div className="p-3 bg-light rounded-3 border text-center">
                          <span className="text-muted fs-8 d-block mb-1">THIẾT BỊ ĐẮT NHẤT</span>
                          <strong className="fs-6 text-dark d-block text-truncate" title={mostExpensiveProduct?.name || 'N/A'}>
                            {mostExpensiveProduct ? mostExpensiveProduct.name : 'N/A'}
                          </strong>
                          <span className="fw-bold fs-7" style={{ color: 'var(--accent-primary)' }}>{mostExpensiveProduct ? (mostExpensiveProduct.displayPrice || `${Number(mostExpensiveProduct.price).toLocaleString('vi-VN')} ₫`) : '0'}</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4">
                      <h6 className="text-dark fw-bold mb-3 fs-7">Phân bố sản phẩm theo danh mục</h6>
                      {dynamicCatEntries.length === 0 ? (
                        <p className="text-muted fs-8 mb-0">Chưa có dữ liệu phân bố danh mục.</p>
                      ) : (
                        dynamicCatEntries.map(([catName, count], idx) => {
                          const pct = totalProducts > 0 ? Math.round((count / totalProducts) * 100) : 0;
                          const colors = ['bg-primary', 'bg-success', 'bg-warning', 'bg-info', 'bg-danger'];
                          return (
                            <div className="mb-3" key={catName}>
                              <div className="d-flex justify-content-between mb-1 fs-8 text-muted">
                                <span>{catName}</span>
                                <span>{count} sản phẩm ({pct}%)</span>
                              </div>
                              <div className="progress" style={{ height: '8px' }}>
                                <div className={`progress-bar ${colors[idx % colors.length]}`} role="progressbar" style={{ width: `${pct}%` }} aria-valuenow={count} aria-valuemin="0" aria-valuemax={totalProducts}></div>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-12">
                <div className="card recent-sales overflow-auto">
                  <div className="card-body">
                    <h5 className="card-title">Đơn hàng gần đây <span>| Thời gian thực</span></h5>
                    <table className="table table-borderless datatable">
                      <thead>
                        <tr>
                          <th scope="col">Mã đơn</th>
                          <th scope="col">Khách hàng</th>
                          <th scope="col">Ngày đặt</th>
                          <th scope="col">Tổng tiền</th>
                          <th scope="col">Trạng thái</th>
                        </tr>
                      </thead>
                      <tbody>
                        {recentOrders.length === 0 ? (
                          <tr>
                            <td colSpan="5" className="text-center text-muted py-3">Chưa có đơn hàng nào.</td>
                          </tr>
                        ) : (
                          recentOrders.map(order => {
                            const s = (order.status || '').toLowerCase();
                            const badgeCls = s.includes('hoàn tất') || s.includes('đã thanh toán')
                              ? 'bg-success'
                              : s.includes('hủy') || s.includes('thất bại')
                              ? 'bg-danger'
                              : 'bg-warning text-dark';
                            return (
                              <tr key={order.id}>
                                <th scope="row"><a href="#dashboard/orders" className="text-primary">#{order.id}</a></th>
                                <td>{order.customerName}</td>
                                <td>{order.orderDate}</td>
                                <td className="text-dark fw-bold">{Number(order.total || 0).toLocaleString('vi-VN')} ₫</td>
                                <td><span className={`badge ${badgeCls}`}>{order.status}</span></td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-4">
            <div className="card">
              <div className="card-body">
                <h5 className="card-title">Top sản phẩm bán chạy <span>| Thực tế</span></h5>
                <div className="activity">
                  {(!dashStats?.topProducts || dashStats.topProducts.length === 0) ? (
                    <p className="text-muted fs-8 mb-0">Chưa có dữ liệu bán hàng.</p>
                  ) : (
                    dashStats.topProducts.slice(0, 5).map((item, idx) => (
                      <div className="activity-item d-flex mb-3 align-items-center justify-content-between" key={idx}>
                        <div className="d-flex align-items-center text-truncate pe-2">
                          <i className="bi bi-circle-fill activity-badge text-danger align-self-start me-2 mt-1 fs-9"></i>
                          <div className="activity-content text-dark text-truncate" title={item.name}>
                            {item.name}
                          </div>
                        </div>
                        <span className="badge bg-primary rounded-pill">{item.sold} đã bán</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            <div className="card">
              <div className="card-body">
                <h5 className="card-title">Trạng thái đơn hàng <span>| Tổng hợp</span></h5>
                {(!dashStats?.ordersByStatus || dashStats.ordersByStatus.length === 0) ? (
                  <p className="text-muted fs-8 mb-0">Chưa có dữ liệu đơn hàng.</p>
                ) : (
                  <ul className="list-group list-group-flush fs-8">
                    {dashStats.ordersByStatus.map((st, idx) => (
                      <li key={idx} className="list-group-item d-flex justify-content-between align-items-center px-0">
                        <span>{st.status}</span>
                        <span className="badge bg-secondary rounded-pill">{st.count}</span>
                      </li>
                    ))}
                  </ul>
                )}
            </div>
          </div>
        </div>

        {/* Detailed Search Analytics Section */}
          <div className="col-12 mt-4 text-start">
            <h4 className="fw-bold mb-3 fs-5 display-font text-white" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '10px' }}>
              Chi tiết Phân tích Tìm kiếm (Elasticsearch)
            </h4>
          </div>

          <div className="col-lg-8 text-start">
            <div className="card">
              <div className="card-body">
                <h5 className="card-title d-flex align-items-center gap-2">
                  <BarChart2 size={18} className="text-primary" />
                  <span>Biểu Đồ Xu Hướng Tìm Kiếm Theo Ngày</span>
                </h5>
                {stats?.searchVolumeOverTime && stats.searchVolumeOverTime.length > 0 ? (
                  <div className="pt-3" style={{ height: '220px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '8px' }}>
                    {stats.searchVolumeOverTime.map((item, idx) => {
                      const count = Number(item.searchCount) || 0;
                      const maxSearchCount = Math.max(...stats.searchVolumeOverTime.map(i => Number(i.searchCount) || 0), 10);
                      const heightPct = (count / maxSearchCount) * 80 + 10;
                      const dateStr = item.searchDate ? new Date(item.searchDate).toLocaleDateString('vi-VN', { day: 'numeric', month: 'numeric' }) : '';
                      return (
                        <div key={idx} className="d-flex flex-column align-items-center flex-grow-1" style={{ height: '100%' }}>
                          <div className="w-100 d-flex align-items-end justify-content-center" style={{ height: '80%' }}>
                            <div 
                              className="bg-primary rounded-top cursor-pointer text-center text-white position-relative"
                              style={{ 
                                height: `${heightPct}%`, 
                                width: '32px',
                                background: 'linear-gradient(to top, var(--accent-red) 0%, #ff4d6d 100%)',
                                opacity: 0.95
                              }}
                              title={`${count} lượt tìm kiếm`}
                            >
                              <span className="position-absolute bottom-100 start-50 translate-middle-x fs-9 text-secondary fw-bold mb-1">{count}</span>
                            </div>
                          </div>
                          <span className="text-secondary mt-2 fs-9 font-monospace" style={{ fontSize: '0.65rem' }}>{dateStr}</span>
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <div className="d-flex align-items-center justify-content-center py-5 text-muted fs-8">
                    Chưa có đủ dữ liệu lịch sử tìm kiếm để vẽ xu hướng.
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="col-lg-4 text-start">
            <div className="card">
              <div className="card-body">
                <h5 className="card-title">Hạ Tầng Tìm Kiếm</h5>
                <div className="p-3 bg-light rounded border d-flex flex-column gap-3 fs-8">
                  <div className="d-flex justify-content-between align-items-center">
                    <span className="text-muted">Bộ máy tìm kiếm:</span>
                    <span className="badge bg-success">Elasticsearch + DB Fallback</span>
                  </div>
                  <div className="d-flex justify-content-between align-items-center">
                    <span className="text-muted">Chỉ mục (Index):</span>
                    <span className="font-monospace text-dark text-decoration-underline fw-bold">laptops</span>
                  </div>
                  <button 
                    className="btn btn-outline-danger btn-sm d-flex align-items-center justify-content-center gap-2 mt-2 w-100"
                    onClick={handleSyncIndex}
                    disabled={syncing}
                    style={{ height: '36px' }}
                  >
                    {syncing ? (
                      <Loader2 size={12} className="spinner-border border-0" style={{ width: '12px', height: '12px' }} />
                    ) : (
                      <RefreshCw size={12} />
                    )}
                    <span>Đồng bộ chỉ mục ES</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="col-md-6 text-start">
            <div className="card overflow-auto" style={{ maxHeight: '350px' }}>
              <div className="card-body">
                <h5 className="card-title">Top Từ Khóa Tìm Nhiều Nhất</h5>
                <table className="table table-borderless fs-8">
                  <thead>
                    <tr className="border-bottom">
                      <th scope="col" className="text-muted">Hạng</th>
                      <th scope="col" className="text-muted">Từ khóa</th>
                      <th scope="col" className="text-muted text-end">Lượt tìm</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats?.topKeywords && stats.topKeywords.length > 0 ? (
                      stats.topKeywords.slice(0, 5).map((item, idx) => (
                        <tr key={idx} className="align-middle">
                          <td>
                            <span 
                              className={`badge rounded-circle d-inline-flex align-items-center justify-content-center`}
                              style={{ 
                                width: '18px', 
                                height: '18px', 
                                backgroundColor: idx === 0 ? 'var(--accent-red)' : idx === 1 ? '#ff4d6d' : idx === 2 ? '#ff758f' : '#6c757d',
                                color: 'white',
                                fontSize: '0.6rem'
                              }}
                            >
                              {idx + 1}
                            </span>
                          </td>
                          <td className="fw-medium text-dark">{item.keyword}</td>
                          <td className="text-end fw-bold text-secondary">{item.count}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="3" className="text-center py-3 text-muted">Chưa có từ khóa nào được lưu.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="col-md-6 text-start">
            <div className="card overflow-auto" style={{ maxHeight: '350px' }}>
              <div className="card-body">
                <h5 className="card-title text-danger">Từ Khóa Không Có Kết Quả</h5>
                <table className="table table-borderless fs-8">
                  <thead>
                    <tr className="border-bottom">
                      <th scope="col" className="text-muted">STT</th>
                      <th scope="col" className="text-muted">Từ khóa</th>
                      <th scope="col" className="text-muted text-end">Lượt tìm</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats?.zeroResultKeywords && stats.zeroResultKeywords.length > 0 ? (
                      stats.zeroResultKeywords.slice(0, 5).map((item, idx) => (
                        <tr key={idx} className="align-middle">
                          <td>
                            <span className="text-secondary">#{idx + 1}</span>
                          </td>
                          <td className="fw-medium text-dark d-flex align-items-center gap-2">
                            <AlertTriangle size={12} className="text-warning" />
                            <span>{item.keyword}</span>
                          </td>
                          <td className="text-end fw-bold text-danger">{item.count}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="3" className="text-center py-3 text-muted">Tất cả lượt tìm kiếm đều có kết quả.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Dashboard;