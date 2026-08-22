import { useNavigate } from 'react-router-dom'

const FEATURES = [
  {
    icon: '⏱️',
    title: 'Stay Time-Aware',
    desc: 'Interrupts endless scrolling so you never lose track of time.',
  },
  {
    icon: '🧠',
    title: 'Restore Focus',
    desc: 'A memory mini-game gives your mind a short, refreshing break.',
  },
  {
    icon: '🕹️',
    title: 'You Decide',
    desc: 'After the break, you freely choose: take a break or keep scrolling.',
  },
]

const STEPS = [
  'Scroll the short-video feed as usual.',
  'After 15 minutes, an automatic break with a memory mini-game appears.',
  'When the game ends, you choose: stop or keep scrolling.',
]

export default function Home() {
  const navigate = useNavigate()

  return (
    <div className="mx-auto flex min-h-[100dvh] w-full max-w-md flex-col px-6 py-10">
      {/* hero */}
      <header className="flex flex-col items-center text-center">
        <div className="text-6xl">🌿</div>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
          MindfulScroll
        </h1>
        <p className="mt-1 text-sm font-medium text-emerald-700">
          Scroll mindfully, not endlessly.
        </p>
      </header>

      {/* what is it */}
      <section className="mt-8 rounded-2xl bg-slate-100 p-5">
        <h2 className="text-base font-bold text-slate-900">
          What is MindfulScroll?
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          MindfulScroll is a simulation app that helps you become aware of your
          short-video scrolling habits. You scroll as you normally would, but
          after a while the app interrupts you with a short mini-game break so
          your mind can rest — then you are free to choose whether to keep
          scrolling or stop.
        </p>
      </section>

      {/* features */}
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

      {/* how it works */}
      <section className="mt-6">
        <h2 className="text-base font-bold text-slate-900">How It Works</h2>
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
        Start
      </button>
      <p className="mt-3 text-center text-xs text-slate-400">
        Anonymous data • for research only
      </p>
    </div>
  )
}
