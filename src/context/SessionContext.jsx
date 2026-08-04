import { createContext, useContext, useRef } from 'react'

const SessionContext = createContext(null)

// One row's worth of data, keyed exactly like the "sessions" table columns.
// Everything starts null and gets filled in as the participant moves through
// the flow; the whole object is inserted once, on the Survey "Selesai" click.
function makeInitialSession() {
  return {
    session_id:
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : String(Date.now()) + Math.random().toString(16).slice(2),
    created_at: new Date().toISOString(),
    // onboarding
    umur: null,
    jenis_kelamin: null,
    jam_medsos: null,
    skala_kecanduan: null,
    gagal_berhenti: null,
    // feed
    durasi_scroll_detik: null,
    jumlah_video_dilewati: null,
    // game
    pasang_ketemu: null,
    total_klik: null,
    waktu_game_detik: null,
    game_selesai: null,
    level_tercapai: null,
    // choice
    final_choice: null,
    waktu_mikir_detik: null,
    // survey
    perasaan: null,
    skala_fokus: null,
    mau_pasang: null,
    durasi_feedback: null,
    saran: null,
  }
}

export function SessionProvider({ children }) {
  // A ref (not state): pages only write to it; nothing needs to re-render when
  // it changes, and it survives route changes since the provider sits above App.
  const sessionRef = useRef(makeInitialSession())

  const update = (partial) => {
    Object.assign(sessionRef.current, partial)
  }
  const getSession = () => sessionRef.current

  return (
    <SessionContext.Provider value={{ update, getSession }}>
      {children}
    </SessionContext.Provider>
  )
}

export function useSession() {
  const ctx = useContext(SessionContext)
  if (!ctx) throw new Error('useSession must be used within <SessionProvider>')
  return ctx
}
