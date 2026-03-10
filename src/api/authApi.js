import { supabase } from '../lib/supabase'

export const loginUser = async ({ email, password }) => {
  console.log('loginUser called', email)
  
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  
  console.log('signInWithPassword result:', { data, error })
  
  if (error) throw new Error('Email hoặc mật khẩu không đúng.')

  console.log('fetching profile for', data.user.id)
  
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', data.user.id)
    .single()

  console.log('profile result:', { profile, profileError })

  return {
    id: data.user.id,
    email: data.user.email,
    shopId: profile?.shop_id ?? null,
    name: profile?.name ?? email,
    role: profile?.role ?? 'owner',
  }
}

export const registerUser = async ({ email, password }) => {
  const { data, error } = await supabase.auth.signUp({ email, password })
  if (error) {
    if (error.message.includes('already registered')) throw new Error('Email đã được đăng ký.')
    throw new Error(error.message)
  }

  // Tạo profile row ngay sau khi signup
  await supabase.from('profiles').insert({
    id: data.user.id,
    email,
    name: email,
    role: 'owner',
    shop_id: null,
  })

  return {
    id: data.user.id,
    email: data.user.email,
    shopId: null,
    name: email,
    role: 'owner',
  }
}

export const updateUser = async (id, payload) => {
  // Đổi password → dùng Supabase Auth
  if (payload.password) {
    const { error } = await supabase.auth.updateUser({ password: payload.password })
    if (error) throw new Error('Đổi mật khẩu thất bại.')
  }

  // Cập nhật các field khác trong profiles
  const profilePayload = { ...payload }
  delete profilePayload.password

  if (Object.keys(profilePayload).length > 0) {
    const { error } = await supabase
      .from('profiles')
      .update(profilePayload)
      .eq('id', id)
    if (error) throw new Error(error.message)
  }

  return { id, ...payload }
}