import { useState, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import VisibilityIcon from '@mui/icons-material/Visibility'
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff'
import StorefrontIcon from '@mui/icons-material/Storefront'
import InventoryIcon from '@mui/icons-material/Inventory'
import BarChartIcon from '@mui/icons-material/BarChart'
import CategoryIcon from '@mui/icons-material/Category'
import EmailIcon from '@mui/icons-material/Email'
import LockIcon from '@mui/icons-material/Lock'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import MarkEmailReadIcon from '@mui/icons-material/MarkEmailRead'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import LoginIcon from '@mui/icons-material/Login'
import PersonAddIcon from '@mui/icons-material/PersonAdd'
import WarningAmberIcon from '@mui/icons-material/WarningAmber'

// ── Helpers ───────────────────────────────────────────────────────────────────
const generateOTP = () => String(Math.floor(100000 + Math.random() * 900000))

// ── Animation variants ────────────────────────────────────────────────────────
const slideUp = {
  hidden: { opacity: 0, y: 32 },
  visible: (i = 0) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.07, duration: 0.45, ease: [0.22, 1, 0.36, 1] },
  }),
  exit: { opacity: 0, y: -20, transition: { duration: 0.25 } },
}

const backdrop = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit:   { opacity: 0 },
}

// ── FloatingInput — ĐỊNH NGHĨA NGOÀI COMPONENT để tránh re-mount ─────────────
const FloatingInput = ({
  label, type = 'text', value, onChange,
  icon: Icon, suffix,
}) => {
  const [focused, setFocused] = useState(false)
  const lifted = focused || value.length > 0

  return (
    <div style={{ position: 'relative', marginBottom: 16 }}>
      {/* Icon bên trái */}
      <div style={{
        position: 'absolute', left: 14,
        top: '50%', transform: 'translateY(-50%)',
        color: focused ? '#16a34a' : '#94a3b8',
        display: 'flex', alignItems: 'center',
        pointerEvents: 'none', transition: 'color .2s',
        zIndex: 1,
      }}>
        <Icon sx={{ fontSize: 18 }} />
      </div>

      <input
        type={type}
        value={value}
        onChange={onChange}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          width: '100%', boxSizing: 'border-box',
          padding: lifted ? '22px 44px 8px 42px' : '15px 44px 15px 42px',
          borderRadius: 12,
          border: `1.5px solid ${focused ? '#16a34a' : '#e2e8f0'}`,
          background: focused ? '#f0fdf4' : '#f8fafc',
          fontSize: 15, outline: 'none',
          fontFamily: 'inherit', color: '#0f172a',
          transition: 'border .2s, background .2s, padding .15s',
          boxShadow: focused ? '0 0 0 3px rgba(22,163,74,0.1)' : 'none',
        }}
      />

      {/* Floating label */}
      <label style={{
        position: 'absolute',
        left: 42,
        top: lifted ? 8 : '50%',
        transform: lifted ? 'none' : 'translateY(-50%)',
        fontSize: lifted ? 11 : 14,
        fontWeight: lifted ? 600 : 400,
        color: focused ? '#16a34a' : '#94a3b8',
        pointerEvents: 'none',
        letterSpacing: lifted ? 0.4 : 0,
        transition: 'all .15s ease',
        userSelect: 'none',
      }}>
        {label}
      </label>

      {/* Suffix (nút show/hide pass) */}
      {suffix && (
        <div style={{
          position: 'absolute', right: 14,
          top: '50%', transform: 'translateY(-50%)',
        }}>
          {suffix}
        </div>
      )}
    </div>
  )
}

