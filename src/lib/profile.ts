import type { PlayerProfile } from '@/types/profile'
import type { CharacterId } from '@/types/game'
import { generateGuestId, generateUsername } from '@/lib/username'

const STORAGE_KEY = 'arena-rising-profile'

export function loadProfile(): PlayerProfile | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw) as PlayerProfile
  } catch {
    return null
  }
}

export function saveProfile(profile: PlayerProfile): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(profile))
}

export function createGuestProfile(): PlayerProfile {
  return {
    id: generateGuestId(),
    username: generateUsername(),
    characterId: null,
    coins: 0,
    totalKills: 0,
    highestSurvivalLevel: 0,
  }
}

export function ensureProfile(): PlayerProfile {
  const existing = loadProfile()
  if (existing) return existing
  const profile = createGuestProfile()
  saveProfile(profile)
  return profile
}

export function setCharacter(characterId: CharacterId): PlayerProfile {
  const profile = ensureProfile()
  const updated = { ...profile, characterId }
  saveProfile(updated)
  return updated
}

export function updateProfileAfterRun(kills: number, level: number, coins: number): PlayerProfile {
  const profile = ensureProfile()
  const updated: PlayerProfile = {
    ...profile,
    coins: profile.coins + coins,
    totalKills: profile.totalKills + kills,
    highestSurvivalLevel: Math.max(profile.highestSurvivalLevel, level),
  }
  saveProfile(updated)
  return updated
}

export function setUsername(username: string): PlayerProfile {
  const profile = ensureProfile()
  const trimmed = username.trim().slice(0, 16)
  const updated = { ...profile, username: trimmed || profile.username }
  saveProfile(updated)
  return updated
}
