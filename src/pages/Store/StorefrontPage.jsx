import { useEffect, useState, useMemo } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import StorefrontIcon from '@mui/icons-material/Storefront'
import LocationOnIcon from '@mui/icons-material/LocationOn'
import PhoneIcon from '@mui/icons-material/Phone'
import SearchIcon from '@mui/icons-material/Search'
import CloseIcon from '@mui/icons-material/Close'
import InventoryIcon from '@mui/icons-material/Inventory'
import CategoryIcon from '@mui/icons-material/Category'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import { getShopById } from '../../api/shopsApi'
import { getProductsByShop } from '../../api/productsApi'
import { getCategoriesByShop } from '../../api/categoriesApi'
import { formatCurrencyVND } from '../../utils/format'

const TYPE_META = {
  food:     { color: '#f97316', bg: '#fff7ed', icon: '🍔' },
  fashion:  { color: '#ec4899', bg: '#fdf2f8', icon: '👗' },
  retail:   { color: '#f59e0b', bg: '#fffbeb', icon: '🛒' },
  pharmacy: { color: '#0ea5e9', bg: '#f0f9ff', icon: '💊' },
  service:  { color: '#6366f1', bg: '#eef2ff', icon: '🔧' },
  custom:   { color: '#16a34a', bg: '#f0fdf4', icon: '🏪' },
}

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
}

const cardV = {
  hidden:  { opacity: 0, y: 20, scale: 0.97 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } },
}

