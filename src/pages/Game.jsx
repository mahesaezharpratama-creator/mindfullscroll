import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSession } from '../context/SessionContext.jsx'

const GAME_DURATION = 5 * 60 // seconds — one clock for the WHOLE game (all levels)
const FLIP_BACK_DELAY = 800 // ms a mismatched pair stays visible

// Emoji pool — levels use the first N of these. Add more to allow more levels.
const EMOJI_POOL = [
  '🍄', '🌙', '🌊', '🔥', '🌸', '⭐', '🍀', '🎈',
  '🍉', '🐳', '🌈', '🎧', '🚀', '🍩', '🦋', '🌵',
  '🍔', '⚡', '🎲', '🐙', '🍒', '🌻',
]

const BASE_PAIRS = 8 // level 1 = 8 pairs (4×4)
const PAIRS_PER_LEVEL = 2 // each level adds one more row (4 cards = 2 pairs)

// How many pairs a given level has (capped by the emoji pool).
function pairsForLevel(level) {
  return Math.min(BASE_PAIRS + (level - 1) * PAIRS_PER_LEVEL, EMOJI_POOL.length)
}

// Build a shuffled deck for a level (each emoji twice). `level` is baked into
// the card ids so React never reuses DOM nodes between levels.
function makeDeck(pairCount, level) {
  const deck = EMOJI_POOL.slice(0, pairCount).flatMap((emoji, pairId) => [
    { id: `L${level}-${pairId}-a`, pairId, emoji },
    { id: `L${level}-${pairId}-b`, pairId, emoji },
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

  const [level, setLevel] = useState(1)
  const [deck, setDeck] = useState(() => makeDeck(pairsForLevel(1), 1))
  const [flipped, setFlipped] = useState([]) // indices currently face-up & unmatched
  const [matched, setMatched] = useState(() => new Set()) // matched pairIds THIS level
  const [locked, setLocked] = useState(false) // input lock during flip-back
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION)
  const [timeExpired, setTimeExpired] = useState(false)

  const levelPairs = pairsForLevel(level)

  // --- silent stats: totals accumulate ACROSS levels (not reset per level) ---
  const startRef = useRef(Date.now())
  const timeExpiredRef = useRef(false)
  const [stats, setStats] = useState({
    pairsFound: 0, // cumulative pairs solved across all levels
    totalClicks: 0, // cumulative card clicks
    timeUsed: 0,
    outcome: null, // 'completed'
    timeExpired: false, // did the clock hit 0 before finishing?
    levelReached: 1,
  })
  const statsRef = useRef(stats)
  statsRef.current = stats // ref mirror so finish() can read final values
  const endedRef = useRef(false)

  // Finish once: record stats to the session store, then move to Choice.
  const finish = useCallback(
    (reachedLevel) => {
      if (endedRef.current) return
      endedRef.current = true
      const s = statsRef.current
      const summary = {
        pairsFound: s.pairsFound,
        totalClicks: s.totalClicks,
        timeUsed: Math.round((Date.now() - startRef.current) / 1000),
        outcome: 'completed',
        timeExpired: timeExpiredRef.current,
        levelReached: reachedLevel,
      }
      setStats(summary)
      update({
        pasang_ketemu: summary.pairsFound,
        total_klik: summary.totalClicks,
        waktu_game_detik: summary.timeUsed,
        game_selesai: summary.outcome === 'completed',
        level_tercapai: summary.levelReached,
      })
      // eslint-disable-next-line no-console
      console.log('[mindfulscroll] game summary', summary)
      navigate('/choice')
    },
    [navigate, update],
  )

  // Countdown timer — ONE clock for the whole game. It keeps running across
  // level changes (timeLeft is never reset). Reaching 0 doesn't end the game,
  // it just stops the clock; the player still finishes the current level.
  useEffect(() => {
    if (timeLeft <= 0) {
      timeExpiredRef.current = true
      setTimeExpired(true)
      return
    }
    const id = setTimeout(() => setTimeLeft((t) => t - 1), 1000)
    return () => clearTimeout(id)
  }, [timeLeft])

  // A level is cleared once all its pairs are matched.
  useEffect(() => {
    if (matched.size === 0 || matched.size !== levelPairs) return

    if (timeExpiredRef.current) {
      // Time's already up — this was the last level. Exit to Choice.
      finish(level)
    } else {
      // Still time on the clock → next level with more cards, SAME timer.
      const nextLevel = level + 1
      setLevel(nextLevel)
      setDeck(makeDeck(pairsForLevel(nextLevel), nextLevel))
      setMatched(new Set())
      setFlipped([])
      setLocked(false)
    }
  }, [matched, levelPairs, level, finish])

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
      <header className="sticky top-0 z-10 -mx-4 flex items-center justify-between bg-slate-50/95 px-4 py-2 backdrop-blur">
        <div>
          <h1 className="text-xl font-bold sm:text-2xl">Memory Match</h1>
          <p className="text-sm font-medium text-slate-500">Level {level}</p>
        </div>
        <div
          className={`rounded-full px-4 py-1.5 font-mono text-lg font-semibold tabular-nums ${
            timeLeft <= 30 ? 'bg-red-100 text-red-700' : 'bg-slate-900 text-white'
          }`}
        >
          {formatTime(timeLeft)}
        </div>
      </header>

      <div className="grid grid-cols-4 gap-3">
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
          ? 'Waktu habis — selesaikan level ini untuk lanjut 🌿'
          : `Pasangan ketemu: ${matched.size} / ${levelPairs}`}
      </p>
    </div>
  )
}
