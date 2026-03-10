export const formatCurrencyVND = (value) => {
  if (value == null || Number.isNaN(Number(value))) return '0 ₫'
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(value)
}

// Nhãn hiển thị
export const formatOrderStatus = (status) => {
  const map = {
    pending:   'Chờ xử lý',
    confirmed: 'Đã xác nhận',
    completed: 'Hoàn thành',
    cancelled: 'Đã hủy',
  }
  return map[status] || status
}

// Màu MUI chip/badge
export const orderStatusColor = (status) => {
  const map = {
    pending:   'warning',
    confirmed: 'info',
    completed: 'success',
    cancelled: 'error',
  }
  return map[status] || 'default'
}

// Các trạng thái có thể chuyển sang từ trạng thái hiện tại
export const orderNextStatuses = (status) => {
  const map = {
    pending:   ['confirmed', 'cancelled'],
    confirmed: ['completed', 'cancelled'],
    completed: [],
    cancelled: [],
  }
  return map[status] || []
}