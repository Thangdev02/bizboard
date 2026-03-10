import { useEffect, useMemo, useState } from 'react'
import {
  Box,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Skeleton,
  Snackbar,
  Alert,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
  Chip,
} from '@mui/material'
import SearchIcon from '@mui/icons-material/Search'
import AddIcon from '@mui/icons-material/Add'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import ViewModuleIcon from '@mui/icons-material/ViewModule'
import ViewListIcon from '@mui/icons-material/ViewList'
import { motion } from 'framer-motion'
import { useShop } from '../../context/ShopContext'
import {
  createProduct,
  deleteProduct,
  getProductsByShop,
  updateProduct,
} from '../../api/productsApi'
import { getCategoriesByShop } from '../../api/categoriesApi'
import { formatCurrencyVND } from '../../utils/format'

const gridVariants = {
  visible: {
    transition: {
      staggerChildren: 0.06,
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0 },
}

const ProductsPage = () => {
  const { shop } = useShop()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(false)

  const [view, setView] = useState('grid')
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({
    name: '',
    categoryId: '',
    price: '',
    unit: 'cái',
    stock: '',
    image: '',
    status: 'active',
  })

  const [snackbar, setSnackbar] = useState('')
  const [error, setError] = useState('')

  const fetchData = async () => {
    if (!shop) return
    try {
      setLoading(true)
      const [prod, cats] = await Promise.all([
        getProductsByShop(shop.id),
        getCategoriesByShop(shop.id),
      ])
      setProducts(prod)
      setCategories(cats)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shop?.id])

  const openCreate = () => {
    setEditing(null)
    setForm({
      name: '',
      categoryId: '',
      price: '',
      unit: 'cái',
      stock: '',
      image: '',
      status: 'active',
    })
    setDialogOpen(true)
  }

  const openEdit = (product) => {
    setEditing(product)
    setForm({
      name: product.name,
      categoryId: product.categoryId || '',
      price: product.price ?? '',
      unit: product.unit || '',
      stock: product.stock ?? '',
      image: product.image || '',
      status: product.status || 'active',
    })
    setDialogOpen(true)
  }

  const closeDialog = () => {
    setDialogOpen(false)
    setEditing(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.price) {
      setError('Tên sản phẩm và giá bán là bắt buộc.')
      return
    }

    const payload = {
      ...form,
      price: Number(form.price),
      stock: Number(form.stock || 0),
      categoryId: form.categoryId ? Number(form.categoryId) : null,
      shopId: shop.id,
    }

    try {
      if (editing) {
        const updated = await updateProduct(editing.id, {
          ...editing,
          ...payload,
        })
        setProducts((prev) =>
          prev.map((p) => (p.id === editing.id ? updated : p)),
        )
        setSnackbar('Cập nhật sản phẩm thành công.')
      } else {
        const created = await createProduct(payload)
        setProducts((prev) => [...prev, created])
        setSnackbar('Thêm sản phẩm mới thành công.')
      }
      closeDialog()
    } catch (err) {
      setError(err.message)
    }
  }

  const handleDelete = async (product) => {
    if (!window.confirm(`Xoá sản phẩm "${product.name}"?`)) return
    try {
      await deleteProduct(product.id)
      setProducts((prev) => prev.filter((p) => p.id !== product.id))
      setSnackbar('Đã xoá sản phẩm.')
    } catch (err) {
      setError(err.message)
    }
  }

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (categoryFilter !== 'all' && p.categoryId !== Number(categoryFilter)) {
        return false
      }
      if (statusFilter !== 'all' && p.status !== statusFilter) {
        return false
      }
      if (search) {
        const q = search.toLowerCase()
        return (
          p.name.toLowerCase().includes(q) ||
          (p.unit || '').toLowerCase().includes(q)
        )
      }
      return true
    })
  }, [products, categoryFilter, statusFilter, search])

  const getCategoryName = (id) =>
    categories.find((c) => c.id === id)?.name || 'Chưa phân loại'

  const isEmpty = !loading && filteredProducts.length === 0

  return (
    <Box className="space-y-4">
      <Box className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <Box>
          <Typography variant="h6" className="font-semibold text-slate-900">
            Quản lý sản phẩm
          </Typography>
          <Typography variant="body2" className="mt-1 text-slate-500">
            Thêm, chỉnh sửa và tổ chức danh mục sản phẩm của shop.
          </Typography>
        </Box>
        <Box className="flex items-center gap-2">
          <ToggleButtonGroup
            size="small"
            value={view}
            exclusive
            onChange={(_, v) => v && setView(v)}
          >
            <ToggleButton value="grid">
              <ViewModuleIcon fontSize="small" />
            </ToggleButton>
            <ToggleButton value="list">
              <ViewListIcon fontSize="small" />
            </ToggleButton>
          </ToggleButtonGroup>
          <Button
            variant="outlined"
            size="small"
            disabled
            className="hidden md:inline-flex"
          >
            Import / Export
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={openCreate}
            className="rounded-lg"
          >
            Thêm sản phẩm
          </Button>
        </Box>
      </Box>

      <Card className="rounded-xl bg-card shadow-sm">
        <CardContent>
          <Box className="mb-4 flex flex-col gap-3 md:flex-row md:items-center">
            <TextField
              size="small"
              placeholder="Tìm theo tên sản phẩm..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
              }}
              className="w-full md:max-w-xs"
            />
            <Box className="flex flex-1 flex-wrap gap-2 md:justify-end">
              <TextField
                select
                size="small"
                label="Danh mục"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="min-w-[160px]"
              >
                <MenuItem value="all">Tất cả</MenuItem>
                {categories.map((c) => (
                  <MenuItem key={c.id} value={c.id}>
                    {c.name}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                select
                size="small"
                label="Trạng thái"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="min-w-[140px]"
              >
                <MenuItem value="all">Tất cả</MenuItem>
                <MenuItem value="active">Đang bán</MenuItem>
                <MenuItem value="inactive">Ngừng bán</MenuItem>
              </TextField>
            </Box>
          </Box>

          {loading ? (
            <Grid container spacing={2}>
              {Array.from({ length: 6 }).map((_, idx) => (
                <Grid item xs={12} sm={6} md={4} key={idx}>
                  <Skeleton variant="rounded" height={140} />
                </Grid>
              ))}
            </Grid>
          ) : isEmpty ? (
            <Box className="flex flex-col items-center justify-center py-10 text-center">
              <Typography variant="body1" className="font-medium text-slate-700">
                Chưa có sản phẩm nào
              </Typography>
              <Typography variant="body2" className="mt-1 text-slate-500">
                Hãy thêm sản phẩm đầu tiên để bắt đầu bán hàng.
              </Typography>
              <Button
                variant="contained"
                className="mt-4 rounded-lg"
                startIcon={<AddIcon />}
                onClick={openCreate}
              >
                Thêm sản phẩm
              </Button>
            </Box>
          ) : view === 'grid' ? (
            <Grid
              container
              spacing={2}
              component={motion.div}
              initial="hidden"
              animate="visible"
              variants={gridVariants}
            >
              {filteredProducts.map((p) => (
                <Grid
                  item
                  xs={12}
                  sm={6}
                  md={4}
                  key={p.id}
                  component={motion.div}
                  variants={itemVariants}
                >
                  <Box className="flex h-full flex-col rounded-xl border border-slate-100 p-3 shadow-sm">
                    <Box className="flex items-start justify-between gap-2">
                      <Box>
                        <Typography className="font-semibold text-slate-900">
                          {p.name}
                        </Typography>
                        <Typography
                          variant="body2"
                          className="text-sm text-slate-500"
                        >
                          {getCategoryName(p.categoryId)}
                        </Typography>
                      </Box>
                      <Chip
                        size="small"
                        label={p.status === 'active' ? 'Đang bán' : 'Ngừng bán'}
                        color={p.status === 'active' ? 'success' : 'default'}
                        variant={p.status === 'active' ? 'filled' : 'outlined'}
                      />
                    </Box>
                    <Box className="mt-3 flex items-center justify-between">
                      <Box>
                        <Typography className="text-sm text-slate-500">
                          Giá bán
                        </Typography>
                        <Typography className="font-semibold text-emerald-600">
                          {formatCurrencyVND(p.price)}
                        </Typography>
                      </Box>
                      <Box className="text-right">
                        <Typography className="text-sm text-slate-500">
                          Tồn kho
                        </Typography>
                        <Typography className="font-semibold text-slate-800">
                          {p.stock} {p.unit}
                        </Typography>
                      </Box>
                    </Box>
                    <Box className="mt-3 flex items-center justify-end gap-1">
                      <Tooltip title="Chỉnh sửa">
                        <IconButton size="small" onClick={() => openEdit(p)}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Xoá">
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDelete(p)}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </Box>
                </Grid>
              ))}
            </Grid>
          ) : (
            <Box className="space-y-2">
              {filteredProducts.map((p) => (
                <Box
                  key={p.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 px-3 py-2 shadow-sm"
                >
                  <Box className="flex flex-1 flex-col md:flex-row md:items-center md:gap-4">
                    <Typography className="font-medium text-slate-900">
                      {p.name}
                    </Typography>
                    <Typography className="text-sm text-slate-500">
                      {getCategoryName(p.categoryId)}
                    </Typography>
                  </Box>
                  <Box className="hidden flex-1 items-center justify-between gap-4 md:flex">
                    <Typography className="text-sm text-emerald-600">
                      {formatCurrencyVND(p.price)}
                    </Typography>
                    <Typography className="text-sm text-slate-600">
                      {p.stock} {p.unit}
                    </Typography>
                    <Chip
                      size="small"
                      label={p.status === 'active' ? 'Đang bán' : 'Ngừng bán'}
                      color={p.status === 'active' ? 'success' : 'default'}
                      variant={p.status === 'active' ? 'filled' : 'outlined'}
                    />
                  </Box>
                  <Box className="ml-2 flex items-center gap-1">
                    <IconButton size="small" onClick={() => openEdit(p)}>
                      <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => handleDelete(p)}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Box>
                </Box>
              ))}
            </Box>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onClose={closeDialog} fullWidth maxWidth="sm">
        <DialogTitle>
          {editing ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm mới'}
        </DialogTitle>
        <DialogContent>
          <Box
            component="form"
            onSubmit={handleSubmit}
            id="product-form"
            className="mt-2 space-y-3"
          >
            <TextField
              label="Tên sản phẩm"
              fullWidth
              size="small"
              value={form.name}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, name: e.target.value }))
              }
            />
            <TextField
              select
              label="Danh mục"
              fullWidth
              size="small"
              value={form.categoryId}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, categoryId: e.target.value }))
              }
            >
              <MenuItem value="">Chưa phân loại</MenuItem>
              {categories.map((c) => (
                <MenuItem key={c.id} value={c.id}>
                  {c.name}
                </MenuItem>
              ))}
            </TextField>
            <Box className="grid gap-3 md:grid-cols-3">
              <TextField
                label="Giá bán"
                type="number"
                size="small"
                value={form.price}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, price: e.target.value }))
                }
              />
              <TextField
                label="Đơn vị"
                size="small"
                value={form.unit}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, unit: e.target.value }))
                }
              />
              <TextField
                label="Tồn kho"
                type="number"
                size="small"
                value={form.stock}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, stock: e.target.value }))
                }
              />
            </Box>
            <TextField
              label="Ảnh (URL)"
              fullWidth
              size="small"
              value={form.image}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, image: e.target.value }))
              }
            />
            <TextField
              select
              label="Trạng thái"
              fullWidth
              size="small"
              value={form.status}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, status: e.target.value }))
              }
            >
              <MenuItem value="active">Đang bán</MenuItem>
              <MenuItem value="inactive">Ngừng bán</MenuItem>
            </TextField>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDialog}>Huỷ</Button>
          <Button type="submit" form="product-form" variant="contained">
            {editing ? 'Lưu thay đổi' : 'Tạo sản phẩm'}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={!!snackbar}
        autoHideDuration={3000}
        onClose={() => setSnackbar('')}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setSnackbar('')}
          severity="success"
          variant="filled"
        >
          {snackbar}
        </Alert>
      </Snackbar>

      <Snackbar
        open={!!error}
        autoHideDuration={4000}
        onClose={() => setError('')}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setError('')}
          severity="error"
          variant="filled"
        >
          {error}
        </Alert>
      </Snackbar>
    </Box>
  )
}

export default ProductsPage

