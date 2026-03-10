import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY,
  {
    auth: {
      // Tắt lock để tránh bug React Strict Mode
      lock: (name, acquireTimeout, fn) => fn(),
      detectSessionInUrl: true,
      persistSession: true,
    },
  }
)