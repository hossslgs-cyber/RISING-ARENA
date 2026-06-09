import { UPGRADE_DEFS, upgradeCost } from '@/game/config/upgrades'
import { ensureProfile, saveProfile, spendCoins } from '@/lib/profile'
import type { UpgradeLevels } from '@/types/profile'

export function purchaseUpgrade(upgradeId: keyof UpgradeLevels): boolean {
  const profile = ensureProfile()
  const def = UPGRADE_DEFS.find((u) => u.id === upgradeId)
  if (!def) return false

  const current = profile.upgrades[upgradeId]
  if (current >= def.maxLevel) return false

  const cost = upgradeCost(def.baseCost, current)
  const spent = spendCoins(cost)
  if (!spent) return false

  saveProfile({
    ...spent,
    upgrades: { ...spent.upgrades, [upgradeId]: current + 1 },
  })
  return true
}

export function purchaseSkin(skinId: string, cost: number): boolean {
  const profile = ensureProfile()
  if (profile.ownedSkins.includes(skinId)) return equipSkin(skinId)

  const spent = spendCoins(cost)
  if (!spent) return false

  saveProfile({
    ...spent,
    ownedSkins: [...spent.ownedSkins, skinId],
    equippedSkin: skinId,
  })
  return true
}

export function equipSkin(skinId: string): boolean {
  const profile = ensureProfile()
  if (!profile.ownedSkins.includes(skinId)) return false
  saveProfile({ ...profile, equippedSkin: skinId })
  return true
}

export function getUpgradeLevels(): UpgradeLevels {
  return ensureProfile().upgrades
}
