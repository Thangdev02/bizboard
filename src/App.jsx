import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { CssBaseline, ThemeProvider, createTheme } from '@mui/material'
import { AuthProvider } from './context/AuthContext'
import { ShopProvider } from './context/ShopContext'
import MainLayout from './components/layout/MainLayout'
import RequireAuth from './components/layout/RequireAuth'
import DashboardPage from './pages/Dashboard/DashboardPage'
import ProductsPage from './pages/Products/ProductsPage'
import OrdersPage from './pages/Orders/OrdersPage'
import CategoriesPage from './pages/Categories/CategoriesPage'
import SettingsPage from './pages/Settings/SettingsPage'
import LoginPage from './pages/Auth/LoginPage'
import SetupShopPage from './pages/Auth/SetupShopPage'
import StorefrontListPage from './pages/Store/StorefrontListPage'
import StorefrontPage from './pages/Store/StorefrontPage'

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#16A34A' },
    secondary: { main: '#F59E0B' },
    background: { default: '#F8FAFC', paper: '#FFFFFF' },
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: '"Be Vietnam Pro", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  },
})

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <ShopProvider>
          <BrowserRouter>
            <Routes>
              {/* Public */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/setup" element={<SetupShopPage />} />
              <Route path="/store" element={<StorefrontListPage />} />
              <Route path="/store/:shopId" element={<StorefrontPage />} />

              {/* Protected */}
              <Route path="/" element={<RequireAuth><MainLayout /></RequireAuth>}>
                <Route index element={<DashboardPage />} />
                <Route path="products" element={<ProductsPage />} />
                <Route path="orders" element={<OrdersPage />} />
                <Route path="categories" element={<CategoriesPage />} />
                <Route path="settings" element={<SettingsPage />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </ShopProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App