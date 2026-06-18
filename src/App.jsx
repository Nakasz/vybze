import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom'
import Landing from './pages/Landing'
import Callback from './pages/Callback'
import Playlist from './pages/Playlist'
import { isLoggedIn, logout, getUserProfile } from './utils/spotify'

function AppContent() {
  const [loggedIn, setLoggedIn] = useState(isLoggedIn())
  const [user, setUser] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (loggedIn) {
      getUserProfile().then(setUser)
    }
  }, [loggedIn])

  const handleLogout = () => {
    logout()
    setLoggedIn(false)
    setUser(null)
    navigate('/')
  }

  return (
    <div className="app">
      <div className="bg-glow" />
      <nav className="navbar">
        <div className="logo" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
          Vybze
        </div>
        <div>
          {loggedIn ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              {user && (
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                  {user.display_name}
                </span>
              )}
              <button className="nav-btn" onClick={handleLogout}>
                Logout
              </button>
            </div>
          ) : (
            <button className="nav-btn spotify" onClick={() => navigate('/')}>
              Connect Spotify
            </button>
          )}
        </div>
      </nav>

      <Routes>
        <Route path="/" element={<Landing loggedIn={loggedIn} setLoggedIn={setLoggedIn} />} />
        <Route path="/callback" element={<Callback setLoggedIn={setLoggedIn} />} />
        <Route path="/playlist" element={<Playlist loggedIn={loggedIn} />} />
      </Routes>

      <footer className="footer">
        Vybze — AI Mood Playlist &copy; 2026
      </footer>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  )
}

export default App
