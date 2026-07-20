import { useState } from 'react'
import { useSession } from '../context/SessionContext.jsx'
import { saveSession } from '../lib/supabase.js'
import {
  Field,
  TextArea,
  Segmented,
  Scale,
} from '../components/FormControls.jsx'

// --- dummy question config — replace with the real ones later ---
const FEELING_OPTIONS = [
  { value: 'kesel', label: 'Kesel' },
  { value: 'kaget', label: 'Kaget' },
  { value: 'biasa', label: 'Biasa' },
  { value: 'lega', label: 'Lega' },
]
const INSTALL_OPTIONS = [
  { value: 'ya', label: 'Ya' },
  { value: 'tidak', label: 'Tidak' },
]
const DURATION_OPTIONS = [
  { value: 'kependekan', label: 'Kependekan' },
  { value: 'pas', label: 'Pas' },
  { value: 'kelamaan', label: 'Kelamaan' },
]

export default function Survey() {
  const { update, getSession } = useSession()
  const [submitted, setSubmitted] = useState(false)

  // All answers live in state for now (not persisted).
  const [form, setForm] = useState({
    perasaan: '',
    fokus: null, // 1–5
    pasangApp: '',
    durasi: '',
    saran: '',
  })

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  const handleSubmit = async () => {
    // Fold the survey answers into the accumulated session, then insert the
    // whole thing as one row. saveSession never throws (logs on failure), so
    // the thank-you screen always shows regardless of the insert result.
    update({
      perasaan: form.perasaan || null,
      skala_fokus: form.fokus,
      mau_pasang: form.pasangApp || null,
      durasi_feedback: form.durasi || null,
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
        <h1 className="text-2xl font-bold text-slate-900">Terima kasih!</h1>
        <p className="text-sm leading-relaxed text-slate-600">
          Jawabanmu sudah terekam. Terima kasih sudah berpartisipasi dalam
          penelitian ini.
        </p>
      </div>
    )
  }

  return (
    <div className="mx-auto flex min-h-[100dvh] w-full max-w-md flex-col gap-6 px-5 py-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold text-slate-900">Kuesioner Akhir</h1>
        <p className="text-sm text-slate-600">
          Beberapa pertanyaan singkat tentang pengalamanmu barusan.
        </p>
      </header>

      <div className="flex flex-col gap-5">
        <Field label="Apa yang kamu rasakan saat layar tertutup?">
          <Segmented
            options={FEELING_OPTIONS}
            value={form.perasaan}
            onChange={(v) => set('perasaan', v)}
          />
        </Field>

        <Field label="Apakah kepalamu terasa lebih fokus?">
          <Scale
            value={form.fokus}
            onChange={(v) => set('fokus', v)}
            lowLabel="Tidak fokus"
            highLabel="Sangat fokus"
          />
        </Field>

        <Field label="Mau memasang aplikasi seperti ini?">
          <Segmented
            options={INSTALL_OPTIONS}
            value={form.pasangApp}
            onChange={(v) => set('pasangApp', v)}
          />
        </Field>

        <Field label="Menurutmu durasi 3 menit tadi…">
          <Segmented
            options={DURATION_OPTIONS}
            value={form.durasi}
            onChange={(v) => set('durasi', v)}
          />
        </Field>

        <Field label="Saran atau masukan (opsional)">
          <TextArea
            placeholder="Tulis di sini…"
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
        Selesai
      </button>
    </div>
  )
}
