import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { fetchPortraitVideos } from '../lib/pexels.js'
import { useSession } from '../context/SessionContext.jsx'

// How long the feed runs before the break takes over. Change this one value.
const SCROLL_DURATION = 15 * 60 * 1000 // 15 minutes, in ms
// Countdown shown on the break overlay before redirecting to /game.
const REDIRECT_COUNTDOWN = 3 // seconds

// Fake, non-functional metadata paired with each video by index.
const USERNAMES = [
  'wanderlens', 'quietfrances', 'noor.films', 'the_slowlab', 'kaia.moves',
  'driftwood.co', 'mellowmars', 'realtalkrio', 'soft.system', 'ovohaze',
  'panoramica', 'lumen.diary', 'northbound', 'pocket.forest', 'valeoo',
]
const CAPTIONS = [
  'a slow morning, on purpose ☕', 'pov: you touched grass today 🌿',
  'saving this feeling for later', 'no thoughts, just this view',
  'reminder to look up more often', 'the world is quietly showing off',
  'ten seconds of calm ✨', 'breathe in, scroll less',
  'found this little pocket of peace', 'romanticize the ordinary',
  'soft light hits different', 'take the long way home',
  'nothing to prove today', 'present tense only',
  'this is your sign to rest',
]

// Stable pseudo-counts so numbers don't reshuffle on re-render.
function counts(seed) {
  const like = 3200 + ((seed * 977) % 90000)
  const share = 120 + ((seed * 131) % 8000)
  const save = 300 + ((seed * 271) % 20000)
  return { like, share, save }
}

function fmt(n) {
  if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'K'
  return String(n)
}

function ActionButton({ label, value, children }) {
  return (
    <button
      type="button"
      className="flex flex-col items-center gap-1 text-white"
      aria-label={label}
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 backdrop-blur-sm transition active:scale-90">
        {children}
      </span>
      <span className="text-xs font-semibold drop-shadow">{fmt(value)}</span>
    </button>
  )
}

function VideoCard({ video, username, caption, meta, active }) {
  const ref = useRef(null)

  // Play only the active card; pause (and rewind) neighbours to free the
  // decoder and stop them eating CPU/network in the background.
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (active) {
      el.play().catch(() => {})
    } else {
      el.pause()
      el.currentTime = 0
    }
  }, [active])

  return (
    <>
      <video
        ref={ref}
        src={video.src}
        poster={video.poster}
        loop
        muted
        playsInline
        preload="auto"
        // translateZ(0) + will-change promote the video to its own GPU layer.
        className="absolute inset-0 h-full w-full transform-gpu object-cover [will-change:transform]"
      />
      {/* readability gradient */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/70 to-transparent" />

      {/* right action rail — no comment button */}
      <div className="absolute bottom-24 right-3 flex flex-col items-center gap-5">
        <ActionButton label="Like" value={meta.like}>
          <svg viewBox="0 0 24 24" className="h-7 w-7 fill-white">
            <path d="M12 21s-6.7-4.35-9.33-8.24C.9 10 1.4 6.6 4.1 5.2c2-1.03 4.2-.36 5.4 1.2L12 9l2.5-2.6c1.2-1.56 3.4-2.23 5.4-1.2 2.7 1.4 3.2 4.8 1.43 7.56C18.7 16.65 12 21 12 21z" />
          </svg>
        </ActionButton>
        <ActionButton label="Share" value={meta.share}>
          <svg viewBox="0 0 24 24" className="h-6 w-6 fill-white">
            <path d="M3 12l18-9-4 18-5.5-6L3 12zm8.5 3.2L14 18l2.3-10.3L7 12l4.5 3.2z" />
          </svg>
        </ActionButton>
        <ActionButton label="Save" value={meta.save}>
          <svg viewBox="0 0 24 24" className="h-7 w-7 fill-white">
            <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z" />
          </svg>
        </ActionButton>
      </div>

      {/* bottom-left username + caption */}
      <div className="absolute bottom-6 left-4 right-20 text-white">
        <p className="text-base font-bold drop-shadow">@{username}</p>
        <p className="mt-1 text-sm leading-snug drop-shadow">{caption}</p>
      </div>
    </>
  )
}

