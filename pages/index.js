import { useEffect, useState, useRef } from 'react'
import html2canvas from 'html2canvas'

// small helper to get/create session id cookie
function getSessionId() {
  if (typeof window === 'undefined') return 'anon'
  const name = 'sessionId='
  const cookies = document.cookie.split('; ').find(c => c.startsWith('sessionId='))
  if (cookies) return cookies.split('=')[1]
  // create one
  const id = 's-' + Math.random().toString(36).slice(2, 10)
  document.cookie = `sessionId=${id}; path=/; max-age=${60*60*24*365}`
  return id
}

export default function Home() {
  const [number, setNumber] = useState(null)
  const [history, setHistory] = useState([])
  const [leaderboard, setLeaderboard] = useState([])
  const [best, setBest] = useState(null)
  const [rank, setRank] = useState(null)
  const [error, setError] = useState(null)
  const [lastAttempt, setLastAttempt] = useState(0)
  const resultRef = useRef(null)
  const sessionId = typeof window !== 'undefined' ? getSessionId() : 'anon'

  const fetchHistory = async () => {
    const res = await fetch('/api/history', { headers: { 'x-session-id': sessionId } })
    const data = await res.json()
    setHistory(data.history || [])
    setBest(data.best || null)
    setLastAttempt(data.lastAttempt || 0)
  }

  const fetchLeaderboard = async () => {
    const res = await fetch('/api/leaderboard')
    const data = await res.json()
    setLeaderboard(data.leaderboard || [])
    if (data.leaderboard) {
      const idx = data.leaderboard.findIndex(u => u.session === sessionId)
      setRank(idx >= 0 ? idx + 1 : null)
    }
  }

  useEffect(() => {
    fetchHistory()
    fetchLeaderboard()
  }, [])

  const canGenerate = () => {
    if (!lastAttempt) return true
    return Date.now() - lastAttempt > 24 * 60 * 60 * 1000
  }

  const handleCheck = async () => {
    setError(null)
    const res = await fetch('/api/generate', { method: 'POST', headers: { 'x-session-id': sessionId } })
    const data = await res.json()
    if (data.error) {
      setError(data.error)
      return
    }
    setNumber(data.number)
    await fetchHistory()
    await fetchLeaderboard()
  }

  const handleShare = async () => {
    if (!resultRef.current) return alert('No result to share')
    try {
      const canvas = await html2canvas(resultRef.current)
      const dataUrl = canvas.toDataURL('image/png')
      const shareText = `${sessionId} 🐓 size is ${number}. What's your 🐓 size today? Check it out: https://warpcast.com/luffyhodler`
      if (navigator.share) {
        const blob = await (await fetch(dataUrl)).blob()
        const file = new File([blob], 'result.png', { type: 'image/png' })
        await navigator.share({ title: '🐓📏 Ur cock size', text: shareText, files: [file] })
      } else {
        // fallback: open new tab with share text prefilled (user can copy)
        alert('Share text:\n' + shareText)
      }
    } catch (err) {
      alert('Share failed: ' + err.message)
    }
  }

  return (
    <main style={{
      padding: '24px',
      fontFamily: 'Tahoma, Geneva, sans-serif',
      backgroundColor: '#c0c0c0',
      minHeight: '100vh',
      color: '#000'
    }}>
      <div style={{ maxWidth: 720, margin: '0 auto' }}>
        <h1 style={{ textAlign: 'center', borderBottom: '2px solid #808080', paddingBottom: 8 }}>🐓📏 Ur cock size</h1>

        <div style={{ textAlign: 'center', marginTop: 16 }}>
          <button
            onClick={handleCheck}
            disabled={!canGenerate()}
            style={{
              padding: '10px 28px',
              fontSize: 16,
              border: '2px inset #fff',
              background: '#e0e0e0',
              cursor: canGenerate() ? 'pointer' : 'not-allowed'
            }}
          >Check</button>
        </div>

        {error && <p style={{ color: 'red', textAlign: 'center' }}>{error}</p>}

        {number !== null && (
          <div ref={resultRef} style={{
            marginTop: 20,
            padding: 12,
            background: '#d4d0c8',
            border: '2px inset #fff',
            textAlign: 'center',
            fontWeight: 'bold'
          }}>
            <div style={{ fontSize: 18 }}>Ur 🐓 size: {number} cm</div>
          </div>
        )}

        {number !== null && (
          <div style={{ textAlign: 'center', marginTop: 10 }}>
            <button onClick={handleShare} style={{ padding: '8px 18px', border: '2px outset #fff', background: '#e0e0e0' }}>Share result</button>
          </div>
        )}

        <section style={{ marginTop: 28, background: '#d4d0c8', padding: 12, border: '2px inset #fff' }}>
          <h3>Leaderboard (Top 10)</h3>
          <ol>
            {leaderboard.slice(0, 10).map((u, idx) => (
              <li key={u.session}>{idx < 3 ? (idx === 0 ? '🥇 ' : idx === 1 ? '🥈 ' : '🥉 ') : ''}{u.session}: {u.best}</li>
            ))}
          </ol>
          <div style={{ marginTop: 8 }}>
            {rank ? <>Your best: {leaderboard[rank-1]?.best} cm — Rank #{rank}</> : <>Your best: N/A</>}
          </div>
        </section>

        <section style={{ marginTop: 20, background: '#d4d0c8', padding: 12, border: '2px inset #fff' }}>
          <h3>Your History</h3>
          <ul>
            {history.length === 0 && <li>No results yet.</li>}
            {history.map((h, i) => <li key={i}>{new Date(h.timestamp).toLocaleString()}: {h.value} cm</li>)}
          </ul>
        </section>

      </div>
    </main>
  )
}