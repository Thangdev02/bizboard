import { supabase } from '../lib/supabase'
import { toCamel, toSnake } from '../utils/caseConverter'

export const getCategoriesByShop = async (shopId) => {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .eq('shop_id', shopId)
    .order('created_at', { ascending: true })
  if (error) throw new Error(error.message)
  return toCamel(data)
}

export const createCategory = async (payload) => {
  const { data, error } = await supabase
    .from('categories')
    .insert(toSnake(payload))
    .select()
    .single()
  if (error) throw new Error(error.message)
  return toCamel(data)
}

export const updateCategory = async (id, payload) => {
  const { data, error } = await supabase
    .from('categories')
    .update(toSnake(payload))
    .eq('id', id)
    .select()
    .single()
  if (error) throw new Error(error.message)
  return toCamel(data)
}

export const deleteCategory = async (id) => {
  const { error } = await supabase
    .from('categories')
    .delete()
    .eq('id', id)
  if (error) throw new Error(error.message)
}