// ── Product Detail Modal ───────────────────────────────────────────────────────
const ProductModal = ({ product, category, meta, onClose }) => {
  if (!product) return null
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}
        style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(6px)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.88, y: 32 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          onClick={e => e.stopPropagation()}
          style={{
            background: 'white', borderRadius: 24,
            width: '100%', maxWidth: 460,
            overflow: 'hidden',
            boxShadow: '0 32px 80px rgba(0,0,0,0.2)',
            fontFamily: "'Be Vietnam Pro', sans-serif",
          }}
        >
          {/* Modal image/banner */}
          <div style={{
            height: 180,
            background: `linear-gradient(135deg, ${meta.color}20, ${meta.color}45)`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            position: 'relative',
          }}>
            <div style={{ fontSize: 72 }}>
              {category?.icon || meta.icon}
            </div>
            <button onClick={onClose} style={{
              position: 'absolute', top: 14, right: 14,
              background: 'rgba(255,255,255,0.8)', backdropFilter: 'blur(4px)',
              border: 'none', borderRadius: '50%',
              width: 32, height: 32, display: 'flex',
              alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer',
            }}>
              <CloseIcon sx={{ fontSize: 18, color: '#475569' }} />
            </button>
          </div>

          {/* Modal body */}
          <div style={{ padding: '24px 28px 28px' }}>
            {/* Category badge */}
            {category && (
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 5,
                background: meta.bg, borderRadius: 8,
                padding: '4px 10px', fontSize: 12,
                fontWeight: 700, color: meta.color, marginBottom: 10,
              }}>
                <CategoryIcon sx={{ fontSize: 13 }} />
                {category.name}
              </div>
            )}

            <h2 style={{ fontSize: 22, fontWeight: 800, color: '#0f172a', margin: '0 0 10px', lineHeight: 1.3 }}>
              {product.name}
            </h2>

            <div style={{ fontSize: 28, fontWeight: 800, color: meta.color, marginBottom: 16 }}>
              {formatCurrencyVND(product.price)}
            </div>

            {/* Info rows */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                ['Đơn vị', product.unit || '—'],
                ['Tình trạng', product.status === 'active'
                  ? <span style={{ color: '#16a34a', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}><CheckCircleIcon sx={{ fontSize: 15 }} /> Còn hàng</span>
                  : <span style={{ color: '#ef4444', fontWeight: 700 }}>Hết hàng</span>
                ],
              ].map(([label, val]) => (
                <div key={label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', background: '#f8fafc', borderRadius: 10 }}>
                  <span style={{ fontSize: 13, color: '#94a3b8', fontWeight: 500 }}>{label}</span>
                  <span style={{ fontSize: 14, color: '#334155', fontWeight: 600 }}>{val}</span>
                </div>
              ))}
            </div>

            <button
              onClick={onClose}
              style={{
                marginTop: 20, width: '100%',
                padding: '13px', borderRadius: 12, border: 'none',
                background: '#f1f5f9', color: '#475569',
                fontSize: 14, fontWeight: 700,
                cursor: 'pointer', fontFamily: 'inherit',
              }}
            >
              Đóng
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

// ── Main ──────────────────────────────────────────────────────────────────────
const StorefrontPage = () => {
  const { shopId } = useParams()
  const navigate = useNavigate()

  const [shop, setShop] = useState(null)
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [activeCat, setActiveCat] = useState('all')
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    Promise.all([
      getShopById(shopId),
      getProductsByShop(shopId),
      getCategoriesByShop(shopId),
    ]).then(([s, p, c]) => {
      setShop(s); setProducts(p); setCategories(c)
    }).finally(() => setLoading(false))
  }, [shopId])

  const meta = TYPE_META[shop?.type] || TYPE_META.custom

  const activeProducts = useMemo(() => {
    return products.filter(p => {
      if (p.status !== 'active') return false
      if (activeCat !== 'all' && String(p.categoryId) !== String(activeCat)) return false
      if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false
      return true
    })
  }, [products, activeCat, search])

  const getCat = (catId) => categories.find(c => c.id === catId)

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Be Vietnam Pro', sans-serif" }}>
      <div style={{ textAlign: 'center', color: '#94a3b8' }}>
        <div style={{ width: 40, height: 40, border: '3px solid #e2e8f0', borderTopColor: '#16a34a', borderRadius: '50%', animation: 'spin .7s linear infinite', margin: '0 auto 12px' }} />
        Đang tải...
      </div>
    </div>
  )

  if (!shop) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'Be Vietnam Pro', sans-serif" }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>🔍</div>
        <div style={{ fontSize: 18, fontWeight: 700, color: '#334155' }}>Không tìm thấy shop</div>
        <button onClick={() => navigate('/store')} style={{ marginTop: 16, padding: '10px 20px', borderRadius: 10, border: 'none', background: '#16a34a', color: 'white', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
          Quay lại
        </button>
      </div>
    </div>
  )

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', fontFamily: "'Be Vietnam Pro', sans-serif" }}>

      {/* ── Shop hero ── */}
      <div style={{
        background: `linear-gradient(135deg, ${meta.color} 0%, ${meta.color}cc 100%)`,
        padding: '0 24px', position: 'relative', overflow: 'hidden',
      }}>
        {[300, 500, 700].map((s, i) => (
          <div key={i} style={{
            position: 'absolute', width: s, height: s, borderRadius: '50%',
            border: '1px solid rgba(255,255,255,0.08)',
            top: '50%', right: -s / 4, transform: 'translateY(-50%)',
          }} />
        ))}

        <div style={{ maxWidth: 960, margin: '0 auto', padding: '28px 0 36px', position: 'relative', zIndex: 1 }}>
          {/* Back + nav */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
            <button
              onClick={() => navigate('/store')}
              style={{
                display: 'flex', alignItems: 'center', gap: 6,
                background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)',
                border: '1px solid rgba(255,255,255,0.2)',
                color: 'white', borderRadius: 10, padding: '8px 14px',
                fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
              }}
            >
              <ArrowBackIcon sx={{ fontSize: 16 }} /> Tất cả shop
            </button>
            <Link to="/login" style={{ textDecoration: 'none' }}>
              <div style={{
                display: 'flex', alignItems: 'center', gap: 6,
                background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)',
                border: '1px solid rgba(255,255,255,0.2)',
                color: 'white', borderRadius: 10, padding: '8px 14px',
                fontSize: 13, fontWeight: 600,
              }}>
                <StorefrontIcon sx={{ fontSize: 16 }} /> Quản lý shop
              </div>
            </Link>
          </div>

          {/* Shop info */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            style={{ display: 'flex', alignItems: 'flex-start', gap: 20 }}>
            <div style={{
              width: 72, height: 72, borderRadius: 20,
              background: 'rgba(255,255,255,0.2)',
              backdropFilter: 'blur(8px)',
              border: '2px solid rgba(255,255,255,0.3)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 36, flexShrink: 0,
            }}>
              {meta.icon}
            </div>
            <div>
              <h1 style={{ color: 'white', fontSize: 28, fontWeight: 800, margin: '0 0 8px', lineHeight: 1.2 }}>
                {shop.name}
              </h1>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
                {shop.address && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'rgba(255,255,255,0.8)', fontSize: 13 }}>
                    <LocationOnIcon sx={{ fontSize: 15 }} />{shop.address}
                  </div>
                )}
                {shop.phone && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'rgba(255,255,255,0.8)', fontSize: 13 }}>
                    <PhoneIcon sx={{ fontSize: 15 }} />{shop.phone}
                  </div>
                )}
              </div>
            </div>
          </motion.div>

          {/* Stats pills */}
          <div style={{ display: 'flex', gap: 10, marginTop: 20, flexWrap: 'wrap' }}>
            {[
              { icon: InventoryIcon, label: `${products.filter(p => p.status === 'active').length} sản phẩm` },
              { icon: CategoryIcon,  label: `${categories.length} danh mục` },
            ].map(({ icon: Icon, label }) => (
              <div key={label} style={{
                display: 'flex', alignItems: 'center', gap: 6,
                background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)',
                border: '1px solid rgba(255,255,255,0.2)',
                borderRadius: 20, padding: '5px 14px',
                color: 'white', fontSize: 13, fontWeight: 600,
              }}>
                <Icon sx={{ fontSize: 15 }} />{label}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Sticky filter bar ── */}
      <div style={{ background: 'white', borderBottom: '1px solid #f1f5f9', position: 'sticky', top: 0, zIndex: 10 }}>
        <div style={{ maxWidth: 960, margin: '0 auto', padding: '0 24px' }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '12px 0' }}>
            {/* Search */}
            <div style={{ position: 'relative', flex: 1, maxWidth: 300 }}>
              <SearchIcon sx={{ fontSize: 18, color: '#94a3b8', position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Tìm sản phẩm..."
                style={{
                  width: '100%', boxSizing: 'border-box',
                  padding: '9px 12px 9px 36px',
                  borderRadius: 10, border: '1.5px solid #e2e8f0',
                  fontSize: 13, outline: 'none', fontFamily: 'inherit',
                  background: '#f8fafc',
                }}
                onFocus={e => e.target.style.borderColor = meta.color}
                onBlur={e => e.target.style.borderColor = '#e2e8f0'}
              />
            </div>

            {/* Category chips */}
            <div style={{ display: 'flex', gap: 6, overflowX: 'auto', scrollbarWidth: 'none' }}>
              <button
                onClick={() => setActiveCat('all')}
                style={{
                  flexShrink: 0, padding: '7px 14px', borderRadius: 20,
                  border: activeCat === 'all' ? `1.5px solid ${meta.color}` : '1.5px solid #e2e8f0',
                  background: activeCat === 'all' ? meta.bg : 'white',
                  color: activeCat === 'all' ? meta.color : '#64748b',
                  fontWeight: activeCat === 'all' ? 700 : 500,
                  fontSize: 13, cursor: 'pointer', fontFamily: 'inherit',
                  transition: 'all .15s', whiteSpace: 'nowrap',
                }}
              >
                Tất cả
              </button>
              {categories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCat(String(cat.id))}
                  style={{
                    flexShrink: 0, padding: '7px 14px', borderRadius: 20,
                    border: activeCat === String(cat.id) ? `1.5px solid ${cat.color || meta.color}` : '1.5px solid #e2e8f0',
                    background: activeCat === String(cat.id) ? `${cat.color || meta.color}15` : 'white',
                    color: activeCat === String(cat.id) ? (cat.color || meta.color) : '#64748b',
                    fontWeight: activeCat === String(cat.id) ? 700 : 500,
                    fontSize: 13, cursor: 'pointer', fontFamily: 'inherit',
                    transition: 'all .15s', whiteSpace: 'nowrap',
                    display: 'flex', alignItems: 'center', gap: 5,
                  }}
                >
                  {cat.icon && <span>{cat.icon}</span>}
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Product grid ── */}
      <div style={{ maxWidth: 960, margin: '0 auto', padding: '28px 24px 48px' }}>
        {activeProducts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0', color: '#94a3b8' }}>
            <InventoryIcon sx={{ fontSize: 48, color: '#e2e8f0' }} />
            <div style={{ fontSize: 15, fontWeight: 600, color: '#64748b', marginTop: 12 }}>Không có sản phẩm nào</div>
            <div style={{ fontSize: 13, marginTop: 6 }}>Thử chọn danh mục khác hoặc xoá bộ lọc</div>
          </div>
        ) : (
          <motion.div
            variants={stagger} initial="hidden" animate="visible"
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16 }}
          >
            {activeProducts.map(product => {
              const cat = getCat(product.categoryId)
              return (
                <motion.div key={product.id} variants={cardV}>
                  <motion.div
                    whileHover={{ y: -4, boxShadow: `0 12px 36px ${meta.color}20` }}
                    onClick={() => setSelected(product)}
                    style={{
                      background: 'white', borderRadius: 16,
                      border: '1px solid #f1f5f9',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                      overflow: 'hidden', cursor: 'pointer',
                      transition: 'box-shadow .2s',
                    }}
                  >
                    {/* Product image placeholder */}
                    <div style={{
                      height: 120,
                      background: `linear-gradient(135deg, ${cat?.color || meta.color}18, ${cat?.color || meta.color}32)`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 44,
                    }}>
                      {cat?.icon || meta.icon}
                    </div>

                    <div style={{ padding: '12px 14px 14px' }}>
                      <div style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', marginBottom: 4, lineHeight: 1.3 }}>
                        {product.name}
                      </div>

                      {cat && (
                        <div style={{
                          display: 'inline-flex', alignItems: 'center', gap: 3,
                          fontSize: 11, fontWeight: 600,
                          color: cat.color || meta.color,
                          background: `${cat.color || meta.color}12`,
                          borderRadius: 6, padding: '2px 7px', marginBottom: 8,
                        }}>
                          {cat.icon} {cat.name}
                        </div>
                      )}

                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{ fontSize: 16, fontWeight: 800, color: meta.color }}>
                          {formatCurrencyVND(product.price)}
                        </div>
                        <div style={{ fontSize: 11, color: '#94a3b8' }}>
                          /{product.unit || 'cái'}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </motion.div>
              )
            })}
          </motion.div>
        )}
      </div>

      {/* Product modal */}
      {selected && (
        <ProductModal
          product={selected}
          category={getCat(selected.categoryId)}
          meta={meta}
          onClose={() => setSelected(null)}
        />
      )}

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        ::-webkit-scrollbar { display: none; }
      `}</style>
    </div>
  )
}

export default StorefrontPage