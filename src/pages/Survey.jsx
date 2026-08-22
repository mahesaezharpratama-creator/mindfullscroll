import { useState } from 'react'
import { useSession } from '../context/SessionContext.jsx'
import { saveSession } from '../lib/supabase.js'
import { Field, OptionList, TextArea } from '../components/FormControls.jsx'

// --- question config — labels are display text; values are stored as-is ---
const PERASAAN_OPTIONS = [
  { value: 'kaget_sadar', label: 'Startled/annoyed briefly, but became time-aware' },
  { value: 'biasa', label: 'Neutral' },
  { value: 'kesel_keluar', label: 'Very annoyed, wanted to leave the site' },
]
const FOKUS_OPTIONS = [
  { value: 'jernih', label: 'Yes, my mind felt clearer' },
  { value: 'lumayan', label: 'Somewhat' },
  { value: 'pusing', label: 'No, I felt more dizzy' },
]
const DURASI_OPTIONS = [
  { value: 'terlalu_cepat', label: 'Too soon (had not scrolled enough)' },
  { value: 'pas', label: 'Just right for a mental break' },
  { value: 'terlalu_lama', label: 'Too long' },
]
const PASANG_OPTIONS = [
  { value: 'mau_banget', label: 'Definitely yes' },
  { value: 'mikir', label: 'Still thinking about it' },
  { value: 'gak_mau', label: 'No (do not like being interrupted)' },
]

export default function Survey() {
  const { update, getSession } = useSession()
  const [submitted, setSubmitted] = useState(false)

  // All answers live in state for now (not persisted).
  const [form, setForm] = useState({
    perasaan: '',
    fokus: '',
    durasi: '',
    pasangApp: '',
    saran: '',
  })

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  const handleSubmit = async () => {
    // Fold the survey answers into the accumulated session, then insert the
    // whole thing as one row. saveSession never throws (logs on failure), so
    // the thank-you screen always shows regardless of the insert result.
    update({
      perasaan: form.perasaan || null,
      skala_fokus: form.fokus || null,
      durasi_feedback: form.durasi || null,
      mau_pasang: form.pasangApp || null,
      saran: form.saran || null,
    })
    // eslint-disable-next-line no-console
    console.log('[mindfulscroll] survey', form)
    setSubmitted(true)
    await saveSession(getSession())
  }

  if (submitted) {
    return (
      <div className="mx-auto flex min-h-[100dvh] w-full max-w-md flex-col items-center justify-center gap-4 px-6 text-center">
        <div className="text-5xl">🌿</div>
        <h1 className="text-2xl font-bold text-slate-900">Thank you!</h1>
        <p className="text-sm leading-relaxed text-slate-600">
          Your responses have been recorded. Thank you for participating in this
          study.
        </p>
      </div>
    )
  }

  return (
    <div className="mx-auto flex min-h-[100dvh] w-full max-w-md flex-col gap-6 px-5 py-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold text-slate-900">Final Questionnaire</h1>
        <p className="text-sm text-slate-600">
          A few short questions about your experience just now.
        </p>
      </header>

      <div className="flex flex-col gap-6">
        <Field label="1. How did you feel when your scrolling was suddenly stopped by the memory game?">
          <OptionList
            options={PERASAAN_OPTIONS}
            value={form.perasaan}
            onChange={(v) => set('perasaan', v)}
          />
        </Field>

        <Field label="2. After playing the memory game, did your mind feel more relaxed/focused?">
          <OptionList
            options={FOKUS_OPTIONS}
            value={form.fokus}
            onChange={(v) => set('fokus', v)}
          />
        </Field>

        <Field label="3. What do you think about the timing of the game interruption?">
          <OptionList
            options={DURASI_OPTIONS}
            value={form.durasi}
            onChange={(v) => set('durasi', v)}
          />
        </Field>

        <Field label="4. If an interruption app like this really existed, would you install it on your phone?">
          <OptionList
            options={PASANG_OPTIONS}
            value={form.pasangApp}
            onChange={(v) => set('pasangApp', v)}
          />
        </Field>

        <Field label="Suggestions or feedback (optional)">
          <TextArea
            placeholder="Write here…"
            value={form.saran}
            onChange={(e) => set('saran', e.target.value)}
          />
        </Field>
      </div>

      <button
        type="button"
        onClick={handleSubmit}
        className="w-full rounded-2xl bg-emerald-600 px-6 py-4 text-lg font-semibold text-white transition hover:bg-emerald-500 active:scale-[0.98]"
      >
        Finish
      </button>
    </div>
  )
}
