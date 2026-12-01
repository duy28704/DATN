import { useState, useMemo, useContext, useEffect } from 'react'
import { ProductContext, transformDbProduct } from '../context/ProductContext'
import ProductCard from '../components/ProductCard'
import SEO from '../components/SEO'
import { Filter, RotateCcw, LayoutGrid, Loader2, Sparkles, ChevronRight } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { apiService } from '../services/api'

const BRAND_LIST = ['ASUS', 'Lenovo', 'Dell', 'HP', 'Acer', 'MSI', 'Apple']

const PRICE_RANGES = [
  { id: 'all', label: 'Tất cả mức giá' },
  { id: 'under15m', label: 'Dưới 15 triệu' },
  { id: '15to25m', label: '15 - 25 triệu' },
  { id: '25to40m', label: '25 - 40 triệu' },
  { id: 'over40m', label: 'Trên 40 triệu' }
]

const CPU_OPTIONS = [
  { id: 'all', label: 'Tất cả' },
  { id: 'ultra', label: 'Core Ultra' },
  { id: 'i9', label: 'Core i9' },
  { id: 'i7', label: 'Core i7' },
  { id: 'i5', label: 'Core i5' },
  { id: 'ryzen 9', label: 'Ryzen 9' },
  { id: 'ryzen 7', label: 'Ryzen 7' },
  { id: 'ryzen 5', label: 'Ryzen 5' },
  { id: 'm', label: 'Apple M' }
]

const RAM_OPTIONS = [
  { id: 'all', label: 'Tất cả' },
  { id: '8 gb', label: '8 GB' },
  { id: '16 gb', label: '16 GB' },
  { id: '32 gb', label: '32 GB' },
  { id: '64 gb', label: '64 GB+' }
]

const GPU_OPTIONS = [
  { id: 'all', label: 'Tất cả GPU' },
  { id: 'nvidia', label: 'NVIDIA GeForce RTX/GTX' },
  { id: 'intel', label: 'Intel Iris / Arc' },
  { id: 'apple', label: 'Apple GPU' }
]

