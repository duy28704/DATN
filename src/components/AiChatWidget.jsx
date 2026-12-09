import { useState, useEffect, useRef, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  MessageSquare,
  X,
  Send,
  RotateCcw,
  Loader2,
  Eye,
  GitCompare,
  ShoppingCart,
  AlertCircle,
  Zap
} from 'lucide-react';
import { apiService } from '../services/api';
import { ProductContext, formatDisplayPrice } from '../context/ProductContext';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';

const STORAGE_KEY = 'nexus_ai_chat_history';

const STARTER_PROMPTS = [
  'Tầm 25-30 triệu học CNTT, mỏng nhẹ màn OLED',
  'Laptop gaming RTX dưới 30 triệu',
  'Laptop lập trình 32GB RAM dưới 50 triệu',
  'Laptop văn phòng tầm 15-20 triệu'
];

const WELCOME_MSG = {
  role: 'assistant',
  text: 'Xin chào! Mình là Trợ lý AI tư vấn chọn mua laptop của NEXUS Tech. Hãy cho mình biết ngân sách, hãng ưa thích hoặc nhu cầu sử dụng (văn phòng, lập trình, đồ họa, gaming...) để mình gợi ý 3 mẫu máy phù hợp nhất từ cửa hàng.',
  recommendations: [],
  suggestedPrompts: STARTER_PROMPTS
};

