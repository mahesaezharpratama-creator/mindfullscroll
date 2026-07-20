import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSession } from '../context/SessionContext.jsx'

const GAME_DURATION = 5 * 60 // seconds — change to adjust the countdown
const FLIP_BACK_DELAY = 800 // ms a mismatched pair stays visible
const PAIRS = ['🍄', '🌙', '🌊', '🔥', '🌸', '⭐', '🍀', '🎈'] // 8 pairs → 16 cards

// Build a shuffled deck of 12 cards (each emoji twice).
function makeDeck() {
  const deck = PAIRS.flatMap((emoji, pairId) => [
    { id: `${pairId}-a`, pairId, emoji },
    { id: `${pairId}-b`, pairId, emoji },
  ])
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[deck[i], deck[j]] = [deck[j], deck[i]]
  }
  return deck
}

function formatTime(total) {
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

export default function Game() {
  const navigate = useNavigate()
  const { update } = useSession()

  const [deck, setDeck] = useState(() => makeDeck())
  const [flipped, setFlipped] = useState([]) // indices currently face-up & unmatched
  const [matched, setMatched] = useState(() => new Set()) // matched pairIds
  const [locked, setLocked] = useState(false) // input lock during flip-back
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION)
  const [timeExpired, setTimeExpired] = useState(false)

  // --- silent stats (state only, not persisted) ---
  const startRef = useRef(Date.now())
  const timeExpiredRef = useRef(false)
  const [stats, setStats] = useState({
    pairsFound: 0,
    totalClicks: 0,
    timeUsed: 0,
    outcome: null, // 'completed'
    timeExpired: false, // did the clock hit 0 before finishing?
  })
  const statsRef = useRef(stats)
  statsRef.current = stats // keep a ref mirror so finish() can read final values
  const endedRef = useRef(false)

  // Finish once: record stats to the session store, then move to Choice.
  const finish = useCallback(() => {
    if (endedRef.current) return
    endedRef.current = true
    const s = statsRef.current
    const summary = {
      pairsFound: s.pairsFound,
      totalClicks: s.totalClicks,
      timeUsed: Math.round((Date.now() - startRef.current) / 1000),
      outcome: 'completed',
      timeExpired: timeExpiredRef.current,
    }
    setStats(summary)
    update({
      pasang_ketemu: summary.pairsFound,
      total_klik: summary.totalClicks,
      waktu_game_detik: summary.timeUsed,
      game_selesai: summary.outcome === 'completed',
    })
    // eslint-disable-next-line no-console
    console.log('[mindfulscroll] game summary', summary)
    navigate('/choice')
  }, [navigate, update])

  // Countdown timer. Reaching 0 does NOT end the game — it just stops the
  // clock; the player still has to finish before moving on.
  useEffect(() => {
    if (timeLeft <= 0) {
      timeExpiredRef.current = true
      setTimeExpired(true)
      return
    }
    const id = setTimeout(() => setTimeLeft((t) => t - 1), 1000)
    return () => clearTimeout(id)
  }, [timeLeft])

  // The only way out: all pairs matched → go to Choice.
  useEffect(() => {
    if (matched.size === PAIRS.length) {
      finish()
    }
  }, [matched, finish])

  const handleCardClick = (index) => {
    if (locked) return
    const card = deck[index]
    if (matched.has(card.pairId)) return // already solved
    if (flipped.includes(index)) return // same card clicked twice

    setStats((s) => ({ ...s, totalClicks: s.totalClicks + 1 }))

    const next = [...flipped, index]
    setFlipped(next)

    if (next.length === 2) {
      const [a, b] = next
      if (deck[a].pairId === deck[b].pairId) {
        // match — keep them open
        setMatched((prev) => {
          const updated = new Set(prev)
          updated.add(deck[a].pairId)
          return updated
        })
        setStats((s) => ({ ...s, pairsFound: s.pairsFound + 1 }))
        setFlipped([])
      } else {
        // mismatch — flip both back after a short beat
        setLocked(true)
        setTimeout(() => {
          setFlipped([])
          setLocked(false)
        }, FLIP_BACK_DELAY)
      }
    }
  }

  const isFaceUp = (index) =>
    flipped.includes(index) || matched.has(deck[index].pairId)

  return (
    <div className="mx-auto flex min-h-[100dvh] w-full max-w-md flex-col justify-center gap-5 px-4 py-6">
      <header className="flex items-center justify-between">
        <h1 className="text-xl font-bold sm:text-2xl">Memory Match</h1>
        <div
          className={`rounded-full px-4 py-1.5 font-mono text-lg font-semibold tabular-nums ${
            timeLeft <= 30
              ? 'bg-red-100 text-red-700'
              : 'bg-slate-900 text-white'
          }`}
        >
          {formatTime(timeLeft)}
        </div>
      </header>

      <div className="grid grid-cols-4 grid-rows-4 gap-3">
        {deck.map((card, index) => {
          const faceUp = isFaceUp(index)
          const solved = matched.has(card.pairId)
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => handleCardClick(index)}
              disabled={faceUp || locked}
              className={`flex aspect-square items-center justify-center rounded-2xl text-4xl transition ${
                faceUp
                  ? solved
                    ? 'bg-emerald-100 ring-2 ring-emerald-400'
                    : 'bg-white ring-2 ring-slate-300'
                  : 'bg-slate-900 hover:bg-slate-700 active:scale-95'
              }`}
              aria-label={faceUp ? card.emoji : 'Hidden card'}
            >
              {faceUp ? card.emoji : ''}
            </button>
          )
        })}
      </div>

      <p className="text-center text-sm text-slate-500">
        {timeExpired
          ? 'Waktu habis — selesaikan dulu untuk lanjut 🌿'
          : `Pasangan ketemu: ${stats.pairsFound} / ${PAIRS.length}`}
      </p>
    </div>
  )
}
