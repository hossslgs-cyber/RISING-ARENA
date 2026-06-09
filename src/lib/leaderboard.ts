import type { LeaderboardEntry, SurvivalRunPayload } from '@/types/api'

const LEADERBOARD_KEY = 'arena-rising-leaderboard-survival'
const RUN_KEY = 'arena-rising-active-run'

export function getLocalLeaderboard(): LeaderboardEntry[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(LEADERBOARD_KEY)
    return raw ? (JSON.parse(raw) as LeaderboardEntry[]) : []
  } catch {
    return []
  }
}

export function upsertLocalLeaderboard(entry: LeaderboardEntry): LeaderboardEntry[] {
  const list = getLocalLeaderboard()
  const idx = list.findIndex((e) => e.userId === entry.userId)
  if (idx >= 0) {
    if (entry.score > list[idx].score) list[idx] = entry
  } else {
    list.push(entry)
  }
  list.sort((a, b) => b.score - a.score)
  const top = list.slice(0, 100)
  localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(top))
  return top
}

export function saveLocalRun(run: SurvivalRunPayload): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(RUN_KEY, JSON.stringify(run))
}

export function loadLocalRun(userId: string): SurvivalRunPayload | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem(RUN_KEY)
    if (!raw) return null
    const run = JSON.parse(raw) as SurvivalRunPayload
    return run.userId === userId ? run : null
  } catch {
    return null
  }
}

export function clearLocalRun(): void {
  if (typeof window === 'undefined') return
  localStorage.removeItem(RUN_KEY)
}

export function computeSurvivalScore(level: number, kills: number, coins: number): number {
  return level * 1000 + kills * 10 + coins
}

export async function fetchSurvivalLeaderboard(): Promise<LeaderboardEntry[]> {
  try {
    const res = await fetch('/api/leaderboard/survival')
    if (res.ok) return (await res.json()) as LeaderboardEntry[]
  } catch {
    /* fallback below */
  }
  return getLocalLeaderboard()
}

export async function submitSurvivalScore(entry: LeaderboardEntry): Promise<void> {
  upsertLocalLeaderboard(entry)
  try {
    await fetch('/api/leaderboard/survival', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(entry),
    })
  } catch {
    /* local already saved */
  }
}

export async function saveRunState(run: SurvivalRunPayload): Promise<void> {
  saveLocalRun(run)
  try {
    await fetch('/api/runs/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(run),
    })
  } catch {
    /* local already saved */
  }
}
