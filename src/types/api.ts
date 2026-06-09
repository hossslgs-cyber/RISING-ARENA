export interface LeaderboardEntry {
  userId: string
  username: string
  characterId: string
  score: number
  level: number
  kills: number
  updatedAt: string
}

export interface SurvivalRunPayload {
  userId: string
  health: number
  mana: number
  level: number
  kills: number
  coins: number
  positionX: number
  positionY: number
  wave: number
  stats: {
    health: number
    mana: number
    sword: number
    gun: number
    melee: number
  }
}
