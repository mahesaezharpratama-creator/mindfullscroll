import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSession } from '../context/SessionContext.jsx'
import {
  Field,
  TextInput,
  Select,
  Scale,
} from '../components/FormControls.jsx'

// --- dummy question config — replace with the real ones later ---
const GENDER_OPTIONS = [
  { value: 'perempuan', label: 'Perempuan' },
  { value: 'laki-laki', label: 'Laki-laki' },
  { value: 'lainnya', label: 'Lainnya / tidak ingin menyebut' },
]
const SOCIAL_HOURS_OPTIONS = [
  { value: '<1', label: 'Kurang dari 1 jam' },
  { value: '1-3', label: '1–3 jam' },
  { value: '3-5', label: '3–5 jam' },
  { value: '5-8', label: '5–8 jam' },
  { value: '>8', label: 'Lebih dari 8 jam' },
]

export default function Onboarding() {
  const navigate = useNavigate()
  const { update } = useSession()

  // All answers live in state for now (not persisted).
  const [form, setForm] = useState({
    umur: '',
    jenisKelamin: '',
    jamMedsos: '',
    kecanduan: null, // 1–5
    bersedia: false,
  })

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  const handleStart = () => {
    if (!form.bersedia) return
    update({
      umur: form.umur ? Number(form.umur) : null,
      jenis_kelamin: form.jenisKelamin || null,
      jam_medsos: form.jamMedsos || null,
      skala_kecanduan: form.kecanduan,
    })
    // eslint-disable-next-line no-console
    console.log('[mindfulscroll] onboarding', form)
    navigate('/feed')
  }

  return (
    <div className="mx-auto flex min-h-[100dvh] w-full max-w-md flex-col gap-6 px-5 py-8">
      <header className="flex flex-col gap-3">
        <h1 className="text-2xl font-bold text-slate-900">
          Selamat Datang 👋
        </h1>
        <p className="text-sm leading-relaxed text-slate-600">
          Ini adalah penelitian tentang kebiasaan scrolling. Kamu akan
          menggunakan aplikasi simulasi selama beberapa menit lalu mengisi
          kuesioner. Data anonim, hanya untuk penelitian.
        </p>
      </header>

      <div className="flex flex-col gap-5">
        <Field label="Umur">
          <TextInput
            type="number"
            inputMode="numeric"
            min={1}
            placeholder="Masukkan umur"
            value={form.umur}
            onChange={(e) => set('umur', e.target.value)}
          />
        </Field>

        <Field label="Jenis kelamin">
          <Select
            options={GENDER_OPTIONS}
            value={form.jenisKelamin}
            onChange={(v) => set('jenisKelamin', v)}
          />
        </Field>

        <Field label="Berapa jam sehari buka media sosial?">
          <Select
            options={SOCIAL_HOURS_OPTIONS}
            value={form.jamMedsos}
            onChange={(v) => set('jamMedsos', v)}
          />
        </Field>

        <Field label="Apakah kamu merasa kecanduan media sosial?">
          <Scale
            value={form.kecanduan}
            onChange={(v) => set('kecanduan', v)}
            lowLabel="Tidak sama sekali"
            highLabel="Sangat kecanduan"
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
          Saya bersedia mengikuti penelitian ini
        </span>
      </label>

      <button
        type="button"
        onClick={handleStart}
        disabled={!form.bersedia}
        className="w-full rounded-2xl bg-slate-900 px-6 py-4 text-lg font-semibold text-white transition enabled:hover:bg-slate-700 enabled:active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
      >
        Mulai
      </button>
    </div>
  )
}
