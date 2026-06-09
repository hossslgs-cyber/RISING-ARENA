import type { NextApiRequest, NextApiResponse } from 'next'
import { loadAdventureProgress, saveAdventureProgress } from '@/lib/leaderboard-server'

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    const userId = (req.query.userId as string) || (req.headers['x-user-id'] as string)
    if (!userId) return res.status(400).json({ error: 'userId required' })
    return res.status(200).json(loadAdventureProgress(userId))
  }

  if (req.method === 'POST') {
    const payload = req.body as { userId?: string; stageId?: number; highestStage?: number; coins?: number }
    if (!payload?.userId) return res.status(400).json({ error: 'Invalid progress payload' })

    saveAdventureProgress({
      userId: payload.userId,
      stageId: payload.stageId ?? 1,
      highestStage: payload.highestStage ?? 1,
      coins: payload.coins ?? 0,
    })

    return res.status(200).json({ ok: true })
  }

  return res.status(405).json({ error: 'Method not allowed' })
}
