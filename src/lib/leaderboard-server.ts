import type { LeaderboardEntry, SurvivalRunPayload } from '@/types/api'

const LEADERBOARD_KEY = 'arena-leaderboard-survival'
const ADVENTURE_LEADERBOARD_KEY = 'arena-leaderboard-adventure'
const RUNS_KEY = 'arena-active-runs'
const ADVENTURE_PROGRESS_KEY = 'arena-adventure-progress'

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

export function getLocalAdventureLeaderboard(): LeaderboardEntry[] {
  return readJson<LeaderboardEntry[]>(ADVENTURE_LEADERBOARD_KEY, [])
}

export function upsertLocalAdventureLeaderboard(entry: LeaderboardEntry): LeaderboardEntry[] {
  const list = getLocalAdventureLeaderboard()
  const idx = list.findIndex((item) => item.userId === entry.userId)
  if (idx >= 0) {
    if (entry.score > list[idx].score) list[idx] = entry
  } else {
    list.push(entry)
  }
  list.sort((a, b) => b.score - a.score)
  const top = list.slice(0, 100)
  writeJson(ADVENTURE_LEADERBOARD_KEY, top)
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

export function saveAdventureProgress(progress: {
  userId: string
  stageId: number
  highestStage: number
  coins: number
}): void {
  const existing = readJson<Record<string, { userId: string; stageId: number; highestStage: number; coins: number }>>(
    ADVENTURE_PROGRESS_KEY,
    {},
  )
  existing[progress.userId] = progress
  writeJson(ADVENTURE_PROGRESS_KEY, existing)
}

export function loadAdventureProgress(userId: string): {
  userId: string
  stageId: number
  highestStage: number
  coins: number
} | null {
  const existing = readJson<Record<string, { userId: string; stageId: number; highestStage: number; coins: number }>>(
    ADVENTURE_PROGRESS_KEY,
    {},
  )
  return existing[userId] ?? null
}
