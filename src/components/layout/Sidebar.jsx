import { Link, NavLink, useLocation } from 'react-router-dom'
import { Dashboard, Category, ShoppingBag, ReceiptLong, Settings, Logout } from '@mui/icons-material'
import { Box, IconButton, Tooltip, Typography } from '@mui/material'
import MenuOpenIcon from '@mui/icons-material/MenuOpen'
import MenuIcon from '@mui/icons-material/Menu'
import { motion } from 'framer-motion'
import { useShop } from '../../context/ShopContext'
import { useAuth } from '../../context/AuthContext'
import { useNavigate } from 'react-router-dom'

const navItems = [
  { label: 'Tổng quan',  icon: Dashboard,    to: '/' },
  { label: 'Sản phẩm',   icon: ShoppingBag,  to: '/products' },
  { label: 'Đơn hàng',   icon: ReceiptLong,  to: '/orders' },
  { label: 'Danh mục',   icon: Category,     to: '/categories' },
  { label: 'Cài đặt',    icon: Settings,     to: '/settings' },
]

const Sidebar = ({ collapsed, onToggle }) => {
  const location = useLocation()
  const { shop } = useShop()
  const { logout, user } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <Box
      component={motion.aside}
      initial={false}
      animate={{ width: collapsed ? 72 : 260 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      sx={{ overflow: 'hidden', flexShrink: 0 }}
      className="hidden h-full bg-slate-900 text-slate-50 shadow-lg md:flex"
    >
      <Box className="flex h-full w-full flex-col">

        {/* ── Logo + toggle ── */}
        <Box className="flex items-center justify-between gap-2 px-4 py-4">
          <Link to="/" className="flex min-w-0 items-center gap-2">
              <img src="/Logopng.png" alt="logo" />
            {!collapsed && (
              <Box className="min-w-0">
                <Typography variant="caption" className="block truncate text-xs text-slate-400" sx={{ maxWidth: 140 }}>
                  {shop?.name || 'Hệ thống quản lý'}
                </Typography>
              </Box>
            )}
          </Link>
          <Tooltip title={collapsed ? 'Mở rộng' : 'Thu gọn'} placement="right">
            <IconButton size="small" onClick={onToggle} className="text-slate-400 hover:text-white">
              {collapsed ? <MenuIcon fontSize="small" /> : <MenuOpenIcon fontSize="small" />}
            </IconButton>
          </Tooltip>
        </Box>

        {/* ── Nav items ── */}
        <Box className="mt-1 flex-1 space-y-0.5 px-2">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = item.to === '/'
              ? location.pathname === '/'
              : location.pathname.startsWith(item.to)

            return (
              <Tooltip key={item.to} title={collapsed ? item.label : ''} placement="right">
                <NavLink
                  to={item.to}
                  className={`group flex items-center rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Icon
                    fontSize="small"
                    className={`flex-shrink-0 transition-colors ${
                      isActive ? 'text-white' : 'text-emerald-400 group-hover:text-emerald-300'
                    }`}
                    sx={{ mr: collapsed ? 0 : 1.5 }}
                  />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                  {/* Active indicator dot khi collapsed */}
                  {collapsed && isActive && (
                    <Box sx={{
                      position: 'absolute', right: 6,
                      width: 4, height: 4, borderRadius: '50%',
                      background: '#22c55e',
                    }} />
                  )}
                </NavLink>
              </Tooltip>
            )
          })}
        </Box>

        {/* ── User info + Logout ── */}
        <Box className="border-t border-slate-800 px-2 py-3">
          {/* User row */}
          <Box className={`mb-1 flex items-center gap-3 rounded-lg px-3 py-2 ${collapsed ? 'justify-center' : ''}`}>
            <Tooltip title={collapsed ? (shop?.owner || user?.email || 'Chủ shop') : ''} placement="right">
              <Box className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-emerald-700 text-sm font-bold text-white">
                {(shop?.owner || user?.email || 'S').charAt(0).toUpperCase()}
              </Box>
            </Tooltip>
            {!collapsed && (
              <Box className="min-w-0 flex-1">
                <Typography variant="body2" className="truncate font-semibold text-slate-100">
                  {shop?.owner || user?.email || 'Chủ shop'}
                </Typography>
                <Typography variant="caption" className="truncate text-slate-400">
                  {shop?.phone || user?.email || 'Chưa cập nhật'}
                </Typography>
              </Box>
            )}
          </Box>

          {/* Logout button */}
          <Tooltip title={collapsed ? 'Đăng xuất' : ''} placement="right">
            <button
              onClick={handleLogout}
              style={{ fontFamily: 'inherit' }}
              className={`flex w-full items-center rounded-lg px-3 py-2 text-sm font-medium text-slate-400 transition-all hover:bg-red-500/10 hover:text-red-400 ${
                collapsed ? 'justify-center' : 'gap-2'
              }`}
            >
              <Logout fontSize="small" className="flex-shrink-0" />
              {!collapsed && <span>Đăng xuất</span>}
            </button>
          </Tooltip>
        </Box>
      </Box>
    </Box>
  )
}

export default Sidebar