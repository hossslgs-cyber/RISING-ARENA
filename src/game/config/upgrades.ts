import type { UpgradeLevels } from '@/types/profile'

export interface UpgradeDefinition {
  id: keyof UpgradeLevels
  name: string
  description: string
  category: 'ability' | 'weapon'
  baseCost: number
  maxLevel: number
}

export const UPGRADE_DEFS: UpgradeDefinition[] = [
  { id: 'dash', name: 'Dash', description: 'Shorter dash cooldown', category: 'ability', baseCost: 100, maxLevel: 10 },
  { id: 'aoe', name: 'AoE Burst', description: 'Wider attack arc', category: 'ability', baseCost: 150, maxLevel: 10 },
  { id: 'heal', name: 'Heal', description: 'Passive health regen', category: 'ability', baseCost: 200, maxLevel: 10 },
  { id: 'shield', name: 'Shield', description: 'Damage reduction', category: 'ability', baseCost: 250, maxLevel: 10 },
  { id: 'berserk', name: 'Berserk', description: 'Bonus melee damage', category: 'ability', baseCost: 300, maxLevel: 10 },
  { id: 'fireRate', name: 'Fire Rate', description: 'Faster gun shots', category: 'weapon', baseCost: 100, maxLevel: 10 },
  { id: 'damage', name: 'Damage', description: 'All weapon damage up', category: 'weapon', baseCost: 150, maxLevel: 10 },
  { id: 'pierce', name: 'Pierce', description: 'Bullets pierce enemies', category: 'weapon', baseCost: 200, maxLevel: 5 },
  { id: 'critChance', name: 'Crit Chance', description: 'Critical hit chance', category: 'weapon', baseCost: 250, maxLevel: 10 },
  { id: 'ammoCapacity', name: 'Ammo', description: 'More projectiles', category: 'weapon', baseCost: 120, maxLevel: 10 },
]

export const SKINS = [
  { id: 'skin-emerald', name: 'Emerald Knight', cost: 500, color: 0x00ff88 },
  { id: 'skin-crimson', name: 'Crimson Fury', cost: 800, color: 0xff2244 },
  { id: 'skin-gold', name: 'Golden Champion', cost: 1500, color: 0xffd700 },
]

export function upgradeCost(baseCost: number, currentLevel: number): number {
  return Math.floor(baseCost * Math.pow(1.5, currentLevel))
}

export function getDamageMultiplier(upgrades: UpgradeLevels): number {
  return 1 + upgrades.damage * 0.05 + upgrades.berserk * 0.03
}

export function getFireRateMultiplier(upgrades: UpgradeLevels): number {
  return Math.max(0.4, 1 - upgrades.fireRate * 0.06)
}
