import { store } from '../../lib/data'

export default function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' })

  const users = Object.entries(store.users || {}).map(([session, u]) => ({
    session,
    best: u.best || 0,
    last: u.history?.[0]?.timestamp || 0
  }))

  // sort by best desc, then by most recent time
  users.sort((a, b) => {
    if (b.best !== a.best) return b.best - a.best
    return b.last - a.last
  })

  // return top 100 to be safe, but frontend uses top 10/3
  res.status(200).json({ leaderboard: users.slice(0, 100) })
}