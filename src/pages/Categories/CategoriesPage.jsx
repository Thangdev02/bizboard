import { useEffect, useState } from 'react'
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
  Skeleton,
  TextField,
  Tooltip,
  Typography,
  Snackbar,
  Alert,
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import { motion } from 'framer-motion'
import { useShop } from '../../context/ShopContext'
import {
  createCategory,
  deleteCategory,
  getCategoriesByShop,
  updateCategory,
} from '../../api/categoriesApi'

const gridVariants = {
  visible: {
    transition: {
      staggerChildren: 0.07,
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0 },
}

const emptyIllustration =
  'https://cdn-icons-png.flaticon.com/512/4076/4076549.png'

const CategoriesPage = () => {
  const { shop } = useShop()
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ name: '', icon: '', color: '#16A34A' })
  const [error, setError] = useState('')
  const [snackbar, setSnackbar] = useState('')

  const openCreate = () => {
    setEditing(null)
    setForm({ name: '', icon: '', color: '#16A34A' })
    setDialogOpen(true)
  }

  const openEdit = (cat) => {
    setEditing(cat)
    setForm({ name: cat.name, icon: cat.icon, color: cat.color })
    setDialogOpen(true)
  }

  const closeDialog = () => {
    setDialogOpen(false)
    setEditing(null)
  }

  const fetchData = async () => {
    if (!shop) return
    try {
      setLoading(true)
      const data = await getCategoriesByShop(shop.id)
      setCategories(data)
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

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name) {
      setError('Tên danh mục không được để trống.')
      return
    }
    try {
      if (editing) {
        const updated = await updateCategory(editing.id, {
          ...editing,
          ...form,
        })
        setCategories((prev) =>
          prev.map((c) => (c.id === editing.id ? updated : c)),
        )
        setSnackbar('Cập nhật danh mục thành công.')
      } else {
        const created = await createCategory({
          ...form,
          shopId: shop.id,
        })
        setCategories((prev) => [...prev, created])
        setSnackbar('Tạo danh mục mới thành công.')
      }
      closeDialog()
    } catch (err) {
      setError(err.message)
    }
  }

  const handleDelete = async (cat) => {
    if (!window.confirm(`Xoá danh mục "${cat.name}"?`)) return
    try {
      await deleteCategory(cat.id)
      setCategories((prev) => prev.filter((c) => c.id !== cat.id))
      setSnackbar('Đã xoá danh mục.')
    } catch (err) {
      setError(err.message)
    }
  }

  const isEmpty = !loading && categories.length === 0

  return (
    <Box className="space-y-4">
      <Box className="flex items-center justify-between">
        <Box>
          <Typography variant="h6" className="font-semibold text-slate-900">
            Quản lý danh mục
          </Typography>
          <Typography variant="body2" className="mt-1 text-slate-500">
            Tùy chỉnh các nhóm sản phẩm phù hợp với mô hình kinh doanh của bạn.
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={openCreate}
          className="rounded-lg"
        >
          Thêm danh mục
        </Button>
      </Box>

      <Card className="rounded-xl bg-card shadow-sm">
        <CardContent>
          {loading ? (
            <Grid container spacing={2}>
              {Array.from({ length: 6 }).map((_, i) => (
                <Grid item xs={12} sm={6} md={4} key={i}>
                  <Skeleton variant="rounded" height={90} />
                </Grid>
              ))}
            </Grid>
          ) : isEmpty ? (
            <Box className="flex flex-col items-center justify-center py-10 text-center">
              <img
                src={emptyIllustration}
                alt="Empty"
                className="mb-3 h-20 w-20 opacity-80"
              />
              <Typography variant="body1" className="font-medium text-slate-700">
                Chưa có danh mục nào
              </Typography>
              <Typography variant="body2" className="mt-1 text-slate-500">
                Hãy bắt đầu bằng việc tạo danh mục đầu tiên cho shop của bạn.
              </Typography>
              <Button
                variant="contained"
                className="mt-4 rounded-lg"
                startIcon={<AddIcon />}
                onClick={openCreate}
              >
                Thêm danh mục
              </Button>
            </Box>
          ) : (
            <Grid
              container
              spacing={2}
              component={motion.div}
              initial="hidden"
              animate="visible"
              variants={gridVariants}
            >
              {categories.map((cat) => (
                <Grid
                  item
                  xs={12}
                  sm={6}
                  md={4}
                  key={cat.id}
                  component={motion.div}
                  variants={itemVariants}
                >
                  <Box
                    className="flex items-center justify-between rounded-xl border px-3 py-3 shadow-sm"
                    style={{ borderColor: cat.color || '#e5e7eb' }}
                  >
                    <Box className="flex items-center gap-3">
                      <Box
                        className="flex h-10 w-10 items-center justify-center rounded-full text-xl"
                        style={{ backgroundColor: `${cat.color}20` }}
                      >
                        {cat.icon || '🏷️'}
                      </Box>
                      <Box>
                        <Typography className="font-medium text-slate-900">
                          {cat.name}
                        </Typography>
                        <Typography
                          variant="caption"
                          className="text-slate-500"
                        >
                          ID: {cat.id}
                        </Typography>
                      </Box>
                    </Box>
                    <Box className="flex items-center gap-1">
                      <Tooltip title="Chỉnh sửa">
                        <IconButton size="small" onClick={() => openEdit(cat)}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Xoá">
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleDelete(cat)}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </Box>
                </Grid>
              ))}
            </Grid>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onClose={closeDialog} fullWidth maxWidth="xs">
        <DialogTitle>
          {editing ? 'Chỉnh sửa danh mục' : 'Thêm danh mục mới'}
        </DialogTitle>
        <DialogContent>
          <Box
            component="form"
            onSubmit={handleSubmit}
            id="category-form"
            className="mt-2 space-y-3"
          >
            <TextField
              label="Tên danh mục"
              fullWidth
              size="small"
              value={form.name}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, name: e.target.value }))
              }
            />
            <TextField
              label="Icon (emoji)"
              fullWidth
              size="small"
              value={form.icon}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, icon: e.target.value }))
              }
              helperText="Ví dụ: 🍔, 👗, 🛒 ..."
            />
            <TextField
              label="Màu sắc"
              fullWidth
              size="small"
              type="color"
              value={form.color}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, color: e.target.value }))
              }
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeDialog}>Huỷ</Button>
          <Button type="submit" form="category-form" variant="contained">
            {editing ? 'Lưu thay đổi' : 'Tạo danh mục'}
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

export default CategoriesPage

