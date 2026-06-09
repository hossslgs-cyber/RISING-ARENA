import Head from 'next/head'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Panel } from '@/components/ui/Panel'
import { fetchSurvivalLeaderboard } from '@/lib/leaderboard'
import type { LeaderboardEntry } from '@/types/api'

export default function LeaderboardPage() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([])

  useEffect(() => {
    void fetchSurvivalLeaderboard().then(setEntries)
  }, [])

  return (
    <>
      <Head>
        <title>Leaderboard — Arena Rising</title>
      </Head>
      <main className="page">
        <Panel title="Global Leaderboard — Survival">
          <table className="leaderboard-table">
            <thead>
              <tr>
                <th>Rank</th>
                <th>Player</th>
                <th>Character</th>
                <th>Score</th>
                <th>Level</th>
                <th>Kills</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry, i) => (
                <tr key={entry.userId}>
                  <td>{i + 1}</td>
                  <td>{entry.username}</td>
                  <td>{entry.characterId}</td>
                  <td>{entry.score}</td>
                  <td>{entry.level}</td>
                  <td>{entry.kills}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Button href="/hub" variant="secondary">
            Back to Hub
          </Button>
        </Panel>
      </main>
    </>
  )
}
