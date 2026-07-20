import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Null if env isn't configured — callers guard on this so the app never crashes.
export const supabase = url && anonKey ? createClient(url, anonKey) : null

// Insert one participant row into "sessions". Never throws: on any failure it
// just logs to the console so the participant flow is never interrupted.
export async function saveSession(row) {
  if (!supabase) {
    console.error(
      '[mindfulscroll] Supabase not configured (missing VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY)',
    )
    return { ok: false }
  }
  try {
    const { error } = await supabase.from('sessions').insert(row)
    if (error) {
      console.error('[mindfulscroll] session insert failed', error)
      return { ok: false, error }
    }
    console.log('[mindfulscroll] session saved', row.session_id)
    return { ok: true }
  } catch (err) {
    console.error('[mindfulscroll] session insert threw', err)
    return { ok: false, error: err }
  }
}
