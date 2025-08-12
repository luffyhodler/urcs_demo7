import { store } from '../../lib/data'

export default function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' })

  const session = req.headers['x-session-id'] || req.cookies?.sessionId || 'anon'
  const user = store.users[session] || { history: [] }
  // return last 50 entries
  res.status(200).json({ history: user.history || [], best: user.best || null, lastAttempt: user.lastAttempt || 0 })
}