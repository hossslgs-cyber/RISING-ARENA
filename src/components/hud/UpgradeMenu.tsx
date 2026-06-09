import { Button } from '@/components/ui/Button'
import { UPGRADE_DEFS, upgradeCost } from '@/game/config/upgrades'
import { ensureProfile } from '@/lib/profile'
import { purchaseUpgrade } from '@/lib/upgrades'

interface UpgradeMenuProps {
  open: boolean
  onClose: () => void
  onPurchased: () => void
}

export function UpgradeMenu({ open, onClose, onPurchased }: UpgradeMenuProps) {
  if (!open) return null

  const profile = ensureProfile()

  return (
    <div className="overlay" onClick={onClose}>
      <div className="pixel-panel upgrade-menu" onClick={(e) => e.stopPropagation()}>
        <h2>Quick Upgrades (E)</h2>
        <p>Coins: {profile.coins}</p>
        <div className="upgrade-menu__grid">
          {UPGRADE_DEFS.slice(0, 6).map((def) => {
            const level = profile.upgrades[def.id]
            const cost = upgradeCost(def.baseCost, level)
            const maxed = level >= def.maxLevel
            return (
              <button
                key={def.id}
                type="button"
                className="pixel-btn pixel-btn--secondary"
                disabled={maxed || profile.coins < cost}
                onClick={() => {
                  if (purchaseUpgrade(def.id)) onPurchased()
                }}
              >
                {def.name} Lv{level} — {maxed ? 'Max' : `${cost}c`}
              </button>
            )
          })}
        </div>
        <Button onClick={onClose}>Close</Button>
      </div>
    </div>
  )
}
