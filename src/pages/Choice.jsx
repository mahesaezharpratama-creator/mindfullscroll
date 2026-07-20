import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSession } from '../context/SessionContext.jsx'

export default function Choice() {
  const navigate = useNavigate()
  const { update } = useSession()

  // When the page appeared — used to measure decision time.
  const shownAtRef = useRef(Date.now())
  const decidedRef = useRef(false)

  // --- silent state (not persisted yet) ---
  const [choice, setChoice] = useState({ option: null, decisionSeconds: null })

  const handleChoose = (option) => {
    if (decidedRef.current) return
    decidedRef.current = true

    const decisionSeconds = Math.round((Date.now() - shownAtRef.current) / 1000)
    const record = { option, decisionSeconds }
    setChoice(record)
    update({
      final_choice: option,
      waktu_mikir_detik: decisionSeconds,
    })
    // eslint-disable-next-line no-console
    console.log('[mindfulscroll] choice', record)

    navigate('/survey')
  }

  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-10 px-6 text-center">
      <h1 className="max-w-md text-2xl font-semibold leading-snug text-slate-800">
        Sesi rehatmu sudah selesai. Apa yang ingin kamu lakukan sekarang?
      </h1>

      <div className="flex w-full max-w-md flex-col gap-4">
        <button
          type="button"
          onClick={() => handleChoose('lanjut_scroll')}
          className="w-full rounded-2xl bg-slate-900 px-6 py-5 text-lg font-semibold text-white transition hover:bg-slate-700 active:scale-[0.98]"
        >
          Lanjut Scroll
        </button>
        <button
          type="button"
          onClick={() => handleChoose('istirahat')}
          className="w-full rounded-2xl bg-emerald-600 px-6 py-5 text-lg font-semibold text-white transition hover:bg-emerald-500 active:scale-[0.98]"
        >
          Istirahat
        </button>
      </div>
    </div>
  )
}
