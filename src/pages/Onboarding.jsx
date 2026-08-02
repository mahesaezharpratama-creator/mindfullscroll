import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSession } from '../context/SessionContext.jsx'
import { Field, OptionList } from '../components/FormControls.jsx'

// --- question config — edit labels/values here to change wording ---
const UMUR_OPTIONS = [
  { value: 'lt_15', label: '< 15 Tahun' },
  { value: '15_18', label: '15 – 18 Tahun (Usia SMA)' },
  { value: 'gt_18', label: '> 18 Tahun' },
]
const GENDER_OPTIONS = [
  { value: 'perempuan', label: 'Perempuan' },
  { value: 'laki-laki', label: 'Laki-laki' },
  { value: 'lainnya', label: 'Lainnya / tidak ingin menyebut' },
]
const JAM_SCROLL_OPTIONS = [
  { value: 'lt_1', label: '< 1 Jam' },
  { value: '1_3', label: '1 – 3 Jam' },
  { value: 'gt_3', label: '> 3 Jam' },
]
const KECANDUAN_OPTIONS = [
  { value: 'ya_banget', label: 'Ya, banget (susah berhenti)' },
  { value: 'kadang', label: 'Lumayan / Kadang-kadang' },
  { value: 'terkontrol', label: 'Gak terlalu (masih bisa kontrol)' },
]
const GAGAL_BERHENTI_OPTIONS = [
  { value: 'sering', label: 'Sering banget' },
  { value: 'beberapa_kali', label: 'Pernah beberapa kali' },
  { value: 'tidak_pernah', label: 'Gak pernah' },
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
        <h1 className="text-2xl font-bold text-slate-900">Selamat Datang 👋</h1>
        <p className="text-sm leading-relaxed text-slate-600">
          Ini adalah penelitian tentang kebiasaan scrolling. Kamu akan
          menggunakan aplikasi simulasi selama beberapa menit lalu mengisi
          kuesioner. Data anonim, hanya untuk penelitian.
        </p>
      </header>

      <div className="flex flex-col gap-6">
        <Field label="1. Berapa umur kamu saat ini?">
          <OptionList
            options={UMUR_OPTIONS}
            value={form.umur}
            onChange={(v) => set('umur', v)}
          />
        </Field>

        <Field label="Jenis kelamin">
          <OptionList
            options={GENDER_OPTIONS}
            value={form.jenisKelamin}
            onChange={(v) => set('jenisKelamin', v)}
          />
        </Field>

        <Field label="2. Berapa jam biasanya kamu scrolling TikTok/Reels dalam sehari?">
          <OptionList
            options={JAM_SCROLL_OPTIONS}
            value={form.jamMedsos}
            onChange={(v) => set('jamMedsos', v)}
          />
        </Field>

        <Field label="3. Apakah kamu merasa sudah di tahap kecanduan / susah berhenti scrolling?">
          <OptionList
            options={KECANDUAN_OPTIONS}
            value={form.kecanduan}
            onChange={(v) => set('kecanduan', v)}
          />
        </Field>

        <Field label="4. Pernah berniat berhenti scrolling buat belajar/istirahat, tapi tetap gagal?">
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
