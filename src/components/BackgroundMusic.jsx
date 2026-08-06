import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'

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

// Plays the playlist ONLY while the participant is on the Feed screen (that is
// where the "hyperstimulatory audio" belongs). Every other page — Home,
// Onboarding, Game, Choice, Survey — stays silent. Scoping playback to the
// route makes behaviour identical across Android and iOS instead of depending
// on when the first tap happens.
export default function BackgroundMusic() {
  const audioRef = useRef(null)
  const indexRef = useRef(0)
  const location = useLocation()
  const onFeed = location.pathname === '/feed'

  // Create the audio element + playlist advance once. Never auto-plays here.
  useEffect(() => {
    if (TRACKS.length === 0) return
    const audio = new Audio(TRACKS[0])
    audio.volume = VOLUME
    audio.preload = 'auto'
    audioRef.current = audio

    const handleEnded = () => {
      indexRef.current = (indexRef.current + 1) % TRACKS.length
      audio.src = TRACKS[indexRef.current]
      audio.play().catch(() => {})
    }
    audio.addEventListener('ended', handleEnded)
    return () => {
      audio.pause()
      audio.removeEventListener('ended', handleEnded)
    }
  }, [])

  // Play on the Feed screen; pause everywhere else.
  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    if (!onFeed) {
      audio.pause()
      return
    }

    // On Feed: try to play. Browsers block audio until a user gesture, so if
    // that fails we start on the first tap/scroll/keypress, then stop listening.
    let done = false
    const cleanup = () => {
      if (done) return
      done = true
      window.removeEventListener('pointerdown', onGesture)
      window.removeEventListener('touchstart', onGesture)
      window.removeEventListener('keydown', onGesture)
    }
    const onGesture = () => audio.play().then(cleanup).catch(() => {})

    audio.play().then(cleanup).catch(() => {
      window.addEventListener('pointerdown', onGesture)
      window.addEventListener('touchstart', onGesture)
      window.addEventListener('keydown', onGesture)
    })
    return cleanup
  }, [onFeed])

  return null
}
