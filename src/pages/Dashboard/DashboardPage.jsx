import { useEffect, useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  AreaChart, Area, XAxis, YAxis, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, CartesianGrid,
} from 'recharts'
import AddIcon from '@mui/icons-material/Add'
import TrendingUpIcon from '@mui/icons-material/TrendingUp'
import ShoppingBagIcon from '@mui/icons-material/ShoppingBag'
import InventoryIcon from '@mui/icons-material/Inventory'
import HourglassTopIcon from '@mui/icons-material/HourglassTop'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import { useShop } from '../../context/ShopContext'
import { getOrdersByShop } from '../../api/ordersApi'
import { getProductsByShop } from '../../api/productsApi'
import { formatCurrencyVND, formatOrderStatus, orderStatusColor } from '../../utils/format'

// ── Animation ─────────────────────────────────────────────────────────────────
const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07 } },
}
const fadeUp = {
  hidden: { opacity: 0, y: 22 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
}

// ── Constants ─────────────────────────────────────────────────────────────────
const STATUS_COLORS = { completed: '#16a34a', confirmed: '#0ea5e9', pending: '#f59e0b', cancelled: '#ef4444' }
const STATUS_BG     = { completed: '#f0fdf4', confirmed: '#f0f9ff', pending: '#fffbeb', cancelled: '#fef2f2' }

// ── Helpers ───────────────────────────────────────────────────────────────────
const greet = () => {
  const h = new Date().getHours()
  if (h < 12) return 'Chào buổi sáng'
  if (h < 18) return 'Chào buổi chiều'
  return 'Chào buổi tối'
}

const isToday = (dateStr) => {
  const d = new Date(dateStr), n = new Date()
  return d.getDate() === n.getDate() && d.getMonth() === n.getMonth() && d.getFullYear() === n.getFullYear()
}

// ── Skeleton card ─────────────────────────────────────────────────────────────
const SkeletonCard = () => (
  <div style={{ background: 'white', borderRadius: 18, padding: 22, border: '1px solid #f1f5f9', overflow: 'hidden', position: 'relative' }}>
    <div style={{ width: '55%', height: 12, background: '#f1f5f9', borderRadius: 6, marginBottom: 14, animation: 'shimmer 1.4s infinite' }} />
    <div style={{ width: '40%', height: 28, background: '#f1f5f9', borderRadius: 6, marginBottom: 10, animation: 'shimmer 1.4s infinite' }} />
    <div style={{ width: '70%', height: 10, background: '#f8fafc', borderRadius: 6, animation: 'shimmer 1.4s infinite' }} />
  </div>
)

// ── Custom tooltip ────────────────────────────────────────────────────────────
const RevenueTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: 'white', borderRadius: 12, padding: '10px 14px', boxShadow: '0 8px 24px rgba(0,0,0,0.12)', border: '1px solid #f1f5f9', fontFamily: "'Be Vietnam Pro', sans-serif" }}>
      <div style={{ fontSize: 11, color: '#94a3b8', marginBottom: 4 }}>Ngày {label}</div>
      <div style={{ fontSize: 15, fontWeight: 800, color: '#16a34a' }}>{formatCurrencyVND(payload[0].value)}</div>
    </div>
  )
}

