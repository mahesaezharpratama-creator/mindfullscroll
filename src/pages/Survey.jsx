import { useState } from 'react'
import { useSession } from '../context/SessionContext.jsx'
import { saveSession } from '../lib/supabase.js'
import { Field, OptionList, TextArea } from '../components/FormControls.jsx'

// --- question config — edit labels/values here to change wording ---
const PERASAAN_OPTIONS = [
  { value: 'kaget_sadar', label: 'Kaget/kesel bentar, tapi terus sadar waktu' },
  { value: 'biasa', label: 'Biasa aja' },
  { value: 'kesel_keluar', label: 'Kesel banget, pengen keluar dari web' },
]
const FOKUS_OPTIONS = [
  { value: 'jernih', label: 'Ya, pikiran jadi balik jernih' },
  { value: 'lumayan', label: 'Lumayan' },
  { value: 'pusing', label: 'Enggak, malah makin pusing' },
]
const DURASI_OPTIONS = [
  { value: 'terlalu_cepat', label: 'Terlalu cepat (belum puas scrolling)' },
  { value: 'pas', label: 'Pas banget buat ngasih jeda otak' },
  { value: 'terlalu_lama', label: 'Terlalu lama' },
]
const PASANG_OPTIONS = [
  { value: 'mau_banget', label: 'Mau banget' },
  { value: 'mikir', label: 'Masih mikir-mikir' },
  { value: 'gak_mau', label: 'Gak mau (gak suka diganggu)' },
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

      <div className="flex flex-col gap-6">
        <Field label="1. Gimana perasaanmu pas lagi asik scrolling tiba-tiba di-stop otomatis sama game memory?">
          <OptionList
            options={PERASAAN_OPTIONS}
            value={form.perasaan}
            onChange={(v) => set('perasaan', v)}
          />
        </Field>

        <Field label="2. Setelah main game memory tadi, apakah kepalamu merasa lebih rileks/fokus?">
          <OptionList
            options={FOKUS_OPTIONS}
            value={form.fokus}
            onChange={(v) => set('fokus', v)}
          />
        </Field>

        <Field label="3. Menurutmu, durasi munculnya interupsi game tadi gimana?">
          <OptionList
            options={DURASI_OPTIONS}
            value={form.durasi}
            onChange={(v) => set('durasi', v)}
          />
        </Field>

        <Field label="4. Kalau sistem/aplikasi interupsi kayak gini beneran ada, kamu mau pasang di HP-mu?">
          <OptionList
            options={PASANG_OPTIONS}
            value={form.pasangApp}
            onChange={(v) => set('pasangApp', v)}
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
