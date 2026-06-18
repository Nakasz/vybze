import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { loginWithSpotify } from '../utils/spotify'

const QUICK_MOODS = [
  { emoji: '😢', text: 'Galau' },
  { emoji: '🔥', text: 'Semangat' },
  { emoji: '😌', text: 'Santai' },
  { emoji: '💼', text: 'Kerja' },
  { emoji: '💪', text: 'Gym' },
  { emoji: '❤️', text: 'Cinta' },
  { emoji: '🌙', text: 'Malam' },
  { emoji: '🌧️', text: 'Hujan' },
  { emoji: '🎉', text: 'Party' },
  { emoji: '📚', text: 'Belajar' },
]

export default function Landing({ loggedIn, setLoggedIn }) {
  const [mood, setMood] = useState('')
  const navigate = useNavigate()

  const handleGenerate = (e) => {
    e.preventDefault()
    if (!mood.trim()) return

    if (!loggedIn) {
      // Save mood to generate after login
      localStorage.setItem('pending_mood', mood.trim())
      loginWithSpotify()
      return
    }

    // Navigate to playlist page with mood
    navigate(`/playlist?mood=${encodeURIComponent(mood.trim())}`)
  }

  const handleChipClick = (text) => {
    setMood(text)
  }

  return (
    <main className="hero">
      <h1 className="fade-in">
        Soundtrack untuk<br />
        <span className="gradient-text">setiap mood kamu</span>
      </h1>
      <p className="fade-in fade-in-delay-1">
        Ceritakan suasana hati kamu, dan AI akan membuat playlist Spotify yang sempurna.
        Galau? Semangat? Santai? Vybze punya lagunya.
      </p>

      <form onSubmit={handleGenerate} className="mood-input-wrapper fade-in fade-in-delay-2">
        <input
          type="text"
          className="mood-input"
          placeholder="Lagi apa nih? (contoh: galau, semangat kerja, santai sore...)"
          value={mood}
          onChange={(e) => setMood(e.target.value)}
          autoFocus
        />
        <button type="submit" className="generate-btn" disabled={!mood.trim()}>
          {loggedIn ? 'Generate ✨' : 'Connect & Generate ✨'}
        </button>
      </form>

      <div className="mood-chips fade-in fade-in-delay-3">
        {QUICK_MOODS.map((m) => (
          <span
            key={m.text}
            className="mood-chip"
            onClick={() => handleChipClick(m.text)}
          >
            {m.emoji} {m.text}
          </span>
        ))}
      </div>
    </main>
  )
}
