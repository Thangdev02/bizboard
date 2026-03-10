import { supabase } from '../lib/supabase'
import { toCamel, toSnake } from '../utils/caseConverter'

export const getOrdersByShop = async (shopId) => {
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .eq('shop_id', shopId)
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return toCamel(data)
}

export const createOrder = async (payload) => {
  const { data, error } = await supabase
    .from('orders')
    .insert(toSnake(payload))
    .select()
    .single()
  if (error) throw new Error(error.message)
  return toCamel(data)
}

export const updateOrder = async (id, payload) => {
  const { data, error } = await supabase
    .from('orders')
    .update(toSnake(payload))
    .eq('id', id)
    .select()
    .single()
  if (error) throw new Error(error.message)
  return toCamel(data)
}

export const deleteOrder = async (id) => {
  const { error } = await supabase
    .from('orders')
    .delete()
    .eq('id', id)
  if (error) throw new Error(error.message)
}