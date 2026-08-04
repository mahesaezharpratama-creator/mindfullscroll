import { Routes, Route, Navigate } from 'react-router-dom'
import Onboarding from './pages/Onboarding.jsx'
import Feed from './pages/Feed.jsx'
import Game from './pages/Game.jsx'
import Choice from './pages/Choice.jsx'
import Survey from './pages/Survey.jsx'
import BackgroundMusic from './components/BackgroundMusic.jsx'

export default function App() {
  // No dev nav bar: participants follow the flow and can't jump between pages.
  // Each page owns its own layout so Feed can go edge-to-edge fullscreen.
  return (
    <div className="min-h-[100dvh] bg-slate-50 text-slate-900">
      {/* continuous background playlist, persists across all pages */}
      <BackgroundMusic />
      <Routes>
        <Route path="/" element={<Navigate to="/onboarding" replace />} />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/feed" element={<Feed />} />
        <Route path="/game" element={<Game />} />
        <Route path="/choice" element={<Choice />} />
        <Route path="/survey" element={<Survey />} />
        <Route path="*" element={<Navigate to="/onboarding" replace />} />
      </Routes>
    </div>
  )
}
