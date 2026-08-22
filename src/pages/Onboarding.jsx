import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSession } from '../context/SessionContext.jsx'
import { Field, OptionList } from '../components/FormControls.jsx'

// --- question config — labels are display text; values are stored as-is ---
const UMUR_OPTIONS = [
  { value: 'lt_15', label: '< 15 years' },
  { value: '15_18', label: '15–18 years (high-school age)' },
  { value: 'gt_18', label: '> 18 years' },
]
const GENDER_OPTIONS = [
  { value: 'perempuan', label: 'Female' },
  { value: 'laki-laki', label: 'Male' },
  { value: 'lainnya', label: 'Other / prefer not to say' },
]
const JAM_SCROLL_OPTIONS = [
  { value: 'lt_1', label: '< 1 hour' },
  { value: '1_3', label: '1–3 hours' },
  { value: 'gt_3', label: '> 3 hours' },
]
const KECANDUAN_OPTIONS = [
  { value: 'ya_banget', label: 'Yes, absolutely (hard to stop)' },
  { value: 'kadang', label: 'Somewhat / sometimes' },
  { value: 'terkontrol', label: 'Not really (still in control)' },
]
const GAGAL_BERHENTI_OPTIONS = [
  { value: 'sering', label: 'Very often' },
  { value: 'beberapa_kali', label: 'A few times' },
  { value: 'tidak_pernah', label: 'Never' },
]

export default function Onboarding() {
  const navigate = useNavigate()
  const { update } = useSession()

  // All answers live in state for now (not persisted).
  const [form, setForm] = useState({
    umur: '',
    jenisKelamin: '',
    jamMedsos: '',
    kecanduan: '',
    gagalBerhenti: '',
    bersedia: false,
  })

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  const handleStart = () => {
    if (!form.bersedia) return
    update({
      umur: form.umur || null,
      jenis_kelamin: form.jenisKelamin || null,
      jam_medsos: form.jamMedsos || null,
      skala_kecanduan: form.kecanduan || null,
      gagal_berhenti: form.gagalBerhenti || null,
    })
    // eslint-disable-next-line no-console
    console.log('[mindfulscroll] onboarding', form)
    navigate('/feed')
  }

  return (
    <div className="mx-auto flex min-h-[100dvh] w-full max-w-md flex-col gap-6 px-5 py-8">
      <header className="flex flex-col gap-3">
        <h1 className="text-2xl font-bold text-slate-900">Welcome 👋</h1>
        <p className="text-sm leading-relaxed text-slate-600">
          This is a study about scrolling habits. You will use a simulation app
          for a few minutes and then answer a questionnaire. Your data is
          anonymous and used for research only.
        </p>
      </header>

      <div className="flex flex-col gap-6">
        <Field label="1. How old are you?">
          <OptionList
            options={UMUR_OPTIONS}
            value={form.umur}
            onChange={(v) => set('umur', v)}
          />
        </Field>

        <Field label="Gender">
          <OptionList
            options={GENDER_OPTIONS}
            value={form.jenisKelamin}
            onChange={(v) => set('jenisKelamin', v)}
          />
        </Field>

        <Field label="2. How many hours do you usually scroll TikTok/Reels per day?">
          <OptionList
            options={JAM_SCROLL_OPTIONS}
            value={form.jamMedsos}
            onChange={(v) => set('jamMedsos', v)}
          />
        </Field>

        <Field label="3. Do you feel you are at the point of addiction / that it is hard to stop scrolling?">
          <OptionList
            options={KECANDUAN_OPTIONS}
            value={form.kecanduan}
            onChange={(v) => set('kecanduan', v)}
          />
        </Field>

        <Field label="4. Have you ever intended to stop scrolling to study/rest, but still failed?">
          <OptionList
            options={GAGAL_BERHENTI_OPTIONS}
            value={form.gagalBerhenti}
            onChange={(v) => set('gagalBerhenti', v)}
          />
        </Field>
      </div>

      <label className="flex items-start gap-3 rounded-xl bg-slate-100 p-4">
        <input
          type="checkbox"
          checked={form.bersedia}
          onChange={(e) => set('bersedia', e.target.checked)}
          className="mt-0.5 h-5 w-5 shrink-0 accent-slate-900"
        />
        <span className="text-sm text-slate-700">
          I am willing to participate in this study
        </span>
      </label>

      <button
        type="button"
        onClick={handleStart}
        disabled={!form.bersedia}
        className="w-full rounded-2xl bg-slate-900 px-6 py-4 text-lg font-semibold text-white transition enabled:hover:bg-slate-700 enabled:active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
      >
        Start
      </button>
    </div>
  )
}
