import { supabase } from '../lib/supabase'
import { toCamel, toSnake } from '../utils/caseConverter'

export const getProductsByShop = async (shopId) => {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('shop_id', shopId)
    .order('created_at', { ascending: true })
  if (error) throw new Error(error.message)
  return toCamel(data)
}

export const createProduct = async (payload) => {
  const { data, error } = await supabase
    .from('products')
    .insert(toSnake(payload))
    .select()
    .single()
  if (error) throw new Error(error.message)
  return toCamel(data)
}

export const updateProduct = async (id, payload) => {
  const { data, error } = await supabase
    .from('products')
    .update(toSnake(payload))
    .eq('id', id)
    .select()
    .single()
  if (error) throw new Error(error.message)
  return toCamel(data)
}

export const deleteProduct = async (id) => {
  const { error } = await supabase
    .from('products')
    .delete()
    .eq('id', id)
  if (error) throw new Error(error.message)
}