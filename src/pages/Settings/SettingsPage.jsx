import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useShop } from '../../context/ShopContext'
import { useAuth } from '../../context/AuthContext'
import { updateShop } from '../../api/shopsApi'
import { updateUser } from '../../api/authApi'

const THEMES = [
  { key: 'green',  label: 'Xanh lá',   color: '#16a34a' },
  { key: 'rose',   label: 'Hồng',       color: '#e11d48' },
  { key: 'blue',   label: 'Xanh dương', color: '#2563eb' },
  { key: 'orange', label: 'Cam',        color: '#ea580c' },
  { key: 'slate',  label: 'Xám',        color: '#475569' },
]

const CURRENCIES = ['VND', 'USD', 'EUR']

// ── Reusable Field ────────────────────────────────────────────────────────────
const Field = ({ label, value, onChange, type = 'text', placeholder, disabled }) => (
  <div>
    <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 6, letterSpacing: .3 }}>
      {label}
    </label>
    <input
      type={type} value={value} onChange={onChange}
      placeholder={placeholder} disabled={disabled}
      style={{
        width: '100%', boxSizing: 'border-box',
        padding: '10px 14px', borderRadius: 10,
        border: '1.5px solid #e2e8f0',
        background: disabled ? '#f1f5f9' : '#f8fafc',
        fontSize: 14, outline: 'none',
        fontFamily: 'inherit', color: disabled ? '#94a3b8' : '#0f172a',
        transition: 'border .2s, box-shadow .2s',
        cursor: disabled ? 'not-allowed' : 'text',
      }}
      onFocus={e => { if (!disabled) { e.target.style.borderColor = '#16a34a'; e.target.style.boxShadow = '0 0 0 3px rgba(22,163,74,0.1)' }}}
      onBlur={e => { e.target.style.borderColor = '#e2e8f0'; e.target.style.boxShadow = 'none' }}
    />
  </div>
)

// ── Section card wrapper ──────────────────────────────────────────────────────
const Section = ({ title, desc, icon, children }) => (
  <motion.div
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    style={{
      background: 'white', borderRadius: 16,
      border: '1px solid #e2e8f0',
      boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
      overflow: 'hidden', marginBottom: 20,
    }}
  >
    <div style={{ padding: '18px 24px', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', gap: 12 }}>
      <div style={{
        width: 36, height: 36, borderRadius: 10,
        background: '#f0fdf4', display: 'flex',
        alignItems: 'center', justifyContent: 'center', fontSize: 18,
      }}>{icon}</div>
      <div>
        <div style={{ fontWeight: 700, fontSize: 15, color: '#0f172a' }}>{title}</div>
        {desc && <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 1 }}>{desc}</div>}
      </div>
    </div>
    <div style={{ padding: '20px 24px' }}>{children}</div>
  </motion.div>
)

