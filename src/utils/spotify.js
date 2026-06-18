const CLIENT_ID = import.meta.env.VITE_SPOTIFY_CLIENT_ID
const REDIRECT_URI = import.meta.env.VITE_SPOTIFY_REDIRECT_URI
const SCOPES = [
  'playlist-modify-public',
  'playlist-modify-private',
  'user-read-email',
].join(' ')

/**
 * Generate random string for PKCE
 */
function generateRandomString(length) {
  const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  const values = crypto.getRandomValues(new Uint8Array(length))
  return values.reduce((acc, x) => acc + possible[x % possible.length], '')
}

/**
 * SHA256 hash for PKCE
 */
async function sha256(plain) {
  const encoder = new TextEncoder()
  const data = encoder.encode(plain)
  return window.crypto.subtle.digest('SHA-256', data)
}

/**
 * Base64 URL encode
 */
function base64urlencode(a) {
  return btoa(String.fromCharCode.apply(null, new Uint8Array(a)))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

/**
 * Start Spotify OAuth with PKCE (no server needed!)
 */
export async function loginWithSpotify() {
  const codeVerifier = generateRandomString(64)
  const hashed = await sha256(codeVerifier)
  const codeChallenge = base64urlencode(hashed)

  localStorage.setItem('spotify_code_verifier', codeVerifier)

  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    response_type: 'code',
    redirect_uri: REDIRECT_URI,
    scope: SCOPES,
    code_challenge_method: 'S256',
    code_challenge: codeChallenge,
    show_dialog: 'true',
  })

  window.location.href = `https://accounts.spotify.com/authorize?${params.toString()}`
}

/**
 * Exchange code for token (PKCE - no client secret needed!)
 */
export async function exchangeCodeForToken(code) {
  const codeVerifier = localStorage.getItem('spotify_code_verifier')

  const response = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: CLIENT_ID,
      grant_type: 'authorization_code',
      code,
      redirect_uri: REDIRECT_URI,
      code_verifier: codeVerifier,
    }),
  })

  if (!response.ok) {
    throw new Error('Token exchange failed')
  }

  const data = await response.json()
  localStorage.setItem('spotify_access_token', data.access_token)
  localStorage.setItem('spotify_refresh_token', data.refresh_token)
  localStorage.setItem('spotify_token_expires', Date.now() + data.expires_in * 1000)

  // Cleanup
  localStorage.removeItem('spotify_code_verifier')

  return data.access_token
}

/**
 * Get stored access token
 */
export function getAccessToken() {
  const token = localStorage.getItem('spotify_access_token')
  const expires = localStorage.getItem('spotify_token_expires')

  if (!token || !expires) return null
  if (Date.now() > parseInt(expires)) {
    // Token expired, try refresh
    return null
  }

  return token
}

/**
 * Refresh access token
 */
export async function refreshAccessToken() {
  const refreshToken = localStorage.getItem('spotify_refresh_token')
  if (!refreshToken) return null

  const response = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: CLIENT_ID,
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
    }),
  })

  if (!response.ok) {
    logout()
    return null
  }

  const data = await response.json()
  localStorage.setItem('spotify_access_token', data.access_token)
  if (data.refresh_token) {
    localStorage.setItem('spotify_refresh_token', data.refresh_token)
  }
  localStorage.setItem('spotify_token_expires', Date.now() + data.expires_in * 1000)

  return data.access_token
}

/**
 * Get valid token (refresh if needed)
 */
export async function getValidToken() {
  let token = getAccessToken()
  if (!token) {
    token = await refreshAccessToken()
  }
  return token
}

/**
 * Logout
 */
export function logout() {
  localStorage.removeItem('spotify_access_token')
  localStorage.removeItem('spotify_refresh_token')
  localStorage.removeItem('spotify_token_expires')
}

/**
 * Check if user is logged in
 */
export function isLoggedIn() {
  return !!localStorage.getItem('spotify_access_token')
}

/**
 * Get user profile
 */
export async function getUserProfile() {
  const token = await getValidToken()
  if (!token) return null

  const response = await fetch('https://api.spotify.com/v1/me', {
    headers: { Authorization: `Bearer ${token}` },
  })

  if (!response.ok) return null
  return response.json()
}

/**
 * Search tracks on Spotify
 */
export async function searchTracks(query, limit = 15) {
  const token = await getValidToken()
  if (!token) throw new Error('Not authenticated')

  const params = new URLSearchParams({
    q: query,
    type: 'track',
    limit: limit.toString(),
    market: 'ID',
  })

  const response = await fetch(`https://api.spotify.com/v1/search?${params.toString()}`, {
    headers: { Authorization: `Bearer ${token}` },
  })

  if (!response.ok) {
    const errBody = await response.text()
    console.error('Spotify search error:', response.status, errBody)
    throw new Error(`Search failed: ${response.status}`)
  }
  const data = await response.json()
  console.log('Spotify search results:', data.tracks?.items?.length || 0, 'tracks')
  return data.tracks.items
}

/**
 * Get recommendations from Spotify
 */
export async function getRecommendations(seedGenres, targetEnergy, targetValence, limit = 15) {
  const token = await getValidToken()
  if (!token) throw new Error('Not authenticated')

  const params = new URLSearchParams({
    seed_genres: seedGenres.slice(0, 5).join(','),
    target_energy: targetEnergy.toString(),
    target_valence: targetValence.toString(),
    limit: limit.toString(),
    market: 'ID',
  })

  const response = await fetch(`https://api.spotify.com/v1/recommendations?${params.toString()}`, {
    headers: { Authorization: `Bearer ${token}` },
  })

  if (!response.ok) {
    // Fallback to search if recommendations fail
    return null
  }

  const data = await response.json()
  return data.tracks
}

/**
 * Create playlist on Spotify
 */
export async function createPlaylist(name, description, trackUris) {
  const token = await getValidToken()
  if (!token) throw new Error('Not authenticated')

  // Get user ID
  const profile = await getUserProfile()
  if (!profile) throw new Error('Cannot get user profile')

  // Create playlist
  const createResponse = await fetch(`https://api.spotify.com/v1/users/${profile.id}/playlists`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name,
      description,
      public: true,
    }),
  })

  if (!createResponse.ok) throw new Error('Failed to create playlist')
  const playlist = await createResponse.json()

  // Add tracks
  const addResponse = await fetch(`https://api.spotify.com/v1/playlists/${playlist.id}/tracks`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ uris: trackUris }),
  })

  if (!addResponse.ok) throw new Error('Failed to add tracks')

  return playlist
}