const AiChatWidget = ({ setCurrentPage, isCartOpen = false }) => {
  const { products, toggleCompare, compareItems } = useContext(ProductContext);
  const { addToCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);

  const isLoggedIn = Boolean(user && user.accessToken);
  const authKey = isLoggedIn ? (user.email || user.userId || user.id || 'auth') : 'guest';

  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [error, setError] = useState('');
  const [messages, setMessages] = useState(() => {
    if (isLoggedIn) {
      return [WELCOME_MSG];
    }
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [WELCOME_MSG];
  });

  const listEndRef = useRef(null);
  const wasLoggedInRef = useRef(isLoggedIn);

  useEffect(() => {
    let cancelled = false;

    const syncHistory = async () => {
      await Promise.resolve();
      if (cancelled) return;

      if (isLoggedIn) {
        wasLoggedInRef.current = true;
        setHistoryLoading(true);
        setError('');
        try {
          const items = await apiService.products.getAiChatHistory();
          if (cancelled) return;
          if (Array.isArray(items) && items.length > 0) {
            const mapped = items.map((m) => ({
              role: m.role,
              text: m.text,
              recommendations: Array.isArray(m.recommendations) ? m.recommendations : [],
              suggestedPrompts: Array.isArray(m.suggestedPrompts) ? m.suggestedPrompts : [],
              source: m.source,
              modelName: m.modelName
            }));
            setMessages([WELCOME_MSG, ...mapped]);
          } else {
            setMessages([WELCOME_MSG]);
          }
        } catch {
          if (!cancelled) {
            setMessages([WELCOME_MSG]);
          }
        } finally {
          if (!cancelled) {
            setHistoryLoading(false);
          }
        }
      } else {
        setHistoryLoading(false);
        setError('');
        if (wasLoggedInRef.current) {
          wasLoggedInRef.current = false;
          try {
            sessionStorage.removeItem(STORAGE_KEY);
          } catch {
            // ignore
          }
          setMessages([WELCOME_MSG]);
        } else {
          try {
            const saved = sessionStorage.getItem(STORAGE_KEY);
            if (saved) {
              const parsed = JSON.parse(saved);
              if (Array.isArray(parsed) && parsed.length > 0) {
                setMessages(parsed);
                return;
              }
            }
          } catch {
            // ignore
          }
          setMessages([WELCOME_MSG]);
        }
      }
    };

    syncHistory();

    return () => {
      cancelled = true;
    };
  }, [authKey, isLoggedIn]);

  useEffect(() => {
    if (isLoggedIn) return;
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-20)));
    } catch {
      // ignore storage quota errors
    }
  }, [messages, isLoggedIn]);

  useEffect(() => {
    if (isOpen && listEndRef.current) {
      listEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, loading, historyLoading]);

  useEffect(() => {
    const handleExternalOpen = (e) => {
      setIsOpen(true);
      const prefill = e?.detail?.prompt;
      if (prefill && typeof prefill === 'string') {
        setInput(prefill);
      }
    };
    const handleExternalClose = () => {
      setIsOpen(false);
    };
    window.addEventListener('nexus:open-ai-chat', handleExternalOpen);
    window.addEventListener('nexus:close-ai-chat', handleExternalClose);
    return () => {
      window.removeEventListener('nexus:open-ai-chat', handleExternalOpen);
      window.removeEventListener('nexus:close-ai-chat', handleExternalClose);
    };
  }, []);

  const handleReset = async () => {
    if (loading || historyLoading) return;
    setError('');
    if (isLoggedIn) {
      setHistoryLoading(true);
      try {
        await apiService.products.clearAiChatHistory();
        setMessages([WELCOME_MSG]);
        setInput('');
      } catch (err) {
        setError(err.message || 'Không thể xóa lịch sử chat đã lưu.');
      } finally {
        setHistoryLoading(false);
      }
    } else {
      setMessages([WELCOME_MSG]);
      setInput('');
      try {
        sessionStorage.removeItem(STORAGE_KEY);
      } catch {
        // ignore
      }
    }
  };

  const handleSend = async (overrideText) => {
    const text = (typeof overrideText === 'string' ? overrideText : input).trim();
    if (!text || loading || historyLoading) return;

    const historyPayload = messages
      .filter((m, idx) => idx > 0 || m.role === 'user')
      .slice(-6)
      .map(m => ({ role: m.role, text: m.text }));

    const userTurn = { role: 'user', text };
    setMessages(prev => [...prev, userTurn]);
    if (typeof overrideText !== 'string') setInput('');
    setLoading(true);
    setError('');

    try {
      const data = await apiService.products.askAiChat(text, historyPayload);
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          text: data.reply,
          recommendations: Array.isArray(data.recommendations) ? data.recommendations : [],
          suggestedPrompts: Array.isArray(data.suggestedPrompts) ? data.suggestedPrompts : [],
          source: data.source,
          modelName: data.modelName,
          cached: data.cached
        }
      ]);
    } catch (err) {
      setError(err.message || 'Không thể kết nối Trợ lý AI lúc này.');
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetail = (rec) => {
    const slugOrId = rec.slug || String(rec.id);
    window.location.assign(`#product/${slugOrId}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setIsOpen(false);
  };

  const handleAddToCompare = (rec) => {
    const fullProd = products.find(p => Number(p.id) === Number(rec.id)) || {
      id: rec.id,
      slug: rec.slug,
      name: rec.name,
      price: rec.price,
      image: rec.image,
      brand: rec.brand,
      ram: rec.ram,
      storage: rec.storage,
      stockQuantity: rec.stockQuantity,
      specs: {}
    };
    toggleCompare(fullProd);
    if (setCurrentPage && compareItems.length >= 1 && !compareItems.some(c => Number(c.id) === Number(rec.id))) {
      setCurrentPage('compare');
      setIsOpen(false);
    }
  };

  const handleQuickAddCart = (rec) => {
    if ((rec.stockQuantity || 0) <= 0) return;
    const fullProd = products.find(p => Number(p.id) === Number(rec.id)) || {
      id: rec.id,
      name: rec.name,
      price: rec.price,
      image: rec.image,
      stockQuantity: rec.stockQuantity
    };
    addToCart(fullProd, 1);
  };

  return (
    <>
      {/* Nút bong bóng nổi */}
      {!isOpen && !isCartOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="btn shadow-lg d-flex align-items-center gap-2 px-3 py-2 fw-bold"
          aria-label="Mở Trợ lý AI tư vấn laptop"
          style={{
            position: 'fixed',
            right: '24px',
            bottom: '24px',
            zIndex: 1045,
            borderRadius: '999px',
            background: 'var(--accent-gradient)',
            color: '#ffffff',
            border: '2px solid rgba(255,255,255,0.35)',
            boxShadow: '0 10px 28px rgba(29, 78, 216, 0.38)'
          }}
        >
          <Sparkles size={18} />
          <span className="d-none d-sm-inline" style={{ fontSize: '0.88rem' }}>Tư vấn AI</span>
        </button>
      )}

      {/* Cửa sổ Chat nổi */}
      <AnimatePresence>
        {isOpen && !isCartOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="bg-white rounded-4 shadow-lg border d-flex flex-column overflow-hidden"
            style={{
              position: 'fixed',
              right: '20px',
              bottom: '20px',
              width: 'min(420px, calc(100vw - 24px))',
              height: 'min(620px, calc(100vh - 40px))',
              zIndex: 1055,
              borderColor: 'rgba(79, 70, 229, 0.25)'
            }}
          >
            {/* Header */}
            <div
              className="px-3 py-3 d-flex align-items-center justify-content-between text-white flex-shrink-0"
              style={{ background: 'var(--accent-gradient)' }}
            >
              <div className="d-flex align-items-center gap-2">
                <div
                  className="rounded-3 d-flex align-items-center justify-content-center"
                  style={{ width: '34px', height: '34px', backgroundColor: 'rgba(255,255,255,0.18)' }}
                >
                  <MessageSquare size={18} />
                </div>
                <div className="text-start lh-sm">
                  <div className="fw-bold" style={{ fontSize: '0.92rem' }}>Trợ lý AI Gợi Ý Laptop</div>
                  <div style={{ fontSize: '0.7rem', color: '#dbeafe' }}>
                    Gemini AI · {isLoggedIn ? 'Lưu lịch sử theo tài khoản' : 'Chế độ khách (lưu tạm phiên)'}
                  </div>
                </div>
              </div>
              <div className="d-flex align-items-center gap-1">
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={loading || historyLoading}
                  title={isLoggedIn ? 'Xóa lịch sử chat đã lưu' : 'Làm mới hội thoại'}
                  className="btn btn-sm p-1 text-white border-0"
                  style={{ backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: '8px' }}
                >
                  <RotateCcw size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Đóng chat AI"
                  className="btn btn-sm p-1 text-white border-0"
                  style={{ backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: '8px' }}
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-grow-1 overflow-auto p-3 d-flex flex-column gap-3" style={{ backgroundColor: '#f8fafc' }}>
              {messages.map((msg, idx) => (
                <div key={idx} className={`d-flex flex-column ${msg.role === 'user' ? 'align-items-end' : 'align-items-start'}`}>
                  <div
                    className="p-2 px-3 rounded-3 text-start"
                    style={{
                      maxWidth: '92%',
                      fontSize: '0.84rem',
                      lineHeight: '1.5',
                      backgroundColor: msg.role === 'user' ? '#4f46e5' : '#ffffff',
                      color: msg.role === 'user' ? '#ffffff' : '#1e293b',
                      border: msg.role === 'user' ? 'none' : '1px solid #e2e8f0',
                      boxShadow: msg.role === 'assistant' ? '0 1px 4px rgba(15,23,42,0.04)' : 'none'
                    }}
                  >
                    {msg.role === 'assistant' && msg.source && (
                      <div className="d-flex align-items-center gap-1 mb-1 flex-wrap">
                        <span className="badge bg-primary bg-opacity-10 text-primary" style={{ fontSize: '0.65rem' }}>
                          {msg.source === 'GEMINI_AI' ? (msg.modelName || 'gemini-3.5-flash-lite') : 'NEXUS Smart Engine'}
                        </span>
                        {msg.cached && (
                          <span className="badge bg-success bg-opacity-10 text-success d-inline-flex align-items-center gap-1" style={{ fontSize: '0.64rem' }}>
                            <Zap size={10} /> Cached
                          </span>
                        )}
                      </div>
                    )}
                    <div>{msg.text}</div>
                  </div>

                  {/* Thẻ sản phẩm gợi ý */}
                  {msg.role === 'assistant' && Array.isArray(msg.recommendations) && msg.recommendations.length > 0 && (
                    <div className="d-flex flex-column gap-2 mt-2 w-100" style={{ maxWidth: '96%' }}>
                      {msg.recommendations.map((rec) => {
                        const liveProd = products.find(p => Number(p.id) === Number(rec.id));
                        const effectiveStock = liveProd ? (liveProd.stockQuantity || 0) : (rec.stockQuantity || 0);
                        const inStock = effectiveStock > 0;
                        const isCompared = compareItems.some(c => Number(c.id) === Number(rec.id));
                        return (
                          <div
                            key={rec.id}
                            className="bg-white rounded-3 border p-2 text-start shadow-sm"
                            style={{ borderColor: '#cbd5e1' }}
                          >
                            <div className="d-flex gap-2 align-items-start">
                              <div className="p-1 bg-light rounded-2 border flex-shrink-0 d-flex align-items-center justify-content-center" style={{ width: '54px', height: '54px' }}>
                                <img src={rec.image} alt={rec.name} className="img-fluid object-fit-contain h-100" loading="lazy" />
                              </div>
                              <div className="flex-grow-1 min-w-0">
                                <div className="fw-bold text-dark" style={{ fontSize: '0.8rem', lineHeight: '1.3' }}>{rec.name}</div>
                                <div className="d-flex align-items-center gap-2 mt-1 flex-wrap">
                                  <span className="text-danger fw-bold display-font" style={{ fontSize: '0.82rem' }}>
                                    {formatDisplayPrice(rec.price)}
                                  </span>
                                  <span
                                    className="badge"
                                    style={{
                                      fontSize: '0.64rem',
                                      backgroundColor: inStock ? '#dcfce7' : '#fee2e2',
                                      color: inStock ? '#15803d' : '#b91c1c'
                                    }}
                                  >
                                    {inStock ? `Còn hàng (${effectiveStock})` : 'Tạm hết hàng'}
                                  </span>
                                </div>
                                <div className="text-secondary mt-1" style={{ fontSize: '0.72rem' }}>
                                  {[rec.ram !== '-' ? `RAM ${rec.ram}` : null, rec.screen !== '-' ? rec.screen : null].filter(Boolean).join(' · ')}
                                </div>
                              </div>
                            </div>

                            {rec.reason && (
                              <div className="mt-2 px-2 py-1 rounded-2 bg-light text-dark" style={{ fontSize: '0.74rem', borderLeft: '3px solid #4f46e5' }}>
                                {rec.reason}
                              </div>
                            )}

                            <div className="d-flex gap-1 mt-2">
                              <button
                                type="button"
                                onClick={() => handleViewDetail(rec)}
                                className="btn btn-sm btn-outline-primary flex-fill d-inline-flex align-items-center justify-content-center gap-1"
                                style={{ fontSize: '0.72rem', borderRadius: '6px', padding: '4px 6px' }}
                              >
                                <Eye size={12} /> Chi tiết
                              </button>
                              <button
                                type="button"
                                onClick={() => handleAddToCompare(rec)}
                                className={`btn btn-sm flex-fill d-inline-flex align-items-center justify-content-center gap-1 ${isCompared ? 'btn-primary' : 'btn-outline-secondary'}`}
                                style={{ fontSize: '0.72rem', borderRadius: '6px', padding: '4px 6px' }}
                              >
                                <GitCompare size={12} /> {isCompared ? 'Đã chọn' : 'So sánh'}
                              </button>
                              <button
                                type="button"
                                disabled={!inStock}
                                onClick={() => handleQuickAddCart({ ...rec, stockQuantity: effectiveStock })}
                                className="btn btn-sm btn-danger flex-fill d-inline-flex align-items-center justify-content-center gap-1"
                                style={{ fontSize: '0.72rem', borderRadius: '6px', padding: '4px 6px' }}
                              >
                                <ShoppingCart size={12} /> Thêm giỏ
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Chip câu hỏi gợi ý */}
                  {msg.role === 'assistant' && Array.isArray(msg.suggestedPrompts) && msg.suggestedPrompts.length > 0 && idx === messages.length - 1 && (
                    <div className="d-flex flex-wrap gap-1 mt-2">
                      {msg.suggestedPrompts.map((p, pi) => (
                        <button
                          key={pi}
                          type="button"
                          disabled={loading || historyLoading}
                          onClick={() => handleSend(p)}
                          className="btn btn-sm bg-white border text-primary text-start"
                          style={{ fontSize: '0.72rem', borderRadius: '999px', padding: '3px 10px', borderColor: '#cbd5e1' }}
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {(loading || historyLoading) && (
                <div className="d-flex align-items-center gap-2 text-secondary" style={{ fontSize: '0.8rem' }}>
                  <Loader2 size={14} className="spin" /> {historyLoading ? 'Đang tải lịch sử hội thoại...' : 'Đang tìm laptop phù hợp nhất cho bạn...'}
                </div>
              )}

              {error && (
                <div className="alert alert-danger py-2 mb-0 d-flex align-items-center gap-2" style={{ fontSize: '0.78rem' }}>
                  <AlertCircle size={14} /> {error}
                </div>
              )}

              <div ref={listEndRef} />
            </div>

            {/* Input bar */}
            <div className="p-2 bg-white border-top flex-shrink-0">
              <div className="input-group">
                <input
                  type="text"
                  className="form-control bg-light text-dark border"
                  placeholder="VD: Tầm 25tr học CNTT, màn OLED..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleSend(); }}
                  style={{ fontSize: '0.84rem', height: '40px', borderTopLeftRadius: '10px', borderBottomLeftRadius: '10px' }}
                />
                <button
                  type="button"
                  disabled={loading || historyLoading || !input.trim()}
                  onClick={() => handleSend()}
                  className="btn nx-btn-primary d-inline-flex align-items-center gap-1 px-3 fw-semibold"
                  style={{ borderTopRightRadius: '10px', borderBottomRightRadius: '10px', fontSize: '0.82rem' }}
                >
                  <Send size={14} /> Gửi
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default AiChatWidget;
