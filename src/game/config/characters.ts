import type { CharacterConfig } from '@/types/game'

export const CHARACTERS: CharacterConfig[] = [
  {
    id: 'knight',
    name: 'Knight',
    playstyle: 'Tanky melee',
    theme: 'Heavy armor, sword/shield',
    color: 0x4a90d9,
    stats: { health: 120, mana: 30, sword: 15, gun: 5, melee: 10 },
  },
  {
    id: 'mage',
    name: 'Mage',
    playstyle: 'Glass cannon',
    theme: 'Robes, staff',
    color: 0x9b59b6,
    stats: { health: 80, mana: 100, sword: 5, gun: 15, melee: 5 },
  },
  {
    id: 'gunslinger',
    name: 'Gunslinger',
    playstyle: 'Ranged DPS',
    theme: 'Cowboy hat, dual pistols',
    color: 0xe67e22,
    stats: { health: 90, mana: 50, sword: 5, gun: 20, melee: 5 },
  },
  {
    id: 'brawler',
    name: 'Brawler',
    playstyle: 'Melee burst',
    theme: 'Bare fists, muscular',
    color: 0xe74c3c,
    stats: { health: 110, mana: 40, sword: 5, gun: 5, melee: 15 },
  },
  {
    id: 'ranger',
    name: 'Ranger',
    playstyle: 'Balanced ranged',
    theme: 'Hood, bow/gun',
    color: 0x27ae60,
    stats: { health: 100, mana: 60, sword: 10, gun: 15, melee: 5 },
  },
  {
    id: 'paladin',
    name: 'Paladin',
    playstyle: 'Tanky hybrid',
    theme: 'Holy armor, hammer',
    color: 0xf1c40f,
    stats: { health: 130, mana: 50, sword: 10, gun: 5, melee: 10 },
  },
]

export function getCharacter(id: string): CharacterConfig {
  return CHARACTERS.find((c) => c.id === id) ?? CHARACTERS[0]
}
