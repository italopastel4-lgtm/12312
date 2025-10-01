import { createClient } from '@supabase/supabase-js'
import { jwtDecode } from 'jwt-decode'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export const checkAdminPermission = async () => {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return false

  const { data, error } = await supabase
    .from('users')
    .select('role')
    .eq('id', user.id)
    .maybeSingle()

  if (error) {
    console.error('Error checking admin permission:', error)
    return false
  }

  return data?.role === 'admin'
}

export const subscribeToChanges = (table, callback) => {
  const subscription = supabase
    .channel(`public:${table}`)
    .on('postgres_changes', { event: '*', schema: 'public', table }, payload => {
      callback(payload)
    })
    .subscribe()

  return subscription
}

export const logAdminActivity = async (action, details) => {
  try {
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      console.error('Admin activity log failed: User not found.')
      return
    }

    const { error } = await supabase.from('logs').insert([
      { user_id: user.id, user_email: user.email, action, details }
    ])

    if (error) {
      console.error('Error logging admin activity:', error)
    }
  } catch (error) {
    console.error('Exception in logAdminActivity:', error)
  }
}
