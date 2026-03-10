import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import StorefrontIcon from '@mui/icons-material/Storefront'
import SearchIcon from '@mui/icons-material/Search'
import LocationOnIcon from '@mui/icons-material/LocationOn'
import PhoneIcon from '@mui/icons-material/Phone'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import LoginIcon from '@mui/icons-material/Login'
import { getAllShops } from '../../api/shopsApi'

const TYPE_META = {
  food:     { label: 'Quán ăn / F&B',     color: '#f97316', bg: '#fff7ed', icon: '🍔' },
  fashion:  { label: 'Thời trang',         color: '#ec4899', bg: '#fdf2f8', icon: '👗' },
  retail:   { label: 'Tạp hóa',            color: '#f59e0b', bg: '#fffbeb', icon: '🛒' },
  pharmacy: { label: 'Nhà thuốc',          color: '#0ea5e9', bg: '#f0f9ff', icon: '💊' },
  service:  { label: 'Dịch vụ',            color: '#6366f1', bg: '#eef2ff', icon: '🔧' },
  custom:   { label: 'Khác',               color: '#64748b', bg: '#f8fafc', icon: '🏪' },
}

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07 } },
}

const cardVariant = {
  hidden:  { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } },
}

const StorefrontListPage = () => {
  const navigate = useNavigate()
  const [shops, setShops] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState('all')

  useEffect(() => {
    getAllShops()
      .then(setShops)
      .finally(() => setLoading(false))
  }, [])

  const filtered = shops.filter(s => {
    const matchType = filterType === 'all' || s.type === filterType
    const q = search.toLowerCase()
    const matchSearch = !q || s.name?.toLowerCase().includes(q) || s.address?.toLowerCase().includes(q)
    return matchType && matchSearch
  })

  const types = ['all', ...Object.keys(TYPE_META)]

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', fontFamily: "'Be Vietnam Pro', sans-serif" }}>

      {/* ── Hero header ── */}
      <div style={{
        background: 'linear-gradient(135deg, #16a34a 0%, #15803d 55%, #166534 100%)',
        padding: '0 24px', position: 'relative', overflow: 'hidden',
      }}>
        {/* Decorative rings */}
        {[400, 600, 800].map((s, i) => (
        <div key={i} style={{
          borderRadius: 16, height: 200, border: '1px solid #f1f5f9',
          background: 'linear-gradient(90deg, #f8fafc 25%, #f1f5f9 50%, #f8fafc 75%)',
          backgroundSize: '200% 100%', animation: 'shimmer 1.4s infinite',
        }} />
        ))}

        <div style={{ maxWidth: 960, margin: '0 auto', padding: '48px 0 52px', position: 'relative', zIndex: 1 }}>
          {/* Top nav */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 40 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{
                width: 36, height: 36, borderRadius: 10,
                background: 'rgba(255,255,255,0.2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <StorefrontIcon sx={{ color: 'white', fontSize: 20 }} />
              </div>
              <span style={{ color: 'white', fontWeight: 800, fontSize: 17 }}>BizBoard</span>
            </div>
            <button
              onClick={() => navigate('/login')}
              style={{
                display: 'flex', alignItems: 'center', gap: 6,
                background: 'rgba(255,255,255,0.15)',
                backdropFilter: 'blur(8px)',
                border: '1px solid rgba(255,255,255,0.2)',
                color: 'white', borderRadius: 10,
                padding: '8px 16px', fontSize: 13, fontWeight: 600,
                cursor: 'pointer', fontFamily: 'inherit',
                transition: 'background .2s',
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.25)'}
              onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.15)'}
            >
              <LoginIcon sx={{ fontSize: 16 }} />
              Đăng nhập
            </button>
          </div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <h1 style={{ color: 'white', fontSize: 36, fontWeight: 800, margin: '0 0 10px', lineHeight: 1.2 }}>
              Khám phá cửa hàng
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: 16, margin: '0 0 28px' }}>
              Tìm kiếm sản phẩm từ các cửa hàng địa phương
            </p>

            {/* Search bar */}
            <div style={{ position: 'relative', maxWidth: 520 }}>
              <SearchIcon sx={{ fontSize: 20, color: '#94a3b8', position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)' }} />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Tìm tên shop hoặc địa chỉ..."
                style={{
                  width: '100%', boxSizing: 'border-box',
                  padding: '14px 16px 14px 46px',
                  borderRadius: 14, border: 'none',
                  fontSize: 15, outline: 'none',
                  fontFamily: 'inherit',
                  boxShadow: '0 8px 32px rgba(0,0,0,0.15)',
                }}
              />
            </div>
          </motion.div>
        </div>
      </div>

      {/* ── Filter chips ── */}
      <div style={{ background: 'white', borderBottom: '1px solid #f1f5f9', position: 'sticky', top: 0, zIndex: 10 }}>
        <div style={{ maxWidth: 960, margin: '0 auto', padding: '0 24px' }}>
          <div style={{ display: 'flex', gap: 8, overflowX: 'auto', padding: '14px 0', scrollbarWidth: 'none' }}>
            {types.map(t => {
              const meta = TYPE_META[t]
              const active = filterType === t
              return (
                <button key={t} onClick={() => setFilterType(t)}
                  style={{
                    flexShrink: 0,
                    padding: '7px 16px', borderRadius: 20,
                    border: active ? `1.5px solid ${meta?.color || '#16a34a'}` : '1.5px solid #e2e8f0',
                    background: active ? (meta?.bg || '#f0fdf4') : 'white',
                    color: active ? (meta?.color || '#16a34a') : '#64748b',
                    fontSize: 13, fontWeight: active ? 700 : 500,
                    cursor: 'pointer', fontFamily: 'inherit',
                    transition: 'all .15s', whiteSpace: 'nowrap',
                    display: 'flex', alignItems: 'center', gap: 5,
                  }}>
                  {t === 'all' ? 'Tất cả' : <>{meta.icon} {meta.label}</>}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* ── Shop grid ── */}
      <div style={{ maxWidth: 960, margin: '0 auto', padding: '32px 24px' }}>
        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
            {[1,2,3,4,5,6].map(i => (
              <div key={i} style={{ background: 'white', borderRadius: 16, height: 200, border: '1px solid #f1f5f9',
                background: 'linear-gradient(90deg, #f8fafc 25%, #f1f5f9 50%, #f8fafc 75%)',
                backgroundSize: '200% 100%', animation: 'shimmer 1.4s infinite',
              }} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0', color: '#94a3b8' }}>
            <StorefrontIcon sx={{ fontSize: 48, color: '#e2e8f0', mb: 1 }} />
            <div style={{ fontSize: 16, fontWeight: 600, color: '#64748b', marginTop: 12 }}>Không tìm thấy cửa hàng nào</div>
            <div style={{ fontSize: 14, marginTop: 6 }}>Thử tìm kiếm với từ khóa khác</div>
          </div>
        ) : (
          <>
            <div style={{ fontSize: 14, color: '#94a3b8', marginBottom: 16 }}>
              Tìm thấy <strong style={{ color: '#334155' }}>{filtered.length}</strong> cửa hàng
            </div>
            <motion.div
              variants={stagger} initial="hidden" animate="visible"
              style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}
            >
              {filtered.map(shop => {
                const meta = TYPE_META[shop.type] || TYPE_META.custom
                return (
                  <motion.div key={shop.id} variants={cardVariant}>
                    <Link to={`/store/${shop.id}`} style={{ textDecoration: 'none' }}>
                      <motion.div
                        whileHover={{ y: -4, boxShadow: '0 12px 40px rgba(0,0,0,0.1)' }}
                        style={{
                          background: 'white', borderRadius: 18,
                          border: '1px solid #f1f5f9',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                          overflow: 'hidden', cursor: 'pointer',
                          transition: 'box-shadow .2s',
                        }}
                      >
                        {/* Card banner */}
                        <div style={{
                          height: 80,
                          background: `linear-gradient(135deg, ${meta.color}22, ${meta.color}44)`,
                          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                          padding: '0 20px',
                        }}>
                          <div style={{
                            width: 48, height: 48, borderRadius: 14,
                            background: meta.bg,
                            border: `2px solid ${meta.color}30`,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: 24, boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                          }}>
                            {meta.icon}
                          </div>
                          <div style={{
                            padding: '4px 10px', borderRadius: 8,
                            background: meta.bg,
                            fontSize: 11, fontWeight: 700,
                            color: meta.color, letterSpacing: 0.3,
                          }}>
                            {meta.label}
                          </div>
                        </div>

                        {/* Card body */}
                        <div style={{ padding: '16px 20px 18px' }}>
                          <div style={{ fontWeight: 800, fontSize: 16, color: '#0f172a', marginBottom: 8 }}>
                            {shop.name}
                          </div>

                          {shop.address && (
                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 5, fontSize: 13, color: '#64748b', marginBottom: 5 }}>
                              <LocationOnIcon sx={{ fontSize: 15, color: '#94a3b8', mt: '1px', flexShrink: 0 }} />
                              <span style={{ lineHeight: 1.4 }}>{shop.address}</span>
                            </div>
                          )}

                          {shop.phone && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 13, color: '#64748b', marginBottom: 14 }}>
                              <PhoneIcon sx={{ fontSize: 14, color: '#94a3b8' }} />
                              {shop.phone}
                            </div>
                          )}

                          <div style={{
                            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                            paddingTop: 12, borderTop: '1px solid #f1f5f9',
                          }}>
                            <span style={{ fontSize: 13, color: '#94a3b8' }}>
                              {shop.owner || 'Chủ shop'}
                            </span>
                            <div style={{
                              display: 'flex', alignItems: 'center', gap: 4,
                              fontSize: 13, fontWeight: 700, color: meta.color,
                            }}>
                              Xem shop <ArrowForwardIcon sx={{ fontSize: 14 }} />
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    </Link>
                  </motion.div>
                )
              })}
            </motion.div>
          </>
        )}
      </div>

      <style>{`
        @keyframes shimmer { 0% { background-position: 200% 0 } 100% { background-position: -200% 0 } }
        ::-webkit-scrollbar { display: none; }
      `}</style>
    </div>
  )
}

export default StorefrontListPage