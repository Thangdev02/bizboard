// snake_case → camelCase (Supabase trả về → component dùng)
export const toCamel = (obj) => {
    if (Array.isArray(obj)) return obj.map(toCamel)
    if (obj === null || typeof obj !== 'object') return obj
    return Object.fromEntries(
      Object.entries(obj).map(([k, v]) => [
        k.replace(/_([a-z])/g, (_, l) => l.toUpperCase()),
        toCamel(v),
      ]),
    )
  }
  
  // camelCase → snake_case (component gửi lên → Supabase)
  export const toSnake = (obj) => {
    if (Array.isArray(obj)) return obj.map(toSnake)
    if (obj === null || typeof obj !== 'object') return obj
    return Object.fromEntries(
      Object.entries(obj).map(([k, v]) => [
        k.replace(/[A-Z]/g, (l) => `_${l.toLowerCase()}`),
        toSnake(v),
      ]),
    )
  }