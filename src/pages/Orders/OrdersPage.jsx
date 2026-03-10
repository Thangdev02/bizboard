import { useEffect, useMemo, useState } from 'react'
import {
  Alert, Box, Button, Card, CardContent, Chip, Dialog,
  DialogActions, DialogContent, DialogTitle, FormControl,
  FormControlLabel, Grid, InputAdornment, MenuItem, Pagination,
  Radio, RadioGroup, Select, Skeleton, Snackbar, Tab, Tabs, Table,
  TableBody, TableCell, TableContainer, TableHead, TableRow,
  TextField, Typography, Paper, IconButton,
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import SearchIcon from '@mui/icons-material/Search'
import DeleteIcon from '@mui/icons-material/Delete'
import { useShop } from '../../context/ShopContext'
import { getOrdersByShop, createOrder, updateOrder } from '../../api/ordersApi'
import { getProductsByShop } from '../../api/productsApi'
import {
  formatCurrencyVND,
  formatOrderStatus,
  orderStatusColor,
  orderNextStatuses,
} from '../../utils/format'

const OrdersPage = () => {
  const { shop } = useShop()
  const [orders, setOrders] = useState([])
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(false)

  const [tab, setTab] = useState('all')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [page, setPage] = useState(1)
  const rowsPerPage = 8

  const [dialogOpen, setDialogOpen] = useState(false)
  const [orderForm, setOrderForm] = useState({ customerName: 'Khách lẻ', paymentMethod: 'cash' })
  const [productSearch, setProductSearch] = useState('')
  const [cart, setCart] = useState([])

  const [updatingId, setUpdatingId] = useState(null) // id đang được cập nhật
  const [snackbar, setSnackbar] = useState('')
  const [error, setError] = useState('')

  const fetchData = async () => {
    if (!shop) return
    try {
      setLoading(true)
      const [o, p] = await Promise.all([
        getOrdersByShop(shop.id),
        getProductsByShop(shop.id),
      ])
      setOrders(o)
      setProducts(p)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [shop?.id])

  // ─── Đổi trạng thái ────────────────────────────────────────────
  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingId(orderId)
    try {
      const updated = await updateOrder(orderId, { status: newStatus })
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, ...updated } : o)))
      setSnackbar(`Đã cập nhật trạng thái: ${formatOrderStatus(newStatus)}`)
    } catch (err) {
      setError('Cập nhật trạng thái thất bại.')
    } finally {
      setUpdatingId(null)
    }
  }

  // ─── Filter + Pagination ────────────────────────────────────────
  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (tab !== 'all' && o.status !== tab) return false
      if (dateFrom && new Date(o.createdAt) < new Date(dateFrom)) return false
      if (dateTo && new Date(o.createdAt) > new Date(dateTo)) return false
      return true
    })
  }, [orders, tab, dateFrom, dateTo])

  const paginatedOrders = useMemo(() => {
    const sorted = [...filteredOrders].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
    )
    return sorted.slice((page - 1) * rowsPerPage, page * rowsPerPage)
  }, [filteredOrders, page])

  // ─── Dialog tạo đơn ────────────────────────────────────────────
  const openDialog = () => {
    setOrderForm({ customerName: 'Khách lẻ', paymentMethod: 'cash' })
    setProductSearch('')
    setCart([])
    setDialogOpen(true)
  }

  const availableProducts = useMemo(() => {
    const list = products.filter((p) => p.status === 'active')
    if (!productSearch) return list
    const q = productSearch.toLowerCase()
    return list.filter((p) => p.name.toLowerCase().includes(q))
  }, [products, productSearch])

  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === product.id)
      if (existing) return prev.map((i) => i.productId === product.id ? { ...i, qty: i.qty + 1 } : i)
      return [...prev, { productId: product.id, name: product.name, price: product.price, qty: 1 }]
    })
  }

  const updateQty = (productId, qty) => {
    setCart((prev) => prev.map((i) => i.productId === productId ? { ...i, qty: Number(qty) || 1 } : i).filter((i) => i.qty > 0))
  }

  const removeFromCart = (productId) => setCart((prev) => prev.filter((i) => i.productId !== productId))

  const total = useMemo(() => cart.reduce((sum, i) => sum + i.qty * i.price, 0), [cart])

  const handleCreateOrder = async (e) => {
    e.preventDefault()
    if (cart.length === 0) { setError('Giỏ hàng đang trống.'); return }
    try {
      const orderCode = `ORD-${String(orders.length + 1).padStart(3, '0')}`
      const payload = {
        shopId: shop.id, orderCode,
        customerName: orderForm.customerName || 'Khách lẻ',
        items: cart, total,
        status: 'pending',
        paymentMethod: orderForm.paymentMethod,
        createdAt: new Date().toISOString(),
      }
      const created = await createOrder(payload)
      setOrders((prev) => [...prev, created])
      setSnackbar('Tạo đơn hàng mới thành công.')
      setDialogOpen(false)
    } catch (err) {
      setError(err.message)
    }
  }

  const isEmpty = !loading && filteredOrders.length === 0

  // ─── Render ─────────────────────────────────────────────────────
  return (
    <Box className="space-y-4">
      {/* Header */}
      <Box className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <Box>
          <Typography variant="h6" className="font-semibold text-slate-900">Quản lý đơn hàng</Typography>
          <Typography variant="body2" className="mt-1 text-slate-500">Theo dõi và cập nhật trạng thái đơn hàng.</Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} className="rounded-lg" onClick={openDialog}>
          Tạo đơn hàng mới
        </Button>
      </Box>

      <Card className="rounded-xl shadow-sm">
        <CardContent>
          {/* Tabs + Filter ngày */}
          <Box className="mb-3 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <Tabs value={tab} onChange={(_, v) => { setTab(v); setPage(1) }} variant="scrollable" scrollButtons="auto">
              <Tab value="all"       label="Tất cả" />
              <Tab value="pending"   label="Chờ xử lý" />
              <Tab value="confirmed" label="Đã xác nhận" />
              <Tab value="completed" label="Hoàn thành" />
              <Tab value="cancelled" label="Đã hủy" />
            </Tabs>
            <Box className="flex flex-wrap gap-2">
              <TextField label="Từ ngày" type="date" size="small" InputLabelProps={{ shrink: true }}
                value={dateFrom} onChange={(e) => { setDateFrom(e.target.value); setPage(1) }} />
              <TextField label="Đến ngày" type="date" size="small" InputLabelProps={{ shrink: true }}
                value={dateTo} onChange={(e) => { setDateTo(e.target.value); setPage(1) }} />
            </Box>
          </Box>

          {/* Table */}
          {loading ? (
            [1,2,3].map((i) => <Skeleton key={i} height={40} />)
          ) : isEmpty ? (
            <Box className="flex h-60 flex-col items-center justify-center text-center">
              <Typography variant="body1" className="font-medium text-slate-700">Chưa có đơn hàng nào</Typography>
              <Button variant="contained" className="mt-4 rounded-lg" startIcon={<AddIcon />} onClick={openDialog}>
                Tạo đơn hàng mới
              </Button>
            </Box>
          ) : (
            <>
              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Mã đơn</TableCell>
                      <TableCell>Sản phẩm</TableCell>
                      <TableCell>Khách hàng</TableCell>
                      <TableCell align="right">Tổng tiền</TableCell>
                      <TableCell>Thanh toán</TableCell>
                      <TableCell>Trạng thái</TableCell>
                      <TableCell>Thời gian</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {paginatedOrders.map((o) => {
                      const nextStatuses = orderNextStatuses(o.status)
                      const isUpdating = updatingId === o.id

                      return (
                        <TableRow key={o.id} hover>
                          <TableCell sx={{ fontWeight: 600 }}>{o.orderCode}</TableCell>
                          <TableCell sx={{ maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {o.items?.map((i) => i.name).join(', ')}
                          </TableCell>
                          <TableCell>{o.customerName}</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 600, color: '#16a34a' }}>
                            {formatCurrencyVND(o.total)}
                          </TableCell>
                          <TableCell>{o.paymentMethod === 'cash' ? 'Tiền mặt' : 'Chuyển khoản'}</TableCell>

                          {/* ── Cột trạng thái ── */}
                          <TableCell>
                            {nextStatuses.length > 0 ? (
                              // Còn có thể đổi → hiện Select
                              <Select
                                size="small"
                                value={o.status}
                                disabled={isUpdating}
                                onChange={(e) => handleStatusChange(o.id, e.target.value)}
                                renderValue={(val) => (
                                  <Chip
                                    label={formatOrderStatus(val)}
                                    color={orderStatusColor(val)}
                                    size="small"
                                    sx={{ cursor: 'pointer' }}
                                  />
                                )}
                                sx={{ '& .MuiOutlinedInput-notchedOutline': { border: 'none' } }}
                              >
                                {/* Giữ trạng thái hiện tại (disabled) */}
                                <MenuItem value={o.status} disabled>
                                  <Chip label={formatOrderStatus(o.status)} color={orderStatusColor(o.status)} size="small" />
                                  &nbsp;<Typography variant="caption" color="text.secondary">(hiện tại)</Typography>
                                </MenuItem>
                                {/* Các trạng thái có thể chuyển sang */}
                                {nextStatuses.map((s) => (
                                  <MenuItem key={s} value={s}>
                                    <Chip label={formatOrderStatus(s)} color={orderStatusColor(s)} size="small" />
                                  </MenuItem>
                                ))}
                              </Select>
                            ) : (
                              // Trạng thái cuối → chỉ hiển thị Chip
                              <Chip
                                label={formatOrderStatus(o.status)}
                                color={orderStatusColor(o.status)}
                                size="small"
                              />
                            )}
                          </TableCell>

                          <TableCell sx={{ color: '#64748b', fontSize: 12 }}>
                            {new Date(o.createdAt).toLocaleString('vi-VN', {
                              hour: '2-digit', minute: '2-digit',
                              day: '2-digit', month: '2-digit', year: '2-digit',
                            })}
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
              <Box className="mt-3 flex justify-end">
                <Pagination
                  size="small"
                  count={Math.ceil(filteredOrders.length / rowsPerPage)}
                  page={page}
                  onChange={(_, p) => setPage(p)}
                />
              </Box>
            </>
          )}
        </CardContent>
      </Card>

      {/* ── Dialog tạo đơn hàng ── */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} fullWidth maxWidth="md">
        <DialogTitle>Tạo đơn hàng mới</DialogTitle>
        <DialogContent>
          <Grid container spacing={3} component="form" id="order-form" onSubmit={handleCreateOrder} className="mt-1">
            {/* Thông tin đơn */}
            <Grid item xs={12} md={4}>
              <Typography className="mb-2 font-medium text-slate-800">Thông tin đơn hàng</Typography>
              <TextField label="Tên khách hàng" fullWidth size="small"
                value={orderForm.customerName}
                onChange={(e) => setOrderForm((p) => ({ ...p, customerName: e.target.value }))} />
              <FormControl className="mt-3">
                <Typography className="mb-1 text-sm text-slate-600">Phương thức thanh toán</Typography>
                <RadioGroup value={orderForm.paymentMethod}
                  onChange={(e) => setOrderForm((p) => ({ ...p, paymentMethod: e.target.value }))}>
                  <FormControlLabel value="cash" control={<Radio size="small" />} label="Tiền mặt" />
                  <FormControlLabel value="bank_transfer" control={<Radio size="small" />} label="Chuyển khoản" />
                </RadioGroup>
              </FormControl>
              <Box className="mt-4 rounded-lg bg-slate-50 p-3">
                <Typography variant="body2" className="flex items-center justify-between font-medium text-slate-700">
                  Tổng tiền
                  <span className="text-emerald-600">{formatCurrencyVND(total)}</span>
                </Typography>
              </Box>
            </Grid>

            {/* Chọn sản phẩm */}
            <Grid item xs={12} md={4}>
              <Typography className="mb-2 font-medium text-slate-800">Chọn sản phẩm</Typography>
              <TextField size="small" fullWidth placeholder="Tìm theo tên sản phẩm..."
                value={productSearch} onChange={(e) => setProductSearch(e.target.value)}
                InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }} />
              <Box className="mt-2 max-h-64 space-y-1 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50 p-2">
                {availableProducts.length === 0
                  ? <Typography variant="body2" className="text-center text-slate-500">Không tìm thấy sản phẩm.</Typography>
                  : availableProducts.map((p) => (
                    <Box key={p.id} onClick={() => addToCart(p)}
                      className="flex cursor-pointer items-center justify-between rounded-md bg-white px-2 py-1 text-sm hover:bg-emerald-50">
                      <Box>
                        <Typography className="font-medium text-slate-800">{p.name}</Typography>
                        <Typography className="text-xs text-slate-500">{formatCurrencyVND(p.price)} · {p.stock} {p.unit}</Typography>
                      </Box>
                      <Button size="small" variant="text">Thêm</Button>
                    </Box>
                  ))}
              </Box>
            </Grid>

            {/* Giỏ hàng */}
            <Grid item xs={12} md={4}>
              <Typography className="mb-2 font-medium text-slate-800">Giỏ hàng</Typography>
              <Box className="max-h-64 space-y-1 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50 p-2">
                {cart.length === 0
                  ? <Typography variant="body2" className="text-center text-slate-500">Chưa có sản phẩm nào.</Typography>
                  : cart.map((item) => (
                    <Box key={item.productId} className="flex items-center justify-between rounded-md bg-white px-2 py-1 text-sm">
                      <Box className="flex-1">
                        <Typography className="font-medium text-slate-800">{item.name}</Typography>
                        <Typography className="text-xs text-slate-500">{formatCurrencyVND(item.price)} x {item.qty}</Typography>
                      </Box>
                      <TextField type="number" size="small" value={item.qty}
                        onChange={(e) => updateQty(item.productId, e.target.value)}
                        InputProps={{ inputProps: { min: 1, style: { width: 56 } } }} />
                      <IconButton size="small" color="error" onClick={() => removeFromCart(item.productId)}>
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  ))}
              </Box>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Huỷ</Button>
          <Button type="submit" form="order-form" variant="contained">Xác nhận đơn hàng</Button>
        </DialogActions>
      </Dialog>

      {/* Snackbars */}
      <Snackbar open={!!snackbar} autoHideDuration={3000} onClose={() => setSnackbar('')}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <Alert onClose={() => setSnackbar('')} severity="success" variant="filled">{snackbar}</Alert>
      </Snackbar>
      <Snackbar open={!!error} autoHideDuration={4000} onClose={() => setError('')}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <Alert onClose={() => setError('')} severity="error" variant="filled">{error}</Alert>
      </Snackbar>
    </Box>
  )
}

export default OrdersPage