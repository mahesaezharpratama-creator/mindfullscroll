import { useEffect, useRef } from 'react'

// Load every mp3 in the /audio folder at build time, sorted by filename so the
// play order is stable. Drop a new song into /audio and it joins the playlist.
const trackModules = import.meta.glob('../../audio/*.mp3', {
  eager: true,
  query: '?url',
  import: 'default',
})
const TRACKS = Object.keys(trackModules)
  .sort()
  .map((key) => trackModules[key])

const VOLUME = 0.5 // ambient background level — easy to change

// Plays the playlist one track after another; after the last track it loops
// back to the first, forever. Mounted once at the app root so playback is
// continuous across page changes.
export default function BackgroundMusic() {
  const audioRef = useRef(null)
  const indexRef = useRef(0)

  useEffect(() => {
    if (TRACKS.length === 0) return

    const audio = new Audio(TRACKS[0])
    audio.volume = VOLUME
    audio.preload = 'auto'
    audioRef.current = audio

    // When a track ends, advance to the next one (wrapping back to the first).
    const handleEnded = () => {
      indexRef.current = (indexRef.current + 1) % TRACKS.length
      audio.src = TRACKS[indexRef.current]
      audio.play().catch(() => {})
    }
    audio.addEventListener('ended', handleEnded)

    // Browsers block audio until the user interacts. Try immediately; if that
    // is rejected, start on the first tap/keypress, then stop listening.
    const start = () => audio.play()
    const onGesture = () => {
      start()
        .then(removeGestureListeners)
        .catch(() => {})
    }
    const removeGestureListeners = () => {
      window.removeEventListener('pointerdown', onGesture)
      window.removeEventListener('keydown', onGesture)
    }
    start().then(removeGestureListeners).catch(() => {
      window.addEventListener('pointerdown', onGesture)
      window.addEventListener('keydown', onGesture)
    })

    return () => {
      audio.pause()
      audio.removeEventListener('ended', handleEnded)
      removeGestureListeners()
    }
  }, [])

  return null
}
