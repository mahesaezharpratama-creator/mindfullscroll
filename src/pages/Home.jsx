import { useNavigate } from 'react-router-dom'

const FEATURES = [
  {
    icon: '⏱️',
    title: 'Sadar Waktu',
    desc: 'Menyela scroll tanpa henti supaya kamu tak lagi kehilangan jejak waktu.',
  },
  {
    icon: '🧠',
    title: 'Pulihkan Fokus',
    desc: 'Mini-game memori jadi jeda singkat untuk menyegarkan pikiran.',
  },
  {
    icon: '🕹️',
    title: 'Kamu yang Pilih',
    desc: 'Setelah jeda, kamu bebas memutuskan: istirahat atau lanjut scroll.',
  },
]

const STEPS = [
  'Scroll feed video pendek seperti biasa.',
  'Setelah 15 menit, muncul jeda otomatis berisi mini-game memori.',
  'Selesai bermain, kamu memilih: berhenti atau lanjut scroll.',
]

export default function Home() {
  const navigate = useNavigate()

  return (
    <div className="mx-auto flex min-h-[100dvh] w-full max-w-md flex-col px-6 py-10">
      {/* hero */}
      <header className="flex flex-col items-center text-center">
        <div className="text-6xl">🌿</div>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
          MindfullScroll
        </h1>
        <p className="mt-1 text-sm font-medium text-emerald-700">
          Sadar sebelum kebablasan scroll.
        </p>
      </header>

      {/* apa itu */}
      <section className="mt-8 rounded-2xl bg-slate-100 p-5">
        <h2 className="text-base font-bold text-slate-900">
          Apa itu MindfullScroll?
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          MindfullScroll adalah aplikasi simulasi yang membantumu menyadari
          kebiasaan scrolling video pendek. Kamu tetap scroll seperti biasa,
          tapi setelah beberapa waktu aplikasi akan menyela dengan jeda
          mini-game agar pikiranmu beristirahat sejenak — lalu kamu bebas
          memilih untuk lanjut atau berhenti.
        </p>
      </section>

      {/* fitur */}
      <section className="mt-6 flex flex-col gap-3">
        {FEATURES.map((f) => (
          <div
            key={f.title}
            className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4"
          >
            <div className="text-2xl">{f.icon}</div>
            <div>
              <p className="text-sm font-semibold text-slate-800">{f.title}</p>
              <p className="mt-0.5 text-sm leading-snug text-slate-500">
                {f.desc}
              </p>
            </div>
          </div>
        ))}
      </section>

      {/* cara kerja */}
      <section className="mt-6">
        <h2 className="text-base font-bold text-slate-900">Cara Kerjanya</h2>
        <ol className="mt-3 flex flex-col gap-3">
          {STEPS.map((s, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-sm font-bold text-white">
                {i + 1}
              </span>
              <span className="pt-0.5 text-sm leading-snug text-slate-600">
                {s}
              </span>
            </li>
          ))}
        </ol>
      </section>

      {/* CTA */}
      <button
        type="button"
        onClick={() => navigate('/onboarding')}
        className="mt-9 w-full rounded-2xl bg-slate-900 px-6 py-4 text-lg font-semibold text-white transition hover:bg-slate-700 active:scale-[0.98]"
      >
        Mulai
      </button>
      <p className="mt-3 text-center text-xs text-slate-400">
        Data anonim • hanya untuk penelitian
      </p>
    </div>
  )
}
