import type { CharacterId } from './game'

export interface PlayerProfile {
  id: string
  username: string
  characterId: CharacterId | null
  coins: number
  totalKills: number
  highestSurvivalLevel: number
}
