import type { LeaderboardEntry, SurvivalRunPayload } from '@/types/api'

const LEADERBOARD_KEY = 'arena-leaderboard-survival'
const RUNS_KEY = 'arena-active-runs'

type ArenaStore = { __ARENA_STORE__: Map<string, string> }

function getStore(): Map<string, string> {
  const g = globalThis as unknown as ArenaStore
  if (!g.__ARENA_STORE__) g.__ARENA_STORE__ = new Map()
  return g.__ARENA_STORE__
}

function readJson<T>(key: string, fallback: T): T {
  const raw = getStore().get(key)
  if (!raw) return fallback
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function writeJson(key: string, value: unknown) {
  getStore().set(key, JSON.stringify(value))
}

export function getLocalLeaderboard(): LeaderboardEntry[] {
  return readJson<LeaderboardEntry[]>(LEADERBOARD_KEY, [])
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
  writeJson(LEADERBOARD_KEY, top)
  return top
}

export function saveRun(run: SurvivalRunPayload): void {
  const runs = readJson<Record<string, SurvivalRunPayload>>(RUNS_KEY, {})
  runs[run.userId] = run
  writeJson(RUNS_KEY, runs)
}

export function loadRun(userId: string): SurvivalRunPayload | null {
  const runs = readJson<Record<string, SurvivalRunPayload>>(RUNS_KEY, {})
  return runs[userId] ?? null
}
