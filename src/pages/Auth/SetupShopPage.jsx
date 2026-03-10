import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { createShop } from '../../api/shopsApi'
import { createCategory } from '../../api/categoriesApi'

const STEPS = ['Thông tin shop', 'Loại hình kinh doanh', 'Hoàn tất']

const BUSINESS_TYPES = [
  { key: 'food',     label: 'Quán ăn / F&B',       icon: '🍔', color: '#F97316' },
  { key: 'fashion',  label: 'Shop thời trang',       icon: '👗', color: '#EC4899' },
  { key: 'retail',   label: 'Tạp hóa / Bán lẻ',     icon: '🛒', color: '#F59E0B' },
  { key: 'pharmacy', label: 'Nhà thuốc',             icon: '💊', color: '#0EA5E9' },
  { key: 'service',  label: 'Dịch vụ sửa chữa',     icon: '🔧', color: '#6366F1' },
  { key: 'custom',   label: 'Tùy chỉnh',             icon: '⚙️', color: '#64748b' },
]

const TEMPLATES = {
  food:     [{ name: 'Món chính', icon: '🍛', color: '#F97316' }, { name: 'Đồ uống', icon: '🥤', color: '#22C55E' }, { name: 'Ăn vặt', icon: '🍟', color: '#EAB308' }],
  fashion:  [{ name: 'Quần áo nam', icon: '🧥', color: '#0EA5E9' }, { name: 'Quần áo nữ', icon: '👗', color: '#EC4899' }, { name: 'Phụ kiện', icon: '👜', color: '#8B5CF6' }],
  retail:   [{ name: 'Đồ khô', icon: '📦', color: '#F97316' }, { name: 'Đồ tươi sống', icon: '🥬', color: '#22C55E' }],
  pharmacy: [{ name: 'Thuốc kê đơn', icon: '💊', color: '#0EA5E9' }, { name: 'Thực phẩm chức năng', icon: '🧴', color: '#22C55E' }],
  service:  [{ name: 'Dịch vụ chính', icon: '🛠️', color: '#6366F1' }, { name: 'Phụ tùng', icon: '⚙️', color: '#F59E0B' }],
  custom:   [],
}

const slideVariant = {
  hidden:  { opacity: 0, x: 30 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } },
  exit:    { opacity: 0, x: -30, transition: { duration: 0.2 } },
}

// ── Reusable styled input ─────────────────────────────────────────────────────
const Field = ({ label, value, onChange, type = 'text', placeholder }) => (
  <div style={{ marginBottom: 16 }}>
    <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6, letterSpacing: .3 }}>
      {label}
    </label>
    <input
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder || label}
      style={{
        width: '100%', boxSizing: 'border-box',
        padding: '11px 14px', borderRadius: 10,
        border: '1.5px solid #e2e8f0',
        background: '#f8fafc', fontSize: 14,
        outline: 'none', fontFamily: 'inherit',
        transition: 'border .2s, box-shadow .2s',
      }}
      onFocus={e => { e.target.style.borderColor = '#16a34a'; e.target.style.boxShadow = '0 0 0 3px rgba(22,163,74,0.1)' }}
      onBlur={e => { e.target.style.borderColor = '#e2e8f0'; e.target.style.boxShadow = 'none' }}
    />
  </div>
)

