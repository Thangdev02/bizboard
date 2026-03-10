import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// Đổi từ StrictMode sang Fragment
createRoot(document.getElementById('root')).render(
  <App />
)