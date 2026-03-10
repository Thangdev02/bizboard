import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'
import { loginUser, registerUser, updateUser } from '../api/authApi'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true

    supabase.auth.getSession().then(async ({ data: { session } }) => {
      try {
        if (session?.user && mounted) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .single()

          if (mounted) {
            setUser({
              id:     session.user.id,
              email:  session.user.email,
              shopId: profile?.shop_id ?? null,
              name:   profile?.name   ?? session.user.email,
              role:   profile?.role   ?? 'owner',
            })
          }
        }
      } catch (err) {
        console.error('AuthContext getSession error:', err)
      } finally {
        if (mounted) setLoading(false)
      }
    }).catch(err => {
      console.error('getSession failed:', err)
      if (mounted) setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (!mounted) return

        if (event === 'SIGNED_OUT' || !session) {
          setUser(null)
          return
        }

        if (event === 'SIGNED_IN' && session?.user) {
          try {
            const { data: profile } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', session.user.id)
              .single()

            if (mounted) {
              setUser({
                id:     session.user.id,
                email:  session.user.email,
                shopId: profile?.shop_id ?? null,
                name:   profile?.name   ?? session.user.email,
                role:   profile?.role   ?? 'owner',
              })
            }
          } catch (err) {
            console.error('onAuthStateChange error:', err)
          }
        }
      }
    )

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  const login = async ({ email, password }) => {
    const u = await loginUser({ email, password })
    setUser(u)
    return u
  }

  const register = async ({ email, password }) => {
    const u = await registerUser({ email, password })
    setUser(u)
    return u
  }

  const attachShopToUser = async (shopId) => {
    if (!user) return
    const { error } = await supabase
      .from('profiles')
      .update({ shop_id: shopId })
      .eq('id', user.id)
    if (error) throw new Error(error.message)
    setUser(p => ({ ...p, shopId }))
  }

  const logout = async () => {
    await supabase.auth.signOut()
    setUser(null)
  }

  const value = useMemo(() => ({
    user,
    isAuthenticated: !!user,
    authLoading: loading,
    login,
    register,
    logout,
    attachShopToUser,
    updateUser,
  }), [user, loading])

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

// ✅ Named export — phải có dòng này
export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth phải dùng trong AuthProvider')
  return ctx
}