const Shop = ({ currentPage, onSelectProduct, setCurrentPage }) => {
  const { products, categories } = useContext(ProductContext)
  const [sortOption, setSortOption] = useState('featured')
  const [loadingMore, setLoadingMore] = useState(false)
  const [searchedProducts, setSearchedProducts] = useState([])
  const [isSearching, setIsSearching] = useState(false)

  // Parse parameters from URL hash
  let selectedCat = 'all'
  let searchQuery = ''
  let urlBrand = 'all'
  let urlPrice = 'all'

  if (currentPage.includes('?')) {
    const queryStr = currentPage.split('?')[1]
    const params = new URLSearchParams(queryStr)
    if (params.get('cat')) selectedCat = params.get('cat')
    if (params.get('search')) searchQuery = params.get('search')
    if (params.get('brand')) urlBrand = params.get('brand')
    if (params.get('price')) urlPrice = params.get('price')
  }

  const [filterBrand, setFilterBrand] = useState(urlBrand)
  const [filterCpu, setFilterCpu] = useState('all')
  const [filterRam, setFilterRam] = useState('all')
  const [filterGpu, setFilterGpu] = useState('all')
  const [filterPriceRange, setFilterPriceRange] = useState(urlPrice)
  const [visibleCount, setVisibleCount] = useState(9)

  // Sync URL brand/price params when navigating from Home
  useEffect(() => {
    setFilterBrand(urlBrand)
  }, [urlBrand])

  useEffect(() => {
    setFilterPriceRange(urlPrice)
  }, [urlPrice])

  useEffect(() => {
    setVisibleCount(9)
  }, [selectedCat, searchQuery, sortOption, filterBrand, filterCpu, filterRam, filterGpu, filterPriceRange])

  const handleLoadMore = () => {
    setLoadingMore(true)
    setTimeout(() => {
      setVisibleCount(prev => prev + 9)
      setLoadingMore(false)
    }, 350)
  }

  // Fetch search results from backend if search query is present
  useEffect(() => {
    if (!searchQuery) {
      setSearchedProducts(products)
      return
    }

    const fetchSearch = async () => {
      setIsSearching(true)
      try {
        let minPrice = null
        let maxPrice = null
        if (filterPriceRange === 'under15m') maxPrice = 15000000
        else if (filterPriceRange === '15to25m') { minPrice = 15000000; maxPrice = 25000000; }
        else if (filterPriceRange === '25to40m') { minPrice = 25000000; maxPrice = 40000000; }
        else if (filterPriceRange === 'over40m') minPrice = 40000000

        const data = await apiService.search.query({
          queryText: searchQuery,
          category: selectedCat !== 'all' ? selectedCat : null,
          minPrice,
          maxPrice,
          fuzzy: true
        })
        setSearchedProducts(data.map(transformDbProduct))
      } catch (err) {
        console.error('Lỗi khi gọi API tìm kiếm:', err)
        setSearchedProducts(products)
      } finally {
        setIsSearching(false)
      }
    }

    fetchSearch()
  }, [searchQuery, selectedCat, filterPriceRange, products])

  // Filter and sort mechanism
  const filteredProducts = useMemo(() => {
    let result = [...searchedProducts]

    if (!searchQuery && selectedCat !== 'all') {
      result = result.filter(item => item.category === selectedCat)
    }

    if (filterBrand !== 'all') {
      const b = filterBrand.toLowerCase()
      result = result.filter(item => {
        const brand = (item.brand || '').toLowerCase()
        const name = (item.name || '').toLowerCase()
        return brand.includes(b) || name.includes(b) || (b === 'apple' && name.includes('macbook'))
      })
    }

    if (!searchQuery && filterPriceRange !== 'all') {
      result = result.filter(item => {
        const price = item.price
        if (filterPriceRange === 'under15m') return price < 15000000
        if (filterPriceRange === '15to25m') return price >= 15000000 && price <= 25000000
        if (filterPriceRange === '25to40m') return price >= 25000000 && price <= 40000000
        if (filterPriceRange === 'over40m') return price > 40000000
        return true
      })
    }

    if (filterCpu !== 'all') {
      const cpu = filterCpu.toLowerCase()
      result = result.filter(item => {
        const cpuTech = (item.cpuTechnology || '').toLowerCase()
        const name = (item.name || '').toLowerCase()
        if (cpu === 'm') {
          return cpuTech.includes('apple m') || name.includes('macbook')
        }
        return cpuTech.includes(cpu) || name.includes(cpu)
      })
    }

    if (filterRam !== 'all') {
      const ramVal = filterRam.toLowerCase()
      result = result.filter(item => {
        const ram = (item.ram || '').toLowerCase()
        return ram.startsWith(ramVal) || ram.includes(ramVal)
      })
    }

    if (filterGpu !== 'all') {
      result = result.filter(item => {
        const gpu = (item.gpuCard || '').toLowerCase()
        if (filterGpu === 'nvidia') {
          return gpu.includes('nvidia') || gpu.includes('geforce') || gpu.includes('rtx') || gpu.includes('gtx')
        } else if (filterGpu === 'intel') {
          return gpu.includes('intel') || gpu.includes('arc') || gpu.includes('iris')
        } else if (filterGpu === 'apple') {
          return gpu.includes('apple')
        }
        return true
      })
    }

    if (sortOption === 'price-asc') {
      result.sort((a, b) => a.price - b.price)
    } else if (sortOption === 'price-desc') {
      result.sort((a, b) => b.price - a.price)
    }

    return result
  }, [selectedCat, searchQuery, sortOption, searchedProducts, filterBrand, filterCpu, filterRam, filterGpu, filterPriceRange])

  const displayedProducts = useMemo(() => {
    return filteredProducts.slice(0, visibleCount)
  }, [filteredProducts, visibleCount])

  const hasActiveFilter = selectedCat !== 'all' || sortOption !== 'featured' || searchQuery || filterBrand !== 'all' || filterCpu !== 'all' || filterRam !== 'all' || filterGpu !== 'all' || filterPriceRange !== 'all'

  const handleResetFilters = () => {
    setSortOption('featured')
    setFilterBrand('all')
    setFilterCpu('all')
    setFilterRam('all')
    setFilterGpu('all')
    setFilterPriceRange('all')
    setCurrentPage('shop')
  }

  const shopSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    'itemListElement': filteredProducts.map((p, index) => ({
      '@type': 'ListItem',
      'position': index + 1,
      'url': `${window.location.origin}/#product/${p.slug || p.id}`,
      'name': p.name
    }))
  }

  return (
    <>
      <SEO
        title="Cửa Hàng Laptop | NEXUS Tech"
        description="Danh mục Laptop Gaming, Laptop Văn phòng, Laptop Đồ họa chính hãng tại NEXUS Tech. Lọc nhanh theo giá, hãng, CPU, RAM, GPU."
        keywords="laptop gaming, laptop van phong, laptop do hoa, core i7, rtx 4060, ram 16gb, ssd 1tb, oled"
        schema={shopSchema}
      />

      <div className="w-100 py-4" style={{ backgroundColor: 'var(--bg-primary)' }}>
        <div className="container-xl px-3 px-md-4">

          {/* Breadcrumb */}
          <nav aria-label="breadcrumb" className="mb-3">
            <ol className="breadcrumb mb-0" style={{ fontSize: '0.82rem' }}>
              <li className="breadcrumb-item">
                <a href="#home" onClick={(e) => { e.preventDefault(); setCurrentPage('home') }} className="text-secondary">Trang chủ</a>
              </li>
              <li className="breadcrumb-item active fw-semibold" style={{ color: 'var(--accent-primary)' }}>
                {searchQuery ? `Tìm kiếm: "${searchQuery}"` : selectedCat !== 'all' ? selectedCat : 'Tất cả Laptop'}
              </li>
            </ol>
          </nav>

          <div className="row g-4 align-items-start">
            {/* SIDEBAR BỘ LỌC BÊN TRÁI (Phong Vũ / GearVN style) */}
            <aside className="col-12 col-lg-3">
              <div className="bg-white rounded-4 border p-3 text-start sticky-lg-top" style={{ top: '130px', borderColor: 'var(--border-color)', zIndex: 10 }}>
                <div className="d-flex align-items-center justify-content-between pb-3 mb-3" style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <div className="d-flex align-items-center gap-2 fw-bold text-dark" style={{ fontSize: '0.95rem' }}>
                    <Filter size={16} style={{ color: 'var(--accent-primary)' }} />
                    <span>Bộ lọc sản phẩm</span>
                  </div>
                  {hasActiveFilter && (
                    <button
                      type="button"
                      className="btn btn-link p-0 text-decoration-none fw-semibold d-inline-flex align-items-center gap-1"
                      style={{ fontSize: '0.78rem', color: 'var(--color-price)' }}
                      onClick={handleResetFilters}
                    >
                      <RotateCcw size={12} /> Xóa lọc
                    </button>
                  )}
                </div>

                {/* Danh mục */}
                <div className="pv-filter-group">
                  <div className="fw-bold text-dark mb-2" style={{ fontSize: '0.82rem' }}>Danh mục</div>
                  <div className="d-flex flex-column gap-1">
                    {categories.map((cat) => {
                      const active = selectedCat === cat.id
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setCurrentPage(cat.id === 'all' ? 'shop' : `shop?cat=${encodeURIComponent(cat.id)}`)}
                          className={`pv-cat-item ${active ? 'fw-bold' : ''}`}
                          style={{
                            backgroundColor: active ? '#eff6ff' : 'transparent',
                            color: active ? 'var(--accent-primary)' : 'var(--text-secondary)',
                            padding: '6px 10px'
                          }}
                        >
                          <span>{cat.name}</span>
                          {active && <ChevronRight size={14} />}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Thương hiệu */}
                <div className="pv-filter-group">
                  <div className="fw-bold text-dark mb-2" style={{ fontSize: '0.82rem' }}>Thương hiệu</div>
                  <div className="row g-2">
                    {BRAND_LIST.map((b) => {
                      const active = filterBrand.toLowerCase() === b.toLowerCase()
                      return (
                        <div key={b} className="col-6">
                          <button
                            type="button"
                            onClick={() => setFilterBrand(active ? 'all' : b)}
                            className={`pv-filter-chip w-100 ${active ? 'active' : ''}`}
                          >
                            {b}
                          </button>
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* Mức giá */}
                <div className="pv-filter-group">
                  <div className="fw-bold text-dark mb-2" style={{ fontSize: '0.82rem' }}>Khoảng giá</div>
                  <div className="d-flex flex-column gap-1">
                    {PRICE_RANGES.map((p) => {
                      const active = filterPriceRange === p.id
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setFilterPriceRange(p.id)}
                          className={`pv-filter-chip text-start ${active ? 'active' : ''}`}
                        >
                          {p.label}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* CPU */}
                <div className="pv-filter-group">
                  <div className="fw-bold text-dark mb-2" style={{ fontSize: '0.82rem' }}>Vi xử lý (CPU)</div>
                  <div className="d-flex flex-wrap gap-1">
                    {CPU_OPTIONS.map((c) => {
                      const active = filterCpu === c.id
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setFilterCpu(active && c.id !== 'all' ? 'all' : c.id)}
                          className={`pv-filter-chip ${active ? 'active' : ''}`}
                        >
                          {c.label}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* RAM */}
                <div className="pv-filter-group">
                  <div className="fw-bold text-dark mb-2" style={{ fontSize: '0.82rem' }}>Dung lượng RAM</div>
                  <div className="d-flex flex-wrap gap-1">
                    {RAM_OPTIONS.map((r) => {
                      const active = filterRam === r.id
                      return (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => setFilterRam(active && r.id !== 'all' ? 'all' : r.id)}
                          className={`pv-filter-chip ${active ? 'active' : ''}`}
                        >
                          {r.label}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* GPU */}
                <div className="pv-filter-group">
                  <div className="fw-bold text-dark mb-2" style={{ fontSize: '0.82rem' }}>Card đồ họa (GPU)</div>
                  <div className="d-flex flex-column gap-1">
                    {GPU_OPTIONS.map((g) => {
                      const active = filterGpu === g.id
                      return (
                        <button
                          key={g.id}
                          type="button"
                          onClick={() => setFilterGpu(active && g.id !== 'all' ? 'all' : g.id)}
                          className={`pv-filter-chip text-start ${active ? 'active' : ''}`}
                        >
                          {g.label}
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>
            </aside>

            {/* CỘT DANH SÁCH SẢN PHẨM BÊN PHẢI */}
            <div className="col-12 col-lg-9">
              {/* Sort & Count Bar */}
              <div className="bg-white rounded-4 border p-3 mb-3 d-flex flex-wrap align-items-center justify-content-between gap-3" style={{ borderColor: 'var(--border-color)' }}>
                <div className="text-start">
                  <h1 className="fs-5 mb-0 display-font fw-bold text-dark">
                    {searchQuery ? `Kết quả cho "${searchQuery}"` : selectedCat !== 'all' ? selectedCat : 'Tất Cả Laptop'}
                    <span className="ms-2 fw-normal text-secondary" style={{ fontSize: '0.85rem' }}>
                      ({filteredProducts.length} sản phẩm)
                    </span>
                  </h1>
                </div>

                <div className="d-flex flex-wrap align-items-center gap-2">
                  <span className="text-secondary d-none d-sm-inline" style={{ fontSize: '0.82rem' }}>Sắp xếp:</span>
                  {[
                    { id: 'featured', label: 'Nổi bật' },
                    { id: 'price-asc', label: 'Giá thấp → cao' },
                    { id: 'price-desc', label: 'Giá cao → thấp' }
                  ].map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSortOption(s.id)}
                      className={`pv-filter-chip ${sortOption === s.id ? 'active' : ''}`}
                    >
                      {s.label}
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={() => setCurrentPage('compare')}
                    className="btn btn-sm nx-btn-primary d-inline-flex align-items-center gap-1 ms-1"
                    style={{ borderRadius: '8px', padding: '6px 12px', fontSize: '0.8rem' }}
                  >
                    <Sparkles size={14} /> So sánh AI
                  </button>
                </div>
              </div>

              {/* Products Grid */}
              {isSearching ? (
                <div className="bg-white rounded-4 border py-5 text-center d-flex flex-column align-items-center justify-content-center gap-3">
                  <Loader2 size={36} className="spin" style={{ color: 'var(--accent-primary)' }} />
                  <span className="text-secondary fs-7">Đang tìm kiếm sản phẩm tối ưu...</span>
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="bg-white rounded-4 border py-5 px-3 text-center d-flex flex-column align-items-center gap-3">
                  <LayoutGrid size={44} className="text-secondary" />
                  <h3 className="fs-5 text-dark display-font mb-0">Không tìm thấy laptop phù hợp</h3>
                  <p className="text-secondary mb-0" style={{ maxWidth: '420px', fontSize: '0.88rem' }}>
                    Không có sản phẩm nào khớp với tiêu chí lọc hiện tại. Hãy thử bỏ bớt bộ lọc hoặc đặt lại mặc định.
                  </p>
                  <button className="btn nx-btn-primary" onClick={handleResetFilters}>
                    Đặt lại tất cả bộ lọc
                  </button>
                </div>
              ) : (
                <>
                  <motion.div layout className="row g-3">
                    <AnimatePresence mode="popLayout">
                      {displayedProducts.map((product) => (
                        <motion.div
                          layout
                          initial={{ opacity: 0, y: 16 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.96 }}
                          transition={{ duration: 0.25, ease: 'easeOut' }}
                          key={product.id}
                          className="col-12 col-sm-6 col-xl-4"
                        >
                          <ProductCard
                            product={product}
                            onSelectProduct={onSelectProduct}
                            setCurrentPage={setCurrentPage}
                          />
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </motion.div>

                  {visibleCount < filteredProducts.length && (
                    <div className="text-center mt-4 pt-2">
                      <button
                        className="btn btn-outline-primary px-5 py-2 fw-semibold d-inline-flex align-items-center justify-content-center gap-2 bg-white"
                        onClick={handleLoadMore}
                        disabled={loadingMore}
                        style={{ borderRadius: '10px', minWidth: '210px', height: '44px' }}
                      >
                        {loadingMore ? (
                          <>
                            <Loader2 size={16} className="spin" /> Đang tải thêm...
                          </>
                        ) : (
                          `Xem thêm (${filteredProducts.length - visibleCount} sản phẩm)`
                        )}
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default Shop
