import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { getShopById } from '../api/shopsApi'
import { useAuth } from './AuthContext'

const ShopContext = createContext(null)

export const ShopProvider = ({ children }) => {
  const { user } = useAuth()
  const [shop, setShop] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchShop = async () => {
      if (!user?.shopId) { setShop(null); return }
      try {
        setLoading(true)
        const data = await getShopById(user.shopId)
        setShop(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    fetchShop()
  }, [user?.shopId])

  const value = useMemo(() => ({ shop, loading, error, setShop }), [shop, loading, error])

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>
}

export const useShop = () => {
  const ctx = useContext(ShopContext)
  if (!ctx) throw new Error('useShop phải dùng trong ShopProvider')
  return ctx
}