const SetupShopPage = () => {
  const navigate = useNavigate()
  const { user, isAuthenticated, attachShopToUser } = useAuth()

  const [step, setStep] = useState(0)
  const [selectedType, setSelectedType] = useState(null)
  const [form, setForm] = useState({ name: '', phone: '', address: '' })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  // Redirect nếu chưa đăng nhập
  if (!isAuthenticated) { navigate('/login'); return null }

  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }))

  const selectedTypeData = BUSINESS_TYPES.find(t => t.key === selectedType)

  const handleNext = async () => {
    setError('')

    if (step === 0) {
      if (!form.name.trim() || !form.phone.trim()) {
        setError('Vui lòng nhập đầy đủ tên shop và số điện thoại.')
        return
      }
      setStep(1)
      return
    }

    if (step === 1) {
      if (!selectedType) {
        setError('Vui lòng chọn loại hình kinh doanh.')
        return
      }
      setStep(2)
      return
    }

    // Step 2 — Submit
    if (!user?.id) {
      setError('Phiên đăng nhập không hợp lệ. Vui lòng đăng nhập lại.')
      navigate('/login', { replace: true })
      return
    }

    try {
      setSubmitting(true)

      // 1. Tạo shop
      const newShop = await createShop({
        name: form.name.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        owner: user.name || user.email,
        type: selectedType,
        logo: '',
        theme: selectedType === 'food' ? 'green' : selectedType === 'fashion' ? 'rose' : 'slate',
        currency: 'VND',
      })

      // 2. Tạo categories mẫu
      const templates = TEMPLATES[selectedType] || []
      await Promise.all(templates.map(c => createCategory({ ...c, shopId: newShop.id })))

      // 3. Gắn shopId vào user
      await attachShopToUser(newShop.id)

      navigate('/', { replace: true })
    } catch (err) {
      setError(err.message || 'Có lỗi xảy ra, vui lòng thử lại.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      background: 'linear-gradient(135deg, #f0fdf4 0%, #f8fafc 60%, #ecfdf5 100%)',
      fontFamily: "'Be Vietnam Pro', sans-serif",
    }}>
      {/* ── Left decorative panel ── */}
      <motion.div
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        style={{
          width: 340, flexShrink: 0,
          background: 'linear-gradient(160deg, #16a34a 0%, #15803d 55%, #14532d 100%)',
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          padding: 40, position: 'relative', overflow: 'hidden',
        }}
        className="hidden-mobile"
      >
        {/* Decorative rings */}
        {[200, 310, 420].map((s, i) => (
          <div key={i} style={{
            position: 'absolute', width: s, height: s, borderRadius: '50%',
            border: '1px solid rgba(255,255,255,0.08)',
            top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
          }} />
        ))}

        {/* Step progress on left */}
        <div style={{ position: 'relative', zIndex: 1, width: '100%' }}>
          <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            style={{ textAlign: 'center', marginBottom: 40 }}>
            <div style={{ fontSize: 52 }}>
              {step === 0 ? '🏪' : step === 1 ? (selectedTypeData?.icon || '🎯') : '🎉'}
            </div>
          </motion.div>

          <div style={{ color: 'white' }}>
            {STEPS.map((label, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
                <div style={{
                  width: 32, height: 32, borderRadius: '50%',
                  background: i < step ? '#22c55e' : i === step ? 'white' : 'rgba(255,255,255,0.2)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 13, fontWeight: 700, flexShrink: 0,
                  color: i === step ? '#16a34a' : 'white',
                  boxShadow: i === step ? '0 0 0 4px rgba(255,255,255,0.2)' : 'none',
                  transition: 'all .3s',
                }}>
                  {i < step ? '✓' : i + 1}
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: i === step ? 700 : 400, opacity: i === step ? 1 : 0.6 }}>
                    {label}
                  </div>
                  {i === step && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                      style={{ fontSize: 11, opacity: 0.7, marginTop: 2 }}>
                      {i === 0 ? 'Nhập thông tin shop của bạn' : i === 1 ? 'Chọn ngành kinh doanh' : 'Xác nhận và hoàn tất'}
                    </motion.div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Selected type preview */}
          <AnimatePresence>
            {selectedTypeData && step >= 1 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                style={{
                  marginTop: 24,
                  background: 'rgba(255,255,255,0.12)',
                  backdropFilter: 'blur(8px)',
                  borderRadius: 14, padding: '14px 18px',
                }}
              >
                <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: 11, marginBottom: 4 }}>Đã chọn</div>
                <div style={{ color: 'white', fontWeight: 700, fontSize: 15 }}>
                  {selectedTypeData.icon} {selectedTypeData.label}
                </div>
                <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: 12, marginTop: 4 }}>
                  {(TEMPLATES[selectedType] || []).length > 0
                    ? `${TEMPLATES[selectedType].length} danh mục mẫu sẽ được tạo`
                    : 'Bạn sẽ tự tạo danh mục'}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* ── Right form panel ── */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '32px 24px' }}>
        <div style={{ width: '100%', maxWidth: 480 }}>

          {/* Logo */}
          <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}
            style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 32 }}>
            <div style={{
              width: 40, height: 40, borderRadius: 12,
              background: 'linear-gradient(135deg, #16a34a, #22c55e)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20,
            }}>🏪</div>
            <span style={{ fontWeight: 700, fontSize: 18, color: '#0f172a' }}>BizBoard</span>
          </motion.div>

          {/* Step content */}
          <AnimatePresence mode="wait">

            {/* ── Step 0: Thông tin ── */}
            {step === 0 && (
              <motion.div key="s0" variants={slideVariant} initial="hidden" animate="visible" exit="exit">
                <h2 style={{ fontSize: 24, fontWeight: 800, color: '#0f172a', margin: '0 0 6px' }}>
                  Thông tin shop của bạn
                </h2>
                <p style={{ color: '#64748b', fontSize: 14, marginBottom: 28 }}>
                  Đây là thông tin hiển thị cho khách hàng và trên dashboard.
                </p>
                <Field label="Tên shop *" value={form.name} onChange={set('name')} placeholder="VD: Quán Ăn Minh Châu" />
                <Field label="Số điện thoại *" value={form.phone} onChange={set('phone')} placeholder="VD: 0901234567" type="tel" />
                <Field label="Địa chỉ" value={form.address} onChange={set('address')} placeholder="VD: 123 Lê Lợi, TP.HCM" />
              </motion.div>
            )}

            {/* ── Step 1: Loại hình ── */}
            {step === 1 && (
              <motion.div key="s1" variants={slideVariant} initial="hidden" animate="visible" exit="exit">
                <h2 style={{ fontSize: 24, fontWeight: 800, color: '#0f172a', margin: '0 0 6px' }}>
                  Loại hình kinh doanh
                </h2>
                <p style={{ color: '#64748b', fontSize: 14, marginBottom: 24 }}>
                  Hệ thống sẽ tạo sẵn danh mục phù hợp cho bạn.
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  {BUSINESS_TYPES.map((type) => (
                    <motion.button
                      key={type.key}
                      whileHover={{ scale: 1.02, y: -2 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setSelectedType(type.key)}
                      style={{
                        display: 'flex', flexDirection: 'column',
                        alignItems: 'flex-start', gap: 6,
                        padding: '16px 18px', borderRadius: 14,
                        border: selectedType === type.key
                          ? `2px solid ${type.color}`
                          : '2px solid #e2e8f0',
                        background: selectedType === type.key
                          ? `${type.color}10`
                          : 'white',
                        cursor: 'pointer', textAlign: 'left',
                        transition: 'all .2s', fontFamily: 'inherit',
                        boxShadow: selectedType === type.key
                          ? `0 4px 16px ${type.color}25`
                          : '0 1px 4px rgba(0,0,0,0.04)',
                      }}
                    >
                      <span style={{ fontSize: 26 }}>{type.icon}</span>
                      <span style={{
                        fontSize: 13, fontWeight: 600,
                        color: selectedType === type.key ? type.color : '#374151',
                      }}>
                        {type.label}
                      </span>
                      {selectedType === type.key && TEMPLATES[type.key]?.length > 0 && (
                        <span style={{ fontSize: 11, color: type.color, opacity: 0.8 }}>
                          ✓ {TEMPLATES[type.key].length} danh mục mẫu
                        </span>
                      )}
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* ── Step 2: Hoàn tất ── */}
            {step === 2 && (
              <motion.div key="s2" variants={slideVariant} initial="hidden" animate="visible" exit="exit">
                <h2 style={{ fontSize: 24, fontWeight: 800, color: '#0f172a', margin: '0 0 6px' }}>
                  Xác nhận thông tin 🎉
                </h2>
                <p style={{ color: '#64748b', fontSize: 14, marginBottom: 24 }}>
                  Kiểm tra lại trước khi tạo shop nhé!
                </p>

                {/* Summary card */}
                <div style={{ background: '#f8fafc', borderRadius: 16, padding: 20, marginBottom: 16, border: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
                    <div style={{
                      width: 52, height: 52, borderRadius: 14,
                      background: `linear-gradient(135deg, ${selectedTypeData?.color || '#16a34a'}22, ${selectedTypeData?.color || '#16a34a'}44)`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26,
                    }}>
                      {selectedTypeData?.icon}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 16, color: '#0f172a' }}>{form.name}</div>
                      <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>{selectedTypeData?.label}</div>
                    </div>
                  </div>

                  {[
                    ['📞', 'Điện thoại', form.phone],
                    ['📍', 'Địa chỉ', form.address || '(chưa nhập)'],
                    ['👤', 'Chủ shop', user?.name || user?.email],
                  ].map(([icon, label, val]) => (
                    <div key={label} style={{ display: 'flex', gap: 10, marginBottom: 8, fontSize: 13 }}>
                      <span>{icon}</span>
                      <span style={{ color: '#94a3b8', minWidth: 80 }}>{label}</span>
                      <span style={{ color: '#334155', fontWeight: 500 }}>{val}</span>
                    </div>
                  ))}
                </div>

                {/* Categories preview */}
                {(TEMPLATES[selectedType] || []).length > 0 && (
                  <div style={{ fontSize: 13, color: '#64748b', marginBottom: 8 }}>
                    <span style={{ fontWeight: 600, color: '#374151' }}>Danh mục sẽ được tạo: </span>
                    {TEMPLATES[selectedType].map(c => `${c.icon} ${c.name}`).join(' · ')}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Error */}
          {error && (
            <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
              style={{
                background: '#fef2f2', border: '1px solid #fecaca',
                borderRadius: 10, padding: '10px 14px',
                color: '#dc2626', fontSize: 13, margin: '16px 0 0',
              }}>
              ⚠️ {error}
            </motion.div>
          )}

          {/* Navigation buttons */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 28 }}>
            <motion.button
              whileHover={step > 0 ? { scale: 1.02 } : {}}
              onClick={() => step > 0 && setStep(s => s - 1)}
              disabled={step === 0}
              style={{
                padding: '11px 22px', borderRadius: 10,
                border: '1.5px solid #e2e8f0',
                background: 'white', cursor: step === 0 ? 'not-allowed' : 'pointer',
                fontSize: 14, fontWeight: 600, color: step === 0 ? '#cbd5e1' : '#475569',
                fontFamily: 'inherit', transition: 'all .2s',
              }}
            >
              ← Quay lại
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
              onClick={handleNext}
              disabled={submitting}
              style={{
                padding: '11px 28px', borderRadius: 10,
                background: submitting ? '#86efac' : 'linear-gradient(135deg, #16a34a, #22c55e)',
                color: 'white', border: 'none',
                fontSize: 14, fontWeight: 700, cursor: submitting ? 'not-allowed' : 'pointer',
                fontFamily: 'inherit',
                boxShadow: '0 4px 14px rgba(22,163,74,0.3)',
                display: 'flex', alignItems: 'center', gap: 8,
              }}
            >
              {submitting ? (
                <>
                  <span style={{ width: 14, height: 14, border: '2px solid white', borderTopColor: 'transparent', borderRadius: '50%', display: 'inline-block', animation: 'spin .6s linear infinite' }} />
                  Đang tạo shop...
                </>
              ) : step === 2 ? '🚀 Tạo shop ngay' : 'Tiếp tục →'}
            </motion.button>
          </div>

          {/* Progress dots */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginTop: 24 }}>
            {STEPS.map((_, i) => (
              <div key={i} style={{
                width: i === step ? 20 : 6, height: 6, borderRadius: 3,
                background: i <= step ? '#16a34a' : '#e2e8f0',
                transition: 'all .3s',
              }} />
            ))}
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) { .hidden-mobile { display: none !important; } }
        @keyframes spin { to { transform: rotate(360deg); } }
        * { box-sizing: border-box; }
      `}</style>
    </div>
  )
}

export default SetupShopPage