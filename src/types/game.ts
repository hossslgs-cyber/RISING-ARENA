export type WeaponType = 'sword' | 'gun' | 'melee'

export type CharacterId =
  | 'knight'
  | 'mage'
  | 'gunslinger'
  | 'brawler'
  | 'ranger'
  | 'paladin'

export interface CharacterStats {
  health: number
  mana: number
  sword: number
  gun: number
  melee: number
}

export interface CharacterConfig {
  id: CharacterId
  name: string
  playstyle: string
  theme: string
  color: number
  stats: CharacterStats
}

export interface RunStats extends CharacterStats {
  level: number
  kills: number
  coins: number
  statPoints: number
}

export interface SurvivalState {
  health: number
  maxHealth: number
  mana: number
  maxMana: number
  weapon: WeaponType
  level: number
  kills: number
  coins: number
  statPoints: number
  stats: CharacterStats
  wave: number
}

export interface SurvivalHudPayload {
  health: number
  maxHealth: number
  mana: number
  maxMana: number
  weapon: WeaponType
  level: number
  kills: number
  coins: number
  statPoints: number
  wave: number
}
