import type { NextApiRequest, NextApiResponse } from 'next'
import { loadRun } from '@/lib/leaderboard-server'

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' })
  const userId = req.query.userId as string
  if (!userId) return res.status(400).json({ error: 'userId required' })
  return res.status(200).json(loadRun(userId))
}
