import { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';

function Sidebar({ currentPage }) {
  const { user, logout } = useContext(AuthContext);
  const userPermissions = user?.permissions || [];

  const canViewTrash = userPermissions.includes('product.trash');
  const canViewUsers = userPermissions.includes('users.read');
  const canViewSettings = userPermissions.includes('settings.manage');

  const isOverview = currentPage === 'dashboard';
  const isProducts = currentPage === 'dashboard/products';
  const isCategories = currentPage === 'dashboard/categories';
  const isOrders = currentPage === 'dashboard/orders';
  const isInventory = currentPage === 'dashboard/inventory';
  const isTrash = currentPage === 'dashboard/trash';
  const isUsers = currentPage === 'dashboard/users';
  const isProfile = currentPage === 'dashboard/profile';
  const isSettings = currentPage === 'dashboard/settings';
  const isStats = currentPage === 'dashboard/stats';

  const isProductsActive = isProducts || isTrash;
  const [isProductsOpen, setIsProductsOpen] = useState(isProductsActive);

  // Auto expand if current page is product list or trash
  useEffect(() => {
    if (isProductsActive) {
      setIsProductsOpen(true);
    }
  }, [currentPage, isProductsActive]);

  return (
    <aside id="sidebar" className="sidebar">
      <ul className="sidebar-nav" id="sidebar-nav">
        <li className="nav-heading">Hệ thống quản lý</li>

        <li className="nav-item">
          <a className={`nav-link ${isOverview ? '' : 'collapsed'}`} href="#dashboard">
            <i className="bi bi-grid"></i>
            <span>Tổng quan</span>
          </a>
        </li>

        <li className="nav-item">
          <a 
            className={`nav-link ${isProductsOpen ? '' : 'collapsed'}`} 
            href="#" 
            onClick={(e) => { e.preventDefault(); setIsProductsOpen(!isProductsOpen); }}
          >
            <i className="bi bi-laptop"></i>
            <span>Quản lý sản phẩm</span>
            <i className={`bi bi-chevron-${isProductsOpen ? 'up' : 'down'} ms-auto`} style={{ fontSize: '12px' }}></i>
          </a>
          <ul className={`nav-content collapse ${isProductsOpen ? 'show' : ''}`} style={{ listStyle: 'none', paddingLeft: '0' }}>
            <li>
              <a className={isProducts ? 'active' : ''} href="#dashboard/products">
                <i className="bi bi-dot" style={{ fontSize: '18px' }}></i>
                <span>Danh sách sản phẩm</span>
              </a>
            </li>
            {canViewTrash && (
              <li>
                <a className={isTrash ? 'active' : ''} href="#dashboard/trash">
                  <i className="bi bi-dot" style={{ fontSize: '18px' }}></i>
                  <span>Thùng rác</span>
                </a>
              </li>
            )}
          </ul>
        </li>

        <li className="nav-item">
          <a className={`nav-link ${isCategories ? '' : 'collapsed'}`} href="#dashboard/categories">
            <i className="bi bi-tags"></i>
            <span>Quản lý danh mục</span>
          </a>
        </li>

        <li className="nav-item">
          <a className={`nav-link ${isOrders ? '' : 'collapsed'}`} href="#dashboard/orders">
            <i className="bi bi-receipt"></i>
            <span>Quản lý đơn hàng</span>
          </a>
        </li>

        <li className="nav-item">
          <a className={`nav-link ${isInventory ? '' : 'collapsed'}`} href="#dashboard/inventory">
            <i className="bi bi-box-seam"></i>
            <span>Quản lý kho hàng</span>
          </a>
        </li>

        <li className="nav-item">
          <a className={`nav-link ${isStats ? '' : 'collapsed'}`} href="#dashboard/stats">
            <i className="bi bi-bar-chart-line"></i>
            <span>Báo cáo thống kê</span>
          </a>
        </li>

        {canViewUsers && (
          <li className="nav-item">
            <a className={`nav-link ${isUsers ? '' : 'collapsed'}`} href="#dashboard/users">
              <i className="bi bi-people"></i>
              <span>Quản lý người dùng</span>
            </a>
          </li>
        )}

        <li className="nav-heading">Tài khoản</li>

        <li className="nav-item">
          <a className={`nav-link ${isProfile ? '' : 'collapsed'}`} href="#dashboard/profile">
            <i className="bi bi-person"></i>
            <span>Thông tin cá nhân</span>
          </a>
        </li>

        {canViewSettings && (
          <li className="nav-item">
            <a className={`nav-link ${isSettings ? '' : 'collapsed'}`} href="#dashboard/settings">
              <i className="bi bi-gear"></i>
              <span>Cài đặt</span>
            </a>
          </li>
        )}

        <li className="nav-heading">Hành động</li>

        <li className="nav-item">
          <a className="nav-link collapsed" href="#shop">
            <i className="bi bi-shop"></i>
            <span>Xem cửa hàng</span>
          </a>
        </li>

        <li className="nav-item">
          <a className="nav-link collapsed text-danger" href="#" onClick={(e) => { e.preventDefault(); logout(); }}>
            <i className="bi bi-box-arrow-right text-danger"></i>
            <span className="text-danger">Đăng xuất</span>
          </a>
        </li>
      </ul>
    </aside>
  );
}

export default Sidebar;