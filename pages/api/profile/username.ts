import type { NextApiRequest, NextApiResponse } from 'next'
import { updateStoredUsername } from '@/lib/profile-server'

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'PATCH') return res.status(405).json({ error: 'Method not allowed' })

  const userId = (req.body?.userId as string) || (req.headers['x-user-id'] as string)
  const username = req.body?.username as string | undefined

  if (!userId || !username) {
    return res.status(400).json({ error: 'userId and username are required' })
  }

  const updated = updateStoredUsername(userId, username)
  return updated
    ? res.status(200).json(updated)
    : res.status(404).json({ error: 'Profile not found' })
}
