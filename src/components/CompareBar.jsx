import { useContext } from 'react'
import { ProductContext } from '../context/ProductContext'
import { X, GitCompare, Sparkles } from 'lucide-react'

const CompareBar = ({ setCurrentPage }) => {
  const { compareItems, toggleCompare, clearCompare } = useContext(ProductContext)

  if (compareItems.length === 0) return null

  const handleCompareClick = () => {
    const ids = compareItems.map(p => p.id).join(',')
    window.location.hash = `#compare?ids=${ids}`
    setCurrentPage(`compare?ids=${ids}`)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="position-fixed bottom-0 start-50 translate-middle-x mb-4 px-3" style={{ zIndex: 1040, width: '100%', maxWidth: '720px' }}>
      <div
        className="glass-panel p-3 d-flex align-items-center justify-content-between gap-3 flex-wrap flex-sm-nowrap"
        style={{
          border: '1px solid rgba(79, 70, 229, 0.35)',
          boxShadow: '0 14px 36px -8px rgba(79, 70, 229, 0.25)',
          backgroundColor: 'rgba(255, 255, 255, 0.96)',
          borderRadius: '18px'
        }}
      >
        <div className="d-flex align-items-center gap-3 flex-grow-1 overflow-hidden">
          <div
            className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
            style={{
              width: '40px',
              height: '40px',
              backgroundColor: 'var(--accent-soft)',
              color: 'var(--accent-primary)'
            }}
          >
            <GitCompare size={20} />
          </div>

          <div className="d-flex align-items-center gap-2 overflow-hidden flex-wrap">
            {compareItems.map(product => (
              <div
                key={product.id}
                className="d-flex align-items-center gap-2 bg-light px-2 py-1 rounded-3 border flex-shrink-0"
                style={{ fontSize: '0.8rem', maxWidth: '210px', borderColor: 'var(--border-color)' }}
              >
                <img src={product.image} alt={product.name} style={{ width: '28px', height: '28px', objectFit: 'contain' }} />
                <span className="text-truncate fw-semibold text-dark" style={{ maxWidth: '120px' }}>{product.name}</span>
                <button
                  className="btn btn-link p-0 text-muted hover-red border-0 d-flex align-items-center justify-content-center"
                  onClick={() => toggleCompare(product)}
                  aria-label={`Xóa so sánh ${product.name}`}
                >
                  <X size={14} />
                </button>
              </div>
            ))}

            {compareItems.length < 2 && (
              <div className="text-secondary fs-8 fw-medium px-2 py-1 text-truncate">
                Chọn thêm 1 laptop để so sánh AI
              </div>
            )}
          </div>
        </div>

        <div className="d-flex align-items-center gap-2 flex-shrink-0 ms-auto">
          <button
            className="btn btn-sm btn-link text-secondary text-decoration-none fw-semibold border-0"
            onClick={clearCompare}
            style={{ fontSize: '0.8rem' }}
          >
            Xóa
          </button>
          <button
            className="btn btn-sm nx-btn-primary px-3 py-2 fw-semibold d-inline-flex align-items-center gap-1"
            disabled={compareItems.length < 2}
            onClick={handleCompareClick}
            style={{ fontSize: '0.82rem', borderRadius: '10px' }}
          >
            <Sparkles size={14} /> So sánh AI ({compareItems.length}/2)
          </button>
        </div>
      </div>
    </div>
  )
}

export default CompareBar