// ── OTP Input (6 ô riêng biệt) ────────────────────────────────────────────────
const OtpInput = ({ value, onChange }) => {
  const refs = useRef([])
  const digits = value.padEnd(6, '').split('')

  const handleKey = (e, idx) => {
    if (e.key === 'Backspace') {
      e.preventDefault()
      const next = value.slice(0, idx) + value.slice(idx + 1)
      onChange(next)
      if (idx > 0) refs.current[idx - 1]?.focus()
      return
    }
    if (!/^\d$/.test(e.key)) return
    e.preventDefault()
    const next = (value.slice(0, idx) + e.key + value.slice(idx + 1)).slice(0, 6)
    onChange(next)
    if (idx < 5) refs.current[idx + 1]?.focus()
  }

  const handlePaste = (e) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (pasted) { onChange(pasted); refs.current[Math.min(pasted.length, 5)]?.focus() }
    e.preventDefault()
  }

  return (
    <div style={{ display: 'flex', gap: 8, justifyContent: 'center', margin: '20px 0' }}>
      {Array.from({ length: 6 }).map((_, i) => (
        <input
          key={i}
          ref={el => (refs.current[i] = el)}
          type="text" inputMode="numeric"
          maxLength={1}
          value={digits[i] || ''}
          onKeyDown={e => handleKey(e, i)}
          onChange={() => {}}
          onPaste={handlePaste}
          onFocus={e => e.target.select()}
          style={{
            width: 46, height: 54,
            textAlign: 'center', fontSize: 22, fontWeight: 700,
            borderRadius: 12,
            border: digits[i] ? '2px solid #16a34a' : '2px solid #e2e8f0',
            outline: 'none',
            background: digits[i] ? '#f0fdf4' : '#f8fafc',
            color: '#16a34a', fontFamily: 'inherit',
            transition: 'all .15s',
            boxShadow: digits[i] ? '0 2px 8px rgba(22,163,74,0.15)' : 'none',
          }}
        />
      ))}
    </div>
  )
}

