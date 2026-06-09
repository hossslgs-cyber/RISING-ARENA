import { useEffect, useState } from 'react'
import { fetchSurvivalLeaderboard } from '@/lib/leaderboard'
import type { LeaderboardEntry } from '@/types/api'

interface LeaderboardOverlayProps {
  open: boolean
  onClose: () => void
}

export function LeaderboardOverlay({ open, onClose }: LeaderboardOverlayProps) {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([])

  useEffect(() => {
    if (!open) return
    void fetchSurvivalLeaderboard().then(setEntries)
    const onToggle = () => void fetchSurvivalLeaderboard().then(setEntries)
    window.addEventListener('arena-leaderboard-refresh', onToggle)
    return () => window.removeEventListener('arena-leaderboard-refresh', onToggle)
  }, [open])

  if (!open) return null

  return (
    <div className="overlay leaderboard-overlay" onClick={onClose}>
      <div className="pixel-panel" onClick={(e) => e.stopPropagation()}>
        <h2>Survival Leaderboard</h2>
        <table className="leaderboard-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Player</th>
              <th>Score</th>
              <th>Level</th>
              <th>Kills</th>
            </tr>
          </thead>
          <tbody>
            {entries.length === 0 ? (
              <tr>
                <td colSpan={5}>No scores yet — be the first!</td>
              </tr>
            ) : (
              entries.slice(0, 20).map((entry, i) => (
                <tr key={entry.userId}>
                  <td>{i + 1}</td>
                  <td>{entry.username}</td>
                  <td>{entry.score}</td>
                  <td>{entry.level}</td>
                  <td>{entry.kills}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        <p className="leaderboard-hint">Press Tab to close</p>
      </div>
    </div>
  )
}
