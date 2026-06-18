// Mood → Music mapping
// Maps Indonesian/English mood keywords to Spotify search queries and genres

const MOOD_MAP = {
  // Sedih / Sad
  sedih: { query: 'sad melancholy acoustic', genres: ['acoustic', 'sad', 'piano'], energy: 0.3, valence: 0.2 },
  galau: { query: 'heartbreak sad indonesia', genres: ['pop', 'r-n-b', 'sad'], energy: 0.3, valence: 0.25 },
  'patah hati': { query: 'heartbreak ballad', genres: ['pop', 'r-n-b'], energy: 0.25, valence: 0.2 },
  nangis: { query: 'crying sad emotional', genres: ['sad', 'acoustic', 'piano'], energy: 0.2, valence: 0.15 },
  'baper': { query: 'romantic sad feelings', genres: ['pop', 'r-n-b', 'indonesian'], energy: 0.35, valence: 0.3 },

  // Senang / Happy
  senang: { query: 'happy upbeat feel good', genres: ['pop', 'dance', 'happy'], energy: 0.8, valence: 0.9 },
  bahagia: { query: 'happy celebration joy', genres: ['pop', 'dance', 'disco'], energy: 0.85, valence: 0.95 },
  excited: { query: 'excited energetic party', genres: ['edm', 'dance', 'pop'], energy: 0.95, valence: 0.9 },
  semangat: { query: 'motivational energetic pump up', genres: ['rock', 'edm', 'hip-hop'], energy: 0.9, valence: 0.8 },
  'mood bagus': { query: 'good mood upbeat', genres: ['pop', 'indie', 'funk'], energy: 0.75, valence: 0.85 },

  // Santai / Chill
  santai: { query: 'chill relaxing lo-fi', genres: ['chill', 'lo-fi', 'ambient'], energy: 0.35, valence: 0.6 },
  chill: { query: 'chill vibes lo-fi beats', genres: ['chill', 'lo-fi', 'indie'], energy: 0.3, valence: 0.65 },
  rileks: { query: 'relaxing spa ambient', genres: ['ambient', 'new-age', 'piano'], energy: 0.2, valence: 0.6 },
  tidur: { query: 'sleep ambient white noise', genres: ['sleep', 'ambient', 'nature'], energy: 0.1, valence: 0.5 },
  'sore-sore': { query: 'evening chill acoustic', genres: ['acoustic', 'chill', 'indie'], energy: 0.35, valence: 0.6 },

  // Kerja / Work
  kerja: { query: 'focus deep work productivity', genres: ['lo-fi', 'ambient', 'classical'], energy: 0.45, valence: 0.55 },
  fokus: { query: 'focus concentration study', genres: ['classical', 'ambient', 'lo-fi'], energy: 0.4, valence: 0.5 },
  belajar: { query: 'study focus lo-fi beats', genres: ['lo-fi', 'piano', 'ambient'], energy: 0.35, valence: 0.5 },
  'kerja keras': { query: 'hustle grind motivation', genres: ['hip-hop', 'trap', 'edm'], energy: 0.85, valence: 0.7 },

  // Gym / Workout
  gym: { query: 'workout gym motivation hard', genres: ['edm', 'hip-hop', 'rock'], energy: 0.95, valence: 0.7 },
  'workout': { query: 'workout intense training', genres: ['edm', 'trap', 'metal'], energy: 0.95, valence: 0.65 },
  lari: { query: 'running cardio energetic', genres: ['edm', 'pop', 'rock'], energy: 0.9, valence: 0.75 },

  // Cinta / Love
  cinta: { query: 'romantic love songs', genres: ['pop', 'r-n-b', 'romance'], energy: 0.5, valence: 0.7 },
  romantis: { query: 'romantic dinner date night', genres: ['jazz', 'r-n-b', 'soul'], energy: 0.4, valence: 0.75 },
  kangen: { query: 'missing someone longing', genres: ['pop', 'acoustic', 'indie'], energy: 0.35, valence: 0.4 },

  // Marah / Angry
  marah: { query: 'angry aggressive metal', genres: ['metal', 'rock', 'punk'], energy: 0.95, valence: 0.15 },
  kesal: { query: 'frustrated angry rock', genres: ['rock', 'metal', 'grunge'], energy: 0.85, valence: 0.2 },

  // Nostalgia
  nostalgia: { query: 'nostalgia throwback memories', genres: ['pop', 'rock', '80s'], energy: 0.5, valence: 0.55 },
  kangen_lama: { query: 'throwback oldies memories', genres: ['classic-rock', 'soul', 'motown'], energy: 0.5, valence: 0.6 },

  // Malam / Night
  malam: { query: 'late night dark ambient', genres: ['ambient', 'dark', 'electronic'], energy: 0.3, valence: 0.4 },
  begadang: { query: 'late night coding deep', genres: ['electronic', 'ambient', 'techno'], energy: 0.5, valence: 0.5 },

  // Rain / Hujan
  hujan: { query: 'rainy day cozy acoustic', genres: ['acoustic', 'indie', 'piano'], energy: 0.3, valence: 0.55 },

  // Default fallback
  default: { query: 'popular hits trending', genres: ['pop', 'indie', 'hip-hop'], energy: 0.6, valence: 0.6 },
}

/**
 * Analyze mood text and return music parameters
 */
export function analyzeMood(text) {
  const lower = text.toLowerCase().trim()

  // Try exact match first
  if (MOOD_MAP[lower]) {
    return { ...MOOD_MAP[lower], originalMood: lower }
  }

  // Try keyword matching
  for (const [key, value] of Object.entries(MOOD_MAP)) {
    if (key === 'default') continue
    if (lower.includes(key) || key.includes(lower)) {
      return { ...value, originalMood: key }
    }
  }

  // Fuzzy: check if any word matches
  const words = lower.split(/\s+/)
  for (const word of words) {
    for (const [key, value] of Object.entries(MOOD_MAP)) {
      if (key === 'default') continue
      if (word.length >= 3 && (key.includes(word) || word.includes(key))) {
        return { ...value, originalMood: key }
      }
    }
  }

  // Smart fallback: analyze sentiment keywords
  const sadWords = ['sedih', 'galau', 'patah', 'nangis', 'baper', 'sedih', 'melow', 'down', 'sad', 'hurt', 'cry']
  const happyWords = ['senang', 'bahagia', 'excited', 'semangat', 'gembira', 'seru', 'asik', 'happy', 'joy', 'fun']
  const chillWords = ['santai', 'chill', 'rileks', 'tenang', 'damai', 'calm', 'peace', 'relax']
  const energyWords = ['gym', 'workout', 'lari', 'energetic', 'pump', 'hype', 'gas']

  const hasSad = sadWords.some(w => lower.includes(w))
  const hasHappy = happyWords.some(w => lower.includes(w))
  const hasChill = chillWords.some(w => lower.includes(w))
  const hasEnergy = energyWords.some(w => lower.includes(w))

  if (hasSad) return { ...MOOD_MAP.sedih, originalMood: 'sedih' }
  if (hasHappy) return { ...MOOD_MAP.senang, originalMood: 'senang' }
  if (hasChill) return { ...MOOD_MAP.santai, originalMood: 'santai' }
  if (hasEnergy) return { ...MOOD_MAP.gym, originalMood: 'gym' }

  // Final fallback: use the raw text as search query
  return {
    query: lower,
    genres: ['pop', 'indie'],
    energy: 0.5,
    valence: 0.5,
    originalMood: lower,
  }
}
