import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { exchangeCodeForToken } from '../utils/spotify'

export default function Callback({ setLoggedIn }) {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [error, setError] = useState(null)

  useEffect(() => {
    const code = searchParams.get('code')
    const errorParam = searchParams.get('error')

    if (errorParam) {
      setError('Login dibatalkan atau ditolak.')
      return
    }

    if (!code) {
      setError('No authorization code received.')
      return
    }

    exchangeCodeForToken(code)
      .then(() => {
        setLoggedIn(true)
        // Check if there's a pending mood
        const pendingMood = localStorage.getItem('pending_mood')
        if (pendingMood) {
          localStorage.removeItem('pending_mood')
          navigate(`/playlist?mood=${encodeURIComponent(pendingMood)}`)
        } else {
          navigate('/')
        }
      })
      .catch((err) => {
        console.error('Token exchange error:', err)
        setError('Gagal login. Coba lagi.')
      })
  }, [searchParams, navigate, setLoggedIn])

  if (error) {
    return (
      <main className="hero">
        <div className="loading">
          <div style={{ fontSize: '3rem' }}>❌</div>
          <p>{error}</p>
          <button className="nav-btn" onClick={() => navigate('/')}>
            Kembali
          </button>
        </div>
      </main>
    )
  }

  return (
    <main className="hero">
      <div className="loading">
        <div className="spinner" />
        <p>Connecting ke Spotify...</p>
      </div>
    </main>
  )
}
