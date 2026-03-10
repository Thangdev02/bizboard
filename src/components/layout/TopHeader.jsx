import {
  Avatar,
  Box,
  Breadcrumbs,
  IconButton,
  InputBase,
  Typography,
} from '@mui/material'
import SearchIcon from '@mui/icons-material/Search'
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone'
import MenuIcon from '@mui/icons-material/Menu'
import { useLocation } from 'react-router-dom'
import { useShop } from '../../context/ShopContext'

const pathNameMap = {
  '/': 'Tổng quan',
  '/products': 'Sản phẩm',
  '/orders': 'Đơn hàng',
  '/categories': 'Danh mục',
  '/settings': 'Cài đặt',
}

const TopHeader = ({ onToggleSidebar }) => {
  const location = useLocation()
  const { shop } = useShop()

  const currentPath = location.pathname
  const currentLabel = pathNameMap[currentPath] || 'Trang'

  return (
    <Box className="sticky top-0 z-20 border-b border-slate-200 bg-background/80 backdrop-blur">
      <Box className="flex items-center justify-between px-4 py-3 md:px-6">
        <Box className="flex items-center gap-3">
          <IconButton
            edge="start"
            onClick={onToggleSidebar}
            className="mr-1 md:hidden"
          >
            <MenuIcon />
          </IconButton>
          <Box>
            <Breadcrumbs
              aria-label="breadcrumb"
              className="text-xs text-slate-500"
            >
              <span>{shop?.name || 'BizBoard'}</span>
              <span>{currentLabel}</span>
            </Breadcrumbs>
            <Typography variant="h6" className="font-semibold text-slate-900">
              {currentLabel}
            </Typography>
          </Box>
        </Box>

        <Box className="flex items-center gap-3">
          <Box className="hidden items-center rounded-full bg-white px-3 py-1 shadow-sm md:flex">
            <SearchIcon className="mr-2 h-4 w-4 text-slate-400" />
            <InputBase
              placeholder="Tìm kiếm nhanh..."
              className="text-sm"
              sx={{ minWidth: 200 }}
            />
          </Box>

          <IconButton>
            <NotificationsNoneIcon />
          </IconButton>
          <Avatar className="h-9 w-9 bg-emerald-500 text-sm font-semibold">
            {shop?.owner?.charAt(0) || 'S'}
          </Avatar>
        </Box>
      </Box>
    </Box>
  )
}

export default TopHeader

