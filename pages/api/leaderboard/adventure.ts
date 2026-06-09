import type { NextApiRequest, NextApiResponse } from 'next'
import { getLocalAdventureLeaderboard, upsertLocalAdventureLeaderboard } from '@/lib/leaderboard-server'
import type { LeaderboardEntry } from '@/types/api'

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    return res.status(200).json(getLocalAdventureLeaderboard())
  }

  if (req.method === 'POST') {
    const entry = req.body as LeaderboardEntry
    if (!entry?.userId || !entry?.username) {
      return res.status(400).json({ error: 'Invalid entry' })
    }

    return res.status(200).json(upsertLocalAdventureLeaderboard(entry))
  }

  return res.status(405).json({ error: 'Method not allowed' })
}
