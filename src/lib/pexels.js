const API_URL = 'https://api.pexels.com/videos/search'

// Mix of themes so the feed isn't all one topic.
export const DEFAULT_QUERIES = [
  'popular',
  'city',
  'nature',
  'sport',
  'food',
  'ocean',
]

// Target a lightweight portrait file (~720px wide, SD/HD) so playback is
// smooth — never the highest-res source, which stutters while buffering.
const TARGET_WIDTH = 720

function pickPortraitFile(video) {
  const mp4s = video.video_files.filter((f) => f.file_type === 'video/mp4')
  const portrait = mp4s.filter((f) => f.height > f.width)
  const pool = portrait.length ? portrait : mp4s
  if (!pool.length) return undefined

  // Prefer files tagged "sd", or otherwise the width closest to ~720px.
  const sorted = [...pool].sort((a, b) => {
    const aSd = a.quality === 'sd' ? 0 : 1
    const bSd = b.quality === 'sd' ? 0 : 1
    if (aSd !== bSd) return aSd - bSd
    return Math.abs((a.width || 0) - TARGET_WIDTH) - Math.abs((b.width || 0) - TARGET_WIDTH)
  })
  return sorted[0]?.link
}

function normalize(video, query) {
  return {
    id: video.id,
    src: pickPortraitFile(video),
    poster: video.image,
    author: video.user?.name ?? 'creator',
    theme: query,
  }
}

// Fisher–Yates shuffle (returns a new array).
function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

async function fetchOne(query, perPage, page, key) {
  const url = `${API_URL}?query=${encodeURIComponent(
    query,
  )}&orientation=portrait&per_page=${perPage}&page=${page}`
  const res = await fetch(url, { headers: { Authorization: key } })
  if (!res.ok) throw new Error(`Pexels request failed (${res.status})`)
  const data = await res.json()
  return (data.videos ?? []).map((v) => normalize(v, query))
}

// Fetch several themes in parallel, dedupe, and shuffle so topics interleave.
// `page` increments across batches to drive infinite scroll.
export async function fetchPortraitVideos({
  queries = DEFAULT_QUERIES,
  perQuery = 6,
  page = 1,
} = {}) {
  const key = import.meta.env.VITE_PEXELS_API_KEY
  if (!key) {
    throw new Error('MISSING_KEY')
  }

  const results = await Promise.allSettled(
    queries.map((q) => fetchOne(q, perQuery, page, key)),
  )

  const fulfilled = results.filter((r) => r.status === 'fulfilled')
  // If every request failed, surface the first error instead of an empty feed.
  if (fulfilled.length === 0) {
    throw results[0].reason ?? new Error('Pexels request failed')
  }

  const seen = new Set()
  const combined = []
  for (const r of fulfilled) {
    for (const v of r.value) {
      if (!v.src || seen.has(v.id)) continue
      seen.add(v.id)
      combined.push(v)
    }
  }

  return shuffle(combined)
}
