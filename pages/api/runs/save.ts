import type { NextApiRequest, NextApiResponse } from 'next'
import { saveRun } from '@/lib/leaderboard-server'
import type { SurvivalRunPayload } from '@/types/api'

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const run = req.body as SurvivalRunPayload
  if (!run?.userId) return res.status(400).json({ error: 'Invalid run' })
  saveRun(run)
  return res.status(200).json({ ok: true })
}