// ── Toast ─────────────────────────────────────────────────────────────────────
const Toast = ({ msg, type }) => msg ? (
  <motion.div
    initial={{ opacity: 0, y: 16, scale: 0.95 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    exit={{ opacity: 0, y: 8 }}
    style={{
      position: 'fixed', bottom: 24, right: 24, zIndex: 999,
      background: type === 'error' ? '#fef2f2' : '#f0fdf4',
      border: `1px solid ${type === 'error' ? '#fecaca' : '#bbf7d0'}`,
      color: type === 'error' ? '#dc2626' : '#15803d',
      borderRadius: 12, padding: '12px 18px',
      fontSize: 14, fontWeight: 600,
      boxShadow: '0 8px 24px rgba(0,0,0,0.1)',
    }}
  >
    {type === 'error' ? '⚠️' : '✅'} {msg}
  </motion.div>
) : null

// ── Main ──────────────────────────────────────────────────────────────────────
const SettingsPage = () => {
  const { shop, setShop } = useShop()
  const { user } = useAuth()

  // Shop form
  const [shopForm, setShopForm] = useState({ name: '', phone: '', address: '', owner: '', currency: 'VND', theme: 'green' })
  const [savingShop, setSavingShop] = useState(false)

  // Password form
  const [pwForm, setPwForm] = useState({ current: '', next: '', confirm: '' })
  const [savingPw, setSavingPw] = useState(false)
  const [showPw, setShowPw] = useState(false)

  // Toast
  const [toast, setToast] = useState({ msg: '', type: 'success' })

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast({ msg: '', type: 'success' }), 3000)
  }

  // Sync shop → form
  useEffect(() => {
    if (shop) {
      setShopForm({
        name: shop.name || '',
        phone: shop.phone || '',
        address: shop.address || '',
        owner: shop.owner || '',
        currency: shop.currency || 'VND',
        theme: shop.theme || 'green',
      })
    }
  }, [shop])

  const setS = (k) => (e) => setShopForm(p => ({ ...p, [k]: e.target.value }))

  // ── Save shop info ────────────────────────────────────────────────────────
  const handleSaveShop = async () => {
    if (!shopForm.name.trim()) { showToast('Tên shop không được để trống.', 'error'); return }
    setSavingShop(true)
    try {
      const updated = await updateShop(shop.id, shopForm)
      setShop(updated)
      showToast('Đã lưu thông tin shop!')
    } catch {
      showToast('Lưu thất bại, thử lại nhé!', 'error')
    } finally {
      setSavingShop(false)
    }
  }

  // ── Save password ─────────────────────────────────────────────────────────
  const handleSavePw = async () => {
    if (!pwForm.current) { showToast('Vui lòng nhập mật khẩu hiện tại.', 'error'); return }
    if (pwForm.current !== user?.password) { showToast('Mật khẩu hiện tại không đúng.', 'error'); return }
    if (pwForm.next.length < 6) { showToast('Mật khẩu mới tối thiểu 6 ký tự.', 'error'); return }
    if (pwForm.next !== pwForm.confirm) { showToast('Mật khẩu xác nhận không khớp.', 'error'); return }

    setSavingPw(true)
    try {
      await updateUser(user.id, { password: pwForm.next })
      setPwForm({ current: '', next: '', confirm: '' })
      showToast('Đã đổi mật khẩu thành công!')
    } catch {
      showToast('Đổi mật khẩu thất bại.', 'error')
    } finally {
      setSavingPw(false)
    }
  }

  const Btn = ({ onClick, loading, children, variant = 'primary' }) => (
    <motion.button
      whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}
      onClick={onClick} disabled={loading}
      style={{
        padding: '10px 22px', borderRadius: 10, border: 'none',
        background: loading
          ? '#d1fae5'
          : variant === 'primary'
            ? 'linear-gradient(135deg, #16a34a, #22c55e)'
            : '#f1f5f9',
        color: variant === 'primary' ? 'white' : '#475569',
        fontSize: 14, fontWeight: 700,
        cursor: loading ? 'not-allowed' : 'pointer',
        fontFamily: 'inherit',
        boxShadow: variant === 'primary' ? '0 4px 12px rgba(22,163,74,0.2)' : 'none',
        display: 'flex', alignItems: 'center', gap: 6,
        transition: 'background .2s',
      }}
    >
      {loading && <span style={{ width: 12, height: 12, border: '2px solid white', borderTopColor: 'transparent', borderRadius: '50%', display: 'inline-block', animation: 'spin .6s linear infinite' }} />}
      {children}
    </motion.button>
  )

  if (!shop) return (
    <div style={{ textAlign: 'center', padding: 60, color: '#94a3b8', fontSize: 14 }}>
      Đang tải thông tin shop...
    </div>
  )

  return (
    <div style={{ maxWidth: 680, fontFamily: "'Be Vietnam Pro', sans-serif" }}>

      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, color: '#0f172a', margin: 0 }}>Cài đặt shop</h1>
        <p style={{ color: '#94a3b8', fontSize: 14, marginTop: 4 }}>Quản lý thông tin và tuỳ chỉnh shop của bạn.</p>
      </motion.div>

      {/* ── 1. Thông tin cơ bản ── */}
      <Section title="Thông tin cơ bản" desc="Tên, địa chỉ và liên hệ hiển thị trên hệ thống" icon="🏪">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
          <Field label="Tên shop *" value={shopForm.name} onChange={setS('name')} placeholder="Tên shop của bạn" />
          <Field label="Số điện thoại" value={shopForm.phone} onChange={setS('phone')} placeholder="0901234567" />
          <Field label="Chủ shop" value={shopForm.owner} onChange={setS('owner')} placeholder="Tên chủ shop" />
          <Field label="Email tài khoản" value={user?.email || ''} disabled />
        </div>
        <Field label="Địa chỉ" value={shopForm.address} onChange={setS('address')} placeholder="Địa chỉ shop" />
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 20 }}>
          <Btn onClick={handleSaveShop} loading={savingShop}>💾 Lưu thông tin</Btn>
        </div>
      </Section>

      {/* ── 2. Tuỳ chỉnh giao diện ── */}
      <Section title="Tuỳ chỉnh" desc="Theme màu sắc và đơn vị tiền tệ" icon="🎨">
        <div style={{ marginBottom: 20 }}>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 10, letterSpacing: .3 }}>
            MÀU CHỦ ĐẠO
          </label>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {THEMES.map(t => (
              <motion.button
                key={t.key}
                whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.95 }}
                onClick={() => setShopForm(p => ({ ...p, theme: t.key }))}
                style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  padding: '8px 14px', borderRadius: 10,
                  border: shopForm.theme === t.key ? `2px solid ${t.color}` : '2px solid #e2e8f0',
                  background: shopForm.theme === t.key ? `${t.color}10` : 'white',
                  cursor: 'pointer', fontFamily: 'inherit',
                  fontSize: 13, fontWeight: shopForm.theme === t.key ? 700 : 500,
                  color: shopForm.theme === t.key ? t.color : '#475569',
                  transition: 'all .15s',
                }}
              >
                <div style={{ width: 14, height: 14, borderRadius: '50%', background: t.color }} />
                {t.label}
              </motion.button>
            ))}
          </div>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#475569', marginBottom: 8, letterSpacing: .3 }}>
            ĐƠN VỊ TIỀN TỆ
          </label>
          <div style={{ display: 'flex', gap: 8 }}>
            {CURRENCIES.map(c => (
              <motion.button
                key={c} whileTap={{ scale: 0.95 }}
                onClick={() => setShopForm(p => ({ ...p, currency: c }))}
                style={{
                  padding: '8px 18px', borderRadius: 10,
                  border: shopForm.currency === c ? '2px solid #16a34a' : '2px solid #e2e8f0',
                  background: shopForm.currency === c ? '#f0fdf4' : 'white',
                  color: shopForm.currency === c ? '#16a34a' : '#475569',
                  fontWeight: shopForm.currency === c ? 700 : 500,
                  fontSize: 13, cursor: 'pointer', fontFamily: 'inherit',
                  transition: 'all .15s',
                }}
              >
                {c}
              </motion.button>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 20 }}>
          <Btn onClick={handleSaveShop} loading={savingShop}>💾 Lưu tuỳ chỉnh</Btn>
        </div>
      </Section>

      {/* ── 3. Đổi mật khẩu ── */}
      <Section title="Bảo mật" desc="Đổi mật khẩu đăng nhập tài khoản" icon="🔒">
        <div style={{ display: 'grid', gap: 14 }}>
          <div style={{ position: 'relative' }}>
            <Field
              label="Mật khẩu hiện tại"
              type={showPw ? 'text' : 'password'}
              value={pwForm.current}
              onChange={e => setPwForm(p => ({ ...p, current: e.target.value }))}
              placeholder="Nhập mật khẩu hiện tại"
            />
            <button
              type="button"
              onClick={() => setShowPw(p => !p)}
              style={{
                position: 'absolute', right: 12, top: 34,
                background: 'none', border: 'none',
                cursor: 'pointer', fontSize: 15, color: '#94a3b8',
              }}
            >
              {showPw ? '🙈' : '👁'}
            </button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <Field
              label="Mật khẩu mới"
              type="password" value={pwForm.next}
              onChange={e => setPwForm(p => ({ ...p, next: e.target.value }))}
              placeholder="Tối thiểu 6 ký tự"
            />
            <Field
              label="Xác nhận mật khẩu mới"
              type="password" value={pwForm.confirm}
              onChange={e => setPwForm(p => ({ ...p, confirm: e.target.value }))}
              placeholder="Nhập lại mật khẩu mới"
            />
          </div>
        </div>

        {/* Password strength */}
        {pwForm.next && (
          <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
            {[1, 2, 3, 4].map(i => (
              <div key={i} style={{
                height: 4, flex: 1, borderRadius: 2,
                background: pwForm.next.length >= i * 3 ? (
                  pwForm.next.length >= 10 ? '#16a34a' :
                  pwForm.next.length >= 6 ? '#f59e0b' : '#ef4444'
                ) : '#e2e8f0',
                transition: 'background .3s',
              }} />
            ))}
            <span style={{ fontSize: 11, color: '#94a3b8', whiteSpace: 'nowrap' }}>
              {pwForm.next.length < 6 ? 'Yếu' : pwForm.next.length < 10 ? 'Trung bình' : 'Mạnh'}
            </span>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 20 }}>
          <Btn onClick={handleSavePw} loading={savingPw}>🔑 Đổi mật khẩu</Btn>
        </div>
      </Section>

      {/* ── 4. Thông tin tài khoản (readonly) ── */}
      <Section title="Thông tin tài khoản" desc="Dữ liệu hệ thống, không thể chỉnh sửa" icon="ℹ️">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          {[
            ['Loại hình', shop.type],
            ['Tiền tệ', shop.currency],
            ['Vai trò', user?.role === 'owner' ? 'Chủ shop' : user?.role],
            ['Shop ID', `#${shop.id}`],
          ].map(([label, val]) => (
            <div key={label}>
              <div style={{ fontSize: 11, fontWeight: 600, color: '#94a3b8', marginBottom: 4, letterSpacing: .5, textTransform: 'uppercase' }}>{label}</div>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#334155', background: '#f8fafc', padding: '8px 12px', borderRadius: 8, border: '1px solid #f1f5f9' }}>
                {val || '—'}
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Toast msg={toast.msg} type={toast.type} />

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  )
}

export default SettingsPage