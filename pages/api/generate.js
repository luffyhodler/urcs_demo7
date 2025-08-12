import { store } from '../../lib/data'

function randomNumber() {
  const roll = Math.random()
  if (roll < 0.9) {
    return Math.floor(Math.random() * 31) // 0-30
  } else {
    return 31 + Math.floor(Math.random() * 69) // 31-99 (inclusive-ish)
  }
}

export default function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const session = req.headers['x-session-id'] || req.cookies?.sessionId || 'anon'

  // ensure user exists
  if (!store.users[session]) {
    store.users[session] = { history: [], best: null, lastAttempt: 0 }
  }
  const user = store.users[session]
  const now = Date.now()

  // rate limit: once per 24 hours
  if (user.lastAttempt && now - user.lastAttempt < 24 * 60 * 60 * 1000) {
    const waitMs = 24 * 60 * 60 * 1000 - (now - user.lastAttempt)
    const hours = Math.ceil(waitMs / (60 * 60 * 1000))
    return res.status(429).json({ error: `You can check again in ${hours} hour(s)` })
  }

  const number = randomNumber()

  // record
  user.history.unshift({ value: number, timestamp: now })
  if (user.history.length > 100) user.history.pop()
  if (user.best === null || number > user.best) user.best = number
  user.lastAttempt = now

  // also keep a global list for leaderboard convenience
  // we'll recompute leaderboard on request from all store.users

  return res.status(200).json({ number, timestamp: now })
}