// ── Main Page ─────────────────────────────────────────────────────────────────
const LoginPage = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { login, register } = useAuth()

  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ email: '', password: '', confirm: '' })
  const [showPass, setShowPass] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [otpOpen, setOtpOpen]       = useState(false)
  const [otpCode, setOtpCode]       = useState('')
  const [otpInput, setOtpInput]     = useState('')
  const [otpError, setOtpError]     = useState('')
  const [pendingCreds, setPendingCreds] = useState(null)

  // useCallback để onChange không tạo function mới mỗi render
  const setEmail    = useCallback(e => setForm(p => ({ ...p, email:    e.target.value })), [])
  const setPassword = useCallback(e => setForm(p => ({ ...p, password: e.target.value })), [])
  const setConfirm  = useCallback(e => setForm(p => ({ ...p, confirm:  e.target.value })), [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (mode === 'register') {
      if (!form.email || !form.password) { setError('Vui lòng điền đầy đủ thông tin.'); return }
      if (form.password !== form.confirm) { setError('Mật khẩu xác nhận không khớp.'); return }
      if (form.password.length < 6) { setError('Mật khẩu tối thiểu 6 ký tự.'); return }
      const code = generateOTP()
      setOtpCode(code); setOtpInput(''); setOtpError('')
      setPendingCreds({ email: form.email.trim(), password: form.password })
      setOtpOpen(true)
      return
    }

    setLoading(true)
    try {
      const user = await login({ email: form.email.trim(), password: form.password })
      const from = location.state?.from?.pathname || '/'
      navigate(user.shopId ? from : '/setup', { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyOtp = async () => {
    if (otpInput.length < 6) { setOtpError('Vui lòng nhập đủ 6 số.'); return }
    if (otpInput !== otpCode) { setOtpError('Mã xác thực không đúng. Thử lại nhé!'); return }
    setLoading(true)
    try {
      await register(pendingCreds)
      setOtpOpen(false)
      navigate('/setup', { replace: true })
    } catch (err) {
      setOtpError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const features = [
    { icon: InventoryIcon, label: 'Quản lý đơn hàng' },
    { icon: BarChartIcon,  label: 'Thống kê doanh thu' },
    { icon: CategoryIcon,  label: 'Đa loại hình kinh doanh' },
  ]

  return (
    <div style={{
      minHeight: '100vh', display: 'flex',
      background: 'linear-gradient(135deg, #f0fdf4 0%, #f8fafc 50%, #ecfdf5 100%)',
      fontFamily: "'Be Vietnam Pro', sans-serif",
    }}>

      {/* ── Left panel ── */}
      <motion.div
        initial={{ opacity: 0, x: -40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="md-show"
        style={{
          flex: 1, display: 'none',
          alignItems: 'center', justifyContent: 'center',
          background: 'linear-gradient(160deg, #16a34a 0%, #15803d 60%, #166534 100%)',
          padding: 48, position: 'relative', overflow: 'hidden',
        }}
      >
        {[260, 380, 500].map((s, i) => (
          <div key={i} style={{
            position: 'absolute', width: s, height: s, borderRadius: '50%',
            border: '1px solid rgba(255,255,255,0.08)',
            top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
          }} />
        ))}

        <div style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
          <motion.div animate={{ y: [0, -12, 0] }} transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}>
            <svg width="200" height="200" viewBox="0 0 220 220" fill="none">
              <circle cx="110" cy="110" r="90" fill="rgba(255,255,255,0.06)" />
              <rect x="55" y="70" width="110" height="80" rx="14" fill="white" fillOpacity=".12" />
              <rect x="65" y="82" width="60" height="8" rx="4" fill="white" fillOpacity=".7" />
              <rect x="65" y="98" width="44" height="5" rx="2.5" fill="white" fillOpacity=".4" />
              <rect x="65" y="111" width="74" height="5" rx="2.5" fill="white" fillOpacity=".4" />
              <rect x="65" y="124" width="54" height="5" rx="2.5" fill="white" fillOpacity=".3" />
              <circle cx="155" cy="83" r="18" fill="#22c55e" />
              <path d="M147 83l5 5 9-9" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              <rect x="68" y="168" width="12" height="22" rx="4" fill="white" fillOpacity=".45" />
              <rect x="86" y="156" width="12" height="34" rx="4" fill="white" fillOpacity=".55" />
              <rect x="104" y="148" width="12" height="42" rx="4" fill="#22c55e" />
              <rect x="122" y="158" width="12" height="32" rx="4" fill="white" fillOpacity=".45" />
              <rect x="140" y="153" width="12" height="37" rx="4" fill="white" fillOpacity=".35" />
            </svg>
          </motion.div>

          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
            style={{ color: 'white', fontSize: 28, fontWeight: 800, margin: '8px 0 6px' }}>
            BizBoard
          </motion.p>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.55 }}
            style={{ color: 'rgba(255,255,255,0.65)', fontSize: 14, lineHeight: 1.7, marginBottom: 28 }}>
            Quản lý doanh nghiệp<br />thông minh, dễ dàng.
          </motion.p>

          {features.map(({ icon: Icon, label }, i) => (
            <motion.div key={i} custom={i} variants={slideUp} initial="hidden" animate="visible"
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                margin: '4px 4px 0',
                background: 'rgba(255,255,255,0.13)',
                backdropFilter: 'blur(8px)',
                borderRadius: 20, padding: '6px 14px',
                color: 'white', fontSize: 13,
              }}>
              <Icon sx={{ fontSize: 15 }} />
              {label}
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* ── Right panel — form ── */}
      <div style={{
        flex: 1, display: 'flex',
        alignItems: 'center', justifyContent: 'center',
        padding: '32px 24px',
      }}>
        <motion.div key={mode} variants={slideUp} initial="hidden" animate="visible"
          style={{ width: '100%', maxWidth: 400 }}>

          {/* Logo */}
          <motion.div custom={0} variants={slideUp} initial="hidden" animate="visible"
            style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 32 }}>
            <div style={{
              width: 40, height: 40, borderRadius: 12,
              background: 'linear-gradient(135deg, #16a34a, #22c55e)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <StorefrontIcon sx={{ color: 'white', fontSize: 22 }} />
            </div>
            <span style={{ fontWeight: 800, fontSize: 18, color: '#0f172a' }}>BizBoard</span>
          </motion.div>

          <motion.h1 custom={1} variants={slideUp} initial="hidden" animate="visible"
            style={{ fontSize: 26, fontWeight: 800, color: '#0f172a', margin: '0 0 6px' }}>
            {mode === 'login' ? 'Chào mừng trở lại' : 'Tạo tài khoản mới'}
          </motion.h1>
          <motion.p custom={2} variants={slideUp} initial="hidden" animate="visible"
            style={{ color: '#64748b', fontSize: 14, marginBottom: 28 }}>
            {mode === 'login'
              ? 'Đăng nhập để quản lý doanh nghiệp của bạn.'
              : 'Bắt đầu miễn phí, không cần thẻ tín dụng.'}
          </motion.p>

          <form onSubmit={handleSubmit} noValidate>
            <motion.div custom={3} variants={slideUp} initial="hidden" animate="visible">
              <FloatingInput
                label="Email"
                type="email"
                value={form.email}
                onChange={setEmail}
                icon={EmailIcon}
              />
            </motion.div>

            <motion.div custom={4} variants={slideUp} initial="hidden" animate="visible">
              <FloatingInput
                label="Mật khẩu"
                type={showPass ? 'text' : 'password'}
                value={form.password}
                onChange={setPassword}
                icon={LockIcon}
                suffix={
                  <button type="button" onClick={() => setShowPass(p => !p)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', color: '#94a3b8', padding: 0 }}>
                    {showPass
                      ? <VisibilityOffIcon sx={{ fontSize: 18 }} />
                      : <VisibilityIcon sx={{ fontSize: 18 }} />}
                  </button>
                }
              />
            </motion.div>

            <AnimatePresence>
              {mode === 'register' && (
                <motion.div key="confirm-field"
                  initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }} style={{ overflow: 'hidden' }}>
                  <FloatingInput
                    label="Xác nhận mật khẩu"
                    type={showConfirm ? 'text' : 'password'}
                    value={form.confirm}
                    onChange={setConfirm}
                    icon={LockIcon}
                    suffix={
                      <button type="button" onClick={() => setShowConfirm(p => !p)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', color: '#94a3b8', padding: 0 }}>
                        {showConfirm
                          ? <VisibilityOffIcon sx={{ fontSize: 18 }} />
                          : <VisibilityIcon sx={{ fontSize: 18 }} />}
                      </button>
                    }
                  />
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {error && (
                <motion.div key="err"
                  initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 8,
                    background: '#fef2f2', border: '1px solid #fecaca',
                    borderRadius: 10, padding: '10px 14px',
                    color: '#dc2626', fontSize: 13, marginBottom: 14,
                  }}>
                  <WarningAmberIcon sx={{ fontSize: 16 }} />
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            <motion.button
              custom={5} variants={slideUp} initial="hidden" animate="visible"
              whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}
              type="submit" disabled={loading}
              style={{
                width: '100%', padding: '14px',
                background: loading ? '#86efac' : 'linear-gradient(135deg, #16a34a, #22c55e)',
                color: 'white', border: 'none', borderRadius: 12,
                fontSize: 15, fontWeight: 700,
                cursor: loading ? 'not-allowed' : 'pointer',
                fontFamily: 'inherit',
                boxShadow: '0 4px 16px rgba(22,163,74,0.3)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                transition: 'background .2s',
              }}
            >
              {loading ? (
                <span style={{ width: 16, height: 16, border: '2.5px solid white', borderTopColor: 'transparent', borderRadius: '50%', display: 'inline-block', animation: 'spin .6s linear infinite' }} />
              ) : mode === 'login' ? (
                <><LoginIcon sx={{ fontSize: 18 }} /> Đăng nhập</>
              ) : (
                <><PersonAddIcon sx={{ fontSize: 18 }} /> Tiếp tục <ArrowForwardIcon sx={{ fontSize: 16 }} /></>
              )}
            </motion.button>
          </form>

          <motion.p custom={6} variants={slideUp} initial="hidden" animate="visible"
            style={{ textAlign: 'center', marginTop: 20, fontSize: 14, color: '#64748b' }}>
            {mode === 'login' ? 'Chưa có tài khoản? ' : 'Đã có tài khoản? '}
            <button type="button"
              onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError('') }}
              style={{
                background: 'none', border: 'none',
                color: '#16a34a', fontWeight: 700,
                cursor: 'pointer', fontSize: 14, fontFamily: 'inherit',
              }}>
              {mode === 'login' ? 'Đăng ký ngay' : 'Đăng nhập'}
            </button>
          </motion.p>
        </motion.div>
      </div>

      {/* ── OTP Modal ── */}
      <AnimatePresence>
        {otpOpen && (
          <>
            <motion.div variants={backdrop} initial="hidden" animate="visible" exit="exit"
              onClick={() => setOtpOpen(false)}
              style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(4px)', zIndex: 50 }} />

            <motion.div
              initial={{ opacity: 0, scale: 0.88, y: 40 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.88, y: 40 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              style={{
                position: 'fixed', top: '50%', left: '50%',
                transform: 'translate(-50%, -50%)',
                background: 'white', borderRadius: 20,
                padding: '32px 28px', width: '90%', maxWidth: 380,
                zIndex: 51, textAlign: 'center',
                boxShadow: '0 24px 64px rgba(0,0,0,0.15)',
                fontFamily: "'Be Vietnam Pro', sans-serif",
              }}
            >
              <div style={{
                width: 56, height: 56, borderRadius: 16,
                background: '#f0fdf4', margin: '0 auto 14px',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <MarkEmailReadIcon sx={{ fontSize: 28, color: '#16a34a' }} />
              </div>

              <h2 style={{ fontSize: 20, fontWeight: 800, color: '#0f172a', margin: '0 0 6px' }}>
                Xác thực email
              </h2>
              <p style={{ color: '#64748b', fontSize: 13, marginBottom: 10 }}>
                Mã xác thực đã được gửi đến<br />
                <strong style={{ color: '#0f172a' }}>{pendingCreds?.email}</strong>
              </p>

              {/* Dev badge */}
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                background: '#fef9c3', border: '1px solid #fde047',
                borderRadius: 8, padding: '5px 12px',
                fontSize: 12, color: '#854d0e',
              }}>
                Dev mode — mã của bạn:&nbsp;
                <strong style={{ letterSpacing: 3, fontSize: 13 }}>{otpCode}</strong>
              </div>

              <OtpInput value={otpInput} onChange={setOtpInput} />

              <AnimatePresence>
                {otpError && (
                  <motion.p key="otp-err" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                    style={{ color: '#dc2626', fontSize: 13, marginBottom: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                    <WarningAmberIcon sx={{ fontSize: 15 }} /> {otpError}
                  </motion.p>
                )}
              </AnimatePresence>

              <motion.button
                whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                onClick={handleVerifyOtp} disabled={loading}
                style={{
                  width: '100%', padding: '13px',
                  background: 'linear-gradient(135deg, #16a34a, #22c55e)',
                  color: 'white', border: 'none', borderRadius: 12,
                  fontSize: 15, fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer',
                  fontFamily: 'inherit',
                  boxShadow: '0 4px 16px rgba(22,163,74,0.25)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                }}
              >
                {loading
                  ? <span style={{ width: 14, height: 14, border: '2px solid white', borderTopColor: 'transparent', borderRadius: '50%', display: 'inline-block', animation: 'spin .6s linear infinite' }} />
                  : <><CheckCircleIcon sx={{ fontSize: 18 }} /> Xác nhận</>}
              </motion.button>

              <button type="button" onClick={() => { setOtpOpen(false); setOtpError('') }}
                style={{ marginTop: 12, background: 'none', border: 'none', color: '#94a3b8', fontSize: 13, cursor: 'pointer', fontFamily: 'inherit' }}>
                Huỷ bỏ
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <style>{`
        @media (min-width: 768px) { .md-show { display: flex !important; } }
        @keyframes spin { to { transform: rotate(360deg); } }
        * { box-sizing: border-box; }
      `}</style>
    </div>
  )
}

export default LoginPage