// Edge-to-edge fullscreen surface: 100dvh so it fills the phone screen
// (accounting for mobile browser chrome), no borders or margins.
function Screen({ children }) {
  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-black">
      {children}
    </div>
  )
}

// Full-cover, non-dismissable break screen with a 3-2-1 countdown.
function BreakOverlay({ seconds }) {
  return (
    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-5 bg-black/70 px-6 text-center backdrop-blur-sm">
      <p className="text-2xl font-semibold text-white">
        Waktunya rehat sejenak 🌿
      </p>
      <p className="text-base text-white/85">
        Sesi akan dialihkan dalam {seconds} detik...
      </p>
      <div className="mt-2 flex h-24 w-24 items-center justify-center rounded-full border-2 border-white/40 text-5xl font-bold text-white">
        {seconds}
      </div>
    </div>
  )
}

export default function Feed() {
  const [videos, setVideos] = useState([])
  const [status, setStatus] = useState('loading') // loading | ready | missing-key | error
  const [message, setMessage] = useState('')

  const navigate = useNavigate()
  const { update } = useSession()

  // --- silent session tracking ---
  const sessionStartRef = useRef(Date.now())
  const seenRef = useRef(new Set([0])) // video 0 is seen on load

  // --- infinite scroll pagination ---
  const idsRef = useRef(new Set()) // dedupe videos across batches
  const pageRef = useRef(1) // next Pexels page to request
  const loadingMoreRef = useRef(false) // guard against overlapping fetches
  const hasMoreRef = useRef(true) // stop when Pexels runs out
  const [activeIndex, setActiveIndex] = useState(0)
  const lastIdxRef = useRef(0) // last committed active index (guards re-renders)

  // --- break flow ---
  const [onBreak, setOnBreak] = useState(false)
  const [countdown, setCountdown] = useState(REDIRECT_COUNTDOWN)
  const redirectedRef = useRef(false) // ensure the /game redirect fires once

  // Record the active index. seenRef is a plain ref (no re-render); activeIndex
  // is state but the scroll handler only calls this when the index changes.
  const markSeen = (index) => {
    seenRef.current.add(index)
    setActiveIndex(index)
  }

  // Append only videos we haven't shown yet, and return how many were new.
  const appendUnique = (list) => {
    const fresh = list.filter((v) => !idsRef.current.has(v.id))
    fresh.forEach((v) => idsRef.current.add(v.id))
    if (fresh.length) setVideos((prev) => [...prev, ...fresh])
    return fresh.length
  }

  // Fetch the next page and append it to the feed.
  const loadMore = useCallback(async () => {
    if (loadingMoreRef.current || !hasMoreRef.current) return
    loadingMoreRef.current = true
    try {
      const list = await fetchPortraitVideos({ page: pageRef.current })
      pageRef.current += 1
      const added = appendUnique(list)
      // Pexels returned nothing new — we've reached the end of the well.
      if (list.length === 0) hasMoreRef.current = false
      // eslint-disable-next-line no-console
      console.debug('[mindfulscroll] loaded batch', {
        page: pageRef.current - 1,
        added,
      })
    } catch (err) {
      console.error('[mindfulscroll] loadMore failed', err)
    } finally {
      loadingMoreRef.current = false
    }
  }, [])

  // When the active video is within 3 of the end, pull the next batch.
  useEffect(() => {
    if (status !== 'ready') return
    if (activeIndex >= videos.length - 3) loadMore()
  }, [activeIndex, videos.length, status, loadMore])

  // Silent timer: after SCROLL_DURATION, trigger the break.
  useEffect(() => {
    if (status !== 'ready') return
    const t = setTimeout(() => setOnBreak(true), SCROLL_DURATION)
    return () => clearTimeout(t)
  }, [status])

  // Countdown once the break starts (this effect only ticks the number down —
  // no navigation here, since that would update the router during render).
  useEffect(() => {
    if (!onBreak) return

    // Snapshot of the just-finished scroll session.
    const summary = {
      startedAt: new Date(sessionStartRef.current).toISOString(),
      durationMs: Date.now() - sessionStartRef.current,
      videosScrolled: seenRef.current.size,
    }
    update({
      durasi_scroll_detik: Math.round(summary.durationMs / 1000),
      jumlah_video_dilewati: summary.videosScrolled,
    })
    console.log('[mindfulscroll] session summary', summary)

    const id = setInterval(() => {
      setCountdown((c) => (c <= 0 ? 0 : c - 1))
    }, 1000)
    return () => clearInterval(id)
  }, [onBreak])

  // Redirect once the countdown reaches 0 — in an effect (after render), and
  // guarded so it fires exactly once.
  useEffect(() => {
    if (onBreak && countdown <= 0 && !redirectedRef.current) {
      redirectedRef.current = true
      navigate('/game')
    }
  }, [onBreak, countdown, navigate])

  useEffect(() => {
    let alive = true
    fetchPortraitVideos({ page: 1 })
      .then((list) => {
        if (!alive) return
        list.forEach((v) => idsRef.current.add(v.id))
        pageRef.current = 2 // next batch starts at page 2
        setVideos(list)
        setStatus('ready')
      })
      .catch((err) => {
        if (!alive) return
        if (err.message === 'MISSING_KEY') {
          setStatus('missing-key')
        } else {
          setStatus('error')
          setMessage(err.message)
        }
      })
    return () => {
      alive = false
    }
  }, [])

  if (status === 'loading') {
    return (
      <Screen>
        <div className="flex h-full items-center justify-center text-white/80">
          Loading feed…
        </div>
      </Screen>
    )
  }

  if (status === 'missing-key') {
    return (
      <Screen>
        <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center text-white/90">
          <p className="text-lg font-semibold">No API key found</p>
          <p className="text-sm text-white/70">
            Add <code className="rounded bg-white/10 px-1">VITE_PEXELS_API_KEY</code>{' '}
            to your <code className="rounded bg-white/10 px-1">.env</code> file,
            then restart <code className="rounded bg-white/10 px-1">npm run dev</code>.
          </p>
        </div>
      </Screen>
    )
  }

  if (status === 'error') {
    return (
      <Screen>
        <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center text-white/90">
          <p className="text-lg font-semibold">Couldn’t load videos</p>
          <p className="text-sm text-white/70">{message}</p>
        </div>
      </Screen>
    )
  }

  // Derive the current card from scrollTop. This runs per scroll event but does
  // O(1) work and only touches React state when the integer index changes — so
  // no re-render happens per pixel, only once per video.
  const handleScroll = (e) => {
    const el = e.currentTarget
    if (!el.clientHeight) return
    const idx = Math.round(el.scrollTop / el.clientHeight)
    if (idx !== lastIdxRef.current) {
      lastIdxRef.current = idx
      markSeen(idx) // drives which video plays + which cards are rendered
    }
    if (idx >= videos.length - 3) loadMore()
  }

  return (
    <Screen>
      <div
        onScroll={handleScroll}
        className="no-scrollbar h-full w-full snap-y snap-mandatory overflow-y-scroll"
      >
        {videos.map((video, i) => (
          // The snap wrapper is always rendered (keeps scroll height + native
          // snap points stable), but the heavy <video> only mounts for the
          // active card and its immediate neighbours — simple virtualization.
          <section
            key={video.id}
            className="relative h-full w-full shrink-0 snap-start snap-always bg-black"
          >
            {Math.abs(i - activeIndex) <= 1 && (
              <VideoCard
                video={video}
                username={USERNAMES[i % USERNAMES.length]}
                caption={CAPTIONS[i % CAPTIONS.length]}
                meta={counts(i + 1)}
                active={i === activeIndex}
              />
            )}
          </section>
        ))}
      </div>
      {onBreak && <BreakOverlay seconds={countdown} />}
    </Screen>
  )
}
