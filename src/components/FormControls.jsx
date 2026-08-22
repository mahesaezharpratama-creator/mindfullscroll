// Small, reusable form controls shared by Onboarding & Survey.
// Swap real questions later by editing the config arrays in each page —
// these widgets don't need to change.

export function Field({ label, children }) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-sm font-semibold text-slate-700">{label}</span>
      {children}
    </label>
  )
}

const baseInput =
  'w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base outline-none focus:border-slate-900'

export function TextInput(props) {
  return <input className={baseInput} {...props} />
}

export function TextArea(props) {
  return <textarea rows={4} className={`${baseInput} resize-none`} {...props} />
}

export function Select({ options, placeholder = 'Select…', value, onChange }) {
  return (
    <select
      className={baseInput}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="" disabled>
        {placeholder}
      </option>
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  )
}

// A row of tappable option buttons (good touch targets on mobile).
export function Segmented({ options, value, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => {
        const active = value === opt.value
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`flex-1 rounded-xl border px-3 py-3 text-sm font-medium transition ${
              active
                ? 'border-slate-900 bg-slate-900 text-white'
                : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400'
            }`}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}

// Vertical single-choice list — good for options with long labels on mobile.
export function OptionList({ options, value, onChange }) {
  return (
    <div className="flex flex-col gap-2">
      {options.map((opt) => {
        const active = value === opt.value
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`w-full rounded-xl border px-4 py-3 text-left text-sm leading-snug transition ${
              active
                ? 'border-slate-900 bg-slate-900 font-medium text-white'
                : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400'
            }`}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}

// 1–5 rating scale.
export function Scale({ value, onChange, min = 1, max = 5, lowLabel, highLabel }) {
  const points = []
  for (let n = min; n <= max; n++) points.push(n)
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex gap-2">
        {points.map((n) => {
          const active = value === n
          return (
            <button
              key={n}
              type="button"
              onClick={() => onChange(n)}
              className={`aspect-square flex-1 rounded-xl border text-lg font-semibold transition ${
                active
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400'
              }`}
            >
              {n}
            </button>
          )
        })}
      </div>
      {(lowLabel || highLabel) && (
        <div className="flex justify-between text-xs text-slate-400">
          <span>{lowLabel}</span>
          <span>{highLabel}</span>
        </div>
      )}
    </div>
  )
}
