import type { PlayerProfile } from '@/types/profile'
import { normalizeProfile } from '@/types/profile'

type ArenaStore = { __ARENA_PROFILES__?: Map<string, string> }

const PROFILE_KEY = 'arena-profile-store'

function getStore(): Map<string, string> {
  const g = globalThis as unknown as ArenaStore
  if (!g.__ARENA_PROFILES__) g.__ARENA_PROFILES__ = new Map()
  return g.__ARENA_PROFILES__
}

function readJson<T>(fallback: T): T {
  const raw = getStore().get(PROFILE_KEY)
  if (!raw) return fallback
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function writeJson(value: unknown) {
  getStore().set(PROFILE_KEY, JSON.stringify(value))
}

export function getStoredProfile(userId: string): PlayerProfile | null {
  const profiles = readJson<Record<string, PlayerProfile>>({})
  const profile = profiles[userId]
  return profile ? normalizeProfile(profile) : null
}

export function saveStoredProfile(profile: PlayerProfile): PlayerProfile {
  const profiles = readJson<Record<string, PlayerProfile>>({})
  profiles[profile.id] = normalizeProfile(profile)
  writeJson(profiles)
  return profiles[profile.id]
}

export function updateStoredUsername(userId: string, username: string): PlayerProfile | null {
  const profile = getStoredProfile(userId)
  if (!profile) return null

  const next = normalizeProfile({ ...profile, username: username.trim().slice(0, 16) || profile.username })
  return saveStoredProfile(next)
}
