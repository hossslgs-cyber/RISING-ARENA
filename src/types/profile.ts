import type { CharacterId } from './game'

export interface UpgradeLevels {
  dash: number
  aoe: number
  heal: number
  shield: number
  berserk: number
  fireRate: number
  damage: number
  pierce: number
  critChance: number
  ammoCapacity: number
}

export const DEFAULT_UPGRADES: UpgradeLevels = {
  dash: 0,
  aoe: 0,
  heal: 0,
  shield: 0,
  berserk: 0,
  fireRate: 0,
  damage: 0,
  pierce: 0,
  critChance: 0,
  ammoCapacity: 0,
}

export interface PlayerProfile {
  id: string
  username: string
  characterId: CharacterId | null
  coins: number
  totalKills: number
  highestSurvivalLevel: number
  highestAdventureStage: number
  currentStage: number
  stagesCompleted: number[]
  adventureEnergy: number
  energyLastRefill: string
  upgrades: UpgradeLevels
  ownedSkins: string[]
  equippedSkin: string | null
}

export function normalizeProfile(raw: Partial<PlayerProfile> & { id: string; username: string }): PlayerProfile {
  return {
    id: raw.id,
    username: raw.username,
    characterId: raw.characterId ?? null,
    coins: raw.coins ?? 0,
    totalKills: raw.totalKills ?? 0,
    highestSurvivalLevel: raw.highestSurvivalLevel ?? 0,
    highestAdventureStage: raw.highestAdventureStage ?? 0,
    currentStage: raw.currentStage ?? 1,
    stagesCompleted: raw.stagesCompleted ?? [],
    adventureEnergy: raw.adventureEnergy ?? 6,
    energyLastRefill: raw.energyLastRefill ?? new Date().toISOString(),
    upgrades: { ...DEFAULT_UPGRADES, ...raw.upgrades },
    ownedSkins: raw.ownedSkins ?? [],
    equippedSkin: raw.equippedSkin ?? null,
  }
}