// ── Stat Card ─────────────────────────────────────────────────────────────────
const StatCard = ({ icon: Icon, label, value, sub, subColor, accent, delay }) => (
  <motion.div variants={fadeUp} custom={delay}
    style={{ background: 'white', borderRadius: 18, padding: 22, border: '1px solid #f1f5f9', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', position: 'relative', overflow: 'hidden' }}>
    {/* Accent blob */}
    <div style={{ position: 'absolute', top: -20, right: -20, width: 80, height: 80, borderRadius: '50%', background: `${accent}18`, pointerEvents: 'none' }} />
    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 14 }}>
      <div style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', letterSpacing: .6, textTransform: 'uppercase' }}>{label}</div>
      <div style={{ width: 34, height: 34, borderRadius: 10, background: `${accent}18`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Icon sx={{ fontSize: 18, color: accent }} />
      </div>
    </div>
    <div style={{ fontSize: 26, fontWeight: 800, color: '#0f172a', marginBottom: 8, lineHeight: 1 }}>{value}</div>
    <div style={{ fontSize: 12, fontWeight: 600, color: subColor || '#94a3b8' }}>{sub}</div>
  </motion.div>
)

// ── Main ──────────────────────────────────────────────────────────────────────
const DashboardPage = () => {
  const { shop } = useShop()
  const navigate = useNavigate()
  const [orders, setOrders]     = useState([])
  const [products, setProducts] = useState([])
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState('')
  const [page, setPage]         = useState(1)
  const PER_PAGE = 6

  useEffect(() => {
    if (!shop?.id) return
    setLoading(true)
    Promise.all([getOrdersByShop(shop.id), getProductsByShop(shop.id)])
      .then(([o, p]) => { setOrders(o); setProducts(p) })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [shop?.id])

  // ── Derived stats ────────────────────────────────────────────────────────
  const todayOrders  = useMemo(() => orders.filter(o => isToday(o.createdAt)), [orders])
  const todayRevenue = useMemo(() => todayOrders.reduce((s, o) => s + (o.total || 0), 0), [todayOrders])
  const todayPending = useMemo(() => todayOrders.filter(o => o.status === 'pending').length, [todayOrders])
  const activeProducts = useMemo(() => products.filter(p => p.status === 'active').length, [products])
  const totalPending   = useMemo(() => orders.filter(o => o.status === 'pending').length, [orders])

  // Revenue chart — 7 ngày gần nhất
  const revenueChart = useMemo(() => {
    const map = {}
    orders.forEach(o => {
      const d = new Date(o.createdAt)
      const key = `${String(d.getDate()).padStart(2,'0')}/${String(d.getMonth()+1).padStart(2,'0')}`
      map[key] = (map[key] || 0) + (o.total || 0)
    })
    return Object.entries(map)
      .map(([date, total]) => ({ date, total }))
      .slice(-7)
  }, [orders])

  // Pie chart
  const pieData = useMemo(() => {
    const count = { completed: 0, confirmed: 0, pending: 0, cancelled: 0 }
    orders.forEach(o => { if (count[o.status] != null) count[o.status]++ })
    return Object.entries(count)
      .filter(([, v]) => v > 0)
      .map(([status, value]) => ({ status, value, name: formatOrderStatus(status) }))
  }, [orders])

  // Top products by order frequency
  const topProducts = useMemo(() => {
    const freq = {}
    orders.forEach(o => o.items?.forEach(i => { freq[i.productId] = (freq[i.productId] || 0) + i.qty }))
    return products
      .filter(p => p.status === 'active')
      .map(p => ({ ...p, sold: freq[p.id] || 0 }))
      .sort((a, b) => b.sold - a.sold)
      .slice(0, 5)
  }, [orders, products])

  const maxSold = topProducts[0]?.sold || 1

  // Recent orders paginated
  const sortedOrders   = useMemo(() => [...orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)), [orders])
  const pagedOrders    = sortedOrders.slice((page - 1) * PER_PAGE, page * PER_PAGE)
  const totalPages     = Math.ceil(sortedOrders.length / PER_PAGE)

  const today = new Date().toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' })

  return (
    <div style={{ fontFamily: "'Be Vietnam Pro', sans-serif" }}>
      <motion.div variants={stagger} initial="hidden" animate="visible">

        {/* ── Hero greeting ── */}
        <motion.div variants={fadeUp} style={{
          background: 'linear-gradient(135deg, #16a34a 0%, #15803d 55%, #166534 100%)',
          borderRadius: 20, padding: '24px 28px',
          marginBottom: 24, position: 'relative', overflow: 'hidden',
          boxShadow: '0 8px 32px rgba(22,163,74,0.25)',
        }}>
          {/* Decorative rings */}
          {[180, 280, 380].map((s, i) => (
            <div key={i} style={{ position: 'absolute', width: s, height: s, borderRadius: '50%', border: '1px solid rgba(255,255,255,0.08)', top: '50%', right: -s/4, transform: 'translateY(-50%)', pointerEvents: 'none' }} />
          ))}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14, position: 'relative', zIndex: 1 }}>
            <div>
              <div style={{ color: 'rgba(255,255,255,0.75)', fontSize: 13, marginBottom: 4 }}>{today}</div>
              <h1 style={{ color: 'white', fontSize: 22, fontWeight: 800, margin: 0 }}>
                {greet()}, {shop?.owner || 'chủ shop'}!
              </h1>
              <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: 13, marginTop: 4 }}>
                Chúc bạn kinh doanh thuận lợi hôm nay.
              </div>
            </div>
            <motion.button
              whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
              onClick={() => navigate('/orders')}
              style={{
                display: 'flex', alignItems: 'center', gap: 7,
                background: 'white', color: '#16a34a',
                border: 'none', borderRadius: 12,
                padding: '11px 20px', fontSize: 14,
                fontWeight: 700, cursor: 'pointer',
                fontFamily: 'inherit',
                boxShadow: '0 4px 14px rgba(0,0,0,0.15)',
              }}
            >
              <AddIcon sx={{ fontSize: 18 }} /> Tạo đơn hàng mới
            </motion.button>
          </div>
        </motion.div>

        {/* ── Stat cards ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16, marginBottom: 24 }}>
          {loading ? [1,2,3,4].map(i => <SkeletonCard key={i} />) : (
            <>
              <StatCard icon={TrendingUpIcon}  label="Doanh thu hôm nay"  value={formatCurrencyVND(todayRevenue)} sub={`${todayOrders.length} đơn hàng hôm nay`}    subColor="#16a34a" accent="#16a34a" />
              <StatCard icon={ShoppingBagIcon} label="Đơn hàng hôm nay"   value={todayOrders.length}              sub={`${todayPending} đơn đang chờ xử lý`}          subColor={todayPending > 0 ? '#f59e0b' : '#94a3b8'} accent="#f59e0b" />
              <StatCard icon={InventoryIcon}   label="Sản phẩm đang bán"   value={activeProducts}                  sub={`Tổng ${products.length} sản phẩm trong shop`} subColor="#0ea5e9" accent="#0ea5e9" />
              <StatCard icon={HourglassTopIcon} label="Đơn chờ xử lý"     value={totalPending}                    sub={totalPending > 0 ? 'Cần xử lý sớm' : 'Không có đơn chờ'} subColor={totalPending > 0 ? '#ef4444' : '#94a3b8'} accent="#ef4444" />
            </>
          )}
        </div>

        {/* ── Charts row ── */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 16, marginBottom: 24 }}>

          {/* Revenue area chart */}
          <motion.div variants={fadeUp} style={{ background: 'white', borderRadius: 18, padding: '22px 24px', border: '1px solid #f1f5f9', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
            <div style={{ fontWeight: 700, fontSize: 15, color: '#0f172a', marginBottom: 4 }}>Doanh thu 7 ngày gần nhất</div>
            <div style={{ fontSize: 12, color: '#94a3b8', marginBottom: 20 }}>Xu hướng doanh thu theo ngày</div>
            {loading ? (
              <div style={{ height: 240, background: '#f8fafc', borderRadius: 12 }} />
            ) : revenueChart.length === 0 ? (
              <div style={{ height: 240, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontSize: 13 }}>
                Chưa có dữ liệu — hãy tạo đơn hàng đầu tiên!
              </div>
            ) : (
              <div style={{ height: 240 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={revenueChart} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%"   stopColor="#16a34a" stopOpacity={0.25} />
                        <stop offset="100%" stopColor="#16a34a" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="date" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                    <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#94a3b8' }} tickFormatter={v => v >= 1000000 ? `${(v/1000000).toFixed(1)}M` : v >= 1000 ? `${(v/1000).toFixed(0)}K` : v} width={48} />
                    <Tooltip content={<RevenueTooltip />} />
                    <Area type="monotone" dataKey="total" stroke="#16a34a" strokeWidth={2.5} fill="url(#revGrad)" dot={{ r: 4, fill: '#16a34a', strokeWidth: 2, stroke: 'white' }} activeDot={{ r: 6, fill: '#16a34a' }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </motion.div>

          {/* Pie chart */}
          <motion.div variants={fadeUp} style={{ background: 'white', borderRadius: 18, padding: '22px 24px', border: '1px solid #f1f5f9', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
            <div style={{ fontWeight: 700, fontSize: 15, color: '#0f172a', marginBottom: 4 }}>Trạng thái đơn hàng</div>
            <div style={{ fontSize: 12, color: '#94a3b8', marginBottom: 16 }}>Phân bổ theo trạng thái</div>
            {loading ? (
              <div style={{ height: 180, background: '#f8fafc', borderRadius: 12 }} />
            ) : pieData.length === 0 ? (
              <div style={{ height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontSize: 13 }}>
                Chưa có đơn hàng
              </div>
            ) : (
              <>
                <div style={{ height: 160 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={pieData} dataKey="value" cx="50%" cy="50%" innerRadius={44} outerRadius={70} paddingAngle={3} strokeWidth={0}>
                        {pieData.map(d => <Cell key={d.status} fill={STATUS_COLORS[d.status]} />)}
                      </Pie>
                      <Tooltip formatter={(v, n) => [v + ' đơn', n]} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 7, marginTop: 8 }}>
                  {pieData.map(d => (
                    <div key={d.status} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 10px', background: STATUS_BG[d.status], borderRadius: 8 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12, fontWeight: 600, color: STATUS_COLORS[d.status] }}>
                        <div style={{ width: 8, height: 8, borderRadius: '50%', background: STATUS_COLORS[d.status] }} />
                        {d.name}
                      </div>
                      <div style={{ fontSize: 13, fontWeight: 800, color: STATUS_COLORS[d.status] }}>{d.value}</div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </motion.div>
        </div>

        {/* ── Orders table + Top products ── */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 16 }}>

          {/* Recent orders */}
          <motion.div variants={fadeUp} style={{ background: 'white', borderRadius: 18, border: '1px solid #f1f5f9', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', overflow: 'hidden' }}>
            <div style={{ padding: '20px 24px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #f8fafc' }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15, color: '#0f172a' }}>Đơn hàng gần đây</div>
                <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 2 }}>{sortedOrders.length} đơn tổng cộng</div>
              </div>
              <motion.button whileHover={{ scale: 1.03 }} onClick={() => navigate('/orders')}
                style={{ display: 'flex', alignItems: 'center', gap: 4, background: '#f0fdf4', border: 'none', borderRadius: 8, padding: '7px 12px', fontSize: 12, fontWeight: 700, color: '#16a34a', cursor: 'pointer', fontFamily: 'inherit' }}>
                Xem tất cả <ArrowForwardIcon sx={{ fontSize: 14 }} />
              </motion.button>
            </div>

            {loading ? (
              <div style={{ padding: 24 }}>{[1,2,3].map(i => <div key={i} style={{ height: 44, background: '#f8fafc', borderRadius: 8, marginBottom: 8 }} />)}</div>
            ) : sortedOrders.length === 0 ? (
              <div style={{ padding: 48, textAlign: 'center', color: '#94a3b8', fontSize: 13 }}>Chưa có đơn hàng nào</div>
            ) : (
              <>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                    <thead>
                      <tr style={{ background: '#f8fafc' }}>
                        {['Mã đơn', 'Sản phẩm', 'Khách hàng', 'Tổng tiền', 'Trạng thái', 'Thời gian'].map(h => (
                          <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: '#94a3b8', letterSpacing: .4, textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {pagedOrders.map((o, i) => (
                        <tr key={o.id} style={{ borderTop: '1px solid #f8fafc', background: i % 2 === 0 ? 'white' : '#fafafa' }}>
                          <td style={{ padding: '11px 14px', fontWeight: 700, color: '#334155', whiteSpace: 'nowrap' }}>{o.orderCode}</td>
                          <td style={{ padding: '11px 14px', color: '#64748b', maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {o.items?.map(i => i.name).join(', ')}
                          </td>
                          <td style={{ padding: '11px 14px', color: '#64748b' }}>{o.customerName}</td>
                          <td style={{ padding: '11px 14px', fontWeight: 700, color: '#16a34a', whiteSpace: 'nowrap' }}>{formatCurrencyVND(o.total)}</td>
                          <td style={{ padding: '11px 14px' }}>
                            <span style={{
                              display: 'inline-block', padding: '3px 10px', borderRadius: 20,
                              fontSize: 11, fontWeight: 700,
                              background: STATUS_BG[o.status] || '#f8fafc',
                              color: STATUS_COLORS[o.status] || '#64748b',
                            }}>
                              {formatOrderStatus(o.status)}
                            </span>
                          </td>
                          <td style={{ padding: '11px 14px', color: '#94a3b8', whiteSpace: 'nowrap', fontSize: 12 }}>
                            {new Date(o.createdAt).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {totalPages > 1 && (
                  <div style={{ padding: '12px 20px', display: 'flex', justifyContent: 'flex-end', gap: 4, borderTop: '1px solid #f8fafc' }}>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                      <button key={p} onClick={() => setPage(p)}
                        style={{ width: 28, height: 28, borderRadius: 7, border: 'none', background: page === p ? '#16a34a' : '#f1f5f9', color: page === p ? 'white' : '#64748b', fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
                        {p}
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </motion.div>

          {/* Top products */}
          <motion.div variants={fadeUp} style={{ background: 'white', borderRadius: 18, padding: '22px 22px', border: '1px solid #f1f5f9', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
            <div style={{ fontWeight: 700, fontSize: 15, color: '#0f172a', marginBottom: 4 }}>Top sản phẩm</div>
            <div style={{ fontSize: 12, color: '#94a3b8', marginBottom: 20 }}>Bán chạy nhất theo số lượng</div>

            {loading ? (
              [1,2,3,4,5].map(i => <div key={i} style={{ height: 46, background: '#f8fafc', borderRadius: 8, marginBottom: 8 }} />)
            ) : topProducts.length === 0 ? (
              <div style={{ textAlign: 'center', color: '#94a3b8', fontSize: 13, padding: '32px 0' }}>Chưa có dữ liệu</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {topProducts.map((p, i) => (
                  <div key={p.id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 6 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: '#334155', display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ width: 18, height: 18, borderRadius: '50%', background: i === 0 ? '#fef9c3' : '#f1f5f9', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 800, color: i === 0 ? '#ca8a04' : '#94a3b8', flexShrink: 0 }}>
                          {i + 1}
                        </span>
                        <span style={{ maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</span>
                      </div>
                      <span style={{ fontSize: 11, color: '#94a3b8', flexShrink: 0 }}>{p.sold} đã bán</span>
                    </div>
                    <div style={{ height: 5, background: '#f1f5f9', borderRadius: 99, overflow: 'hidden' }}>
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(p.sold / maxSold) * 100}%` }}
                        transition={{ duration: 0.8, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
                        style={{ height: '100%', background: i === 0 ? 'linear-gradient(90deg, #16a34a, #22c55e)' : 'linear-gradient(90deg, #94a3b8, #cbd5e1)', borderRadius: 99 }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </div>

        {/* Error toast */}
        {error && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
            style={{ position: 'fixed', bottom: 24, right: 24, background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 12, padding: '12px 18px', fontSize: 13, fontWeight: 600, color: '#dc2626', boxShadow: '0 8px 24px rgba(0,0,0,0.1)', zIndex: 999 }}>
            ⚠️ {error}
          </motion.div>
        )}
      </motion.div>

      <style>{`
        @keyframes shimmer { 0%,100% { opacity: 1 } 50% { opacity: .5 } }
      `}</style>
    </div>
  )
}

export default DashboardPage