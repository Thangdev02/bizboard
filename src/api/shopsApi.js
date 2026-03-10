import { supabase } from '../lib/supabase'
import { toCamel, toSnake } from '../utils/caseConverter'

export const getAllShops = async () => {
  const { data, error } = await supabase
    .from('shops')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return toCamel(data)
}

export const getShopById = async (id) => {
  const { data, error } = await supabase
    .from('shops')
    .select('*')
    .eq('id', id)
    .single()
  if (error) throw new Error(error.message)
  return toCamel(data)
}

export const createShop = async (payload) => {
  const { data, error } = await supabase
    .from('shops')
    .insert(toSnake(payload))
    .select()
    .single()
  if (error) throw new Error(error.message)
  return toCamel(data)
}

export const updateShop = async (id, payload) => {
  const { data, error } = await supabase
    .from('shops')
    .update(toSnake(payload))
    .eq('id', id)
    .select()
    .single()
  if (error) throw new Error(error.message)
  return toCamel(data)
}