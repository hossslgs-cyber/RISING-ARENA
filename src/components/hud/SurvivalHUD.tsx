import type { SurvivalHudPayload } from '@/types/game'

interface SurvivalHUDProps {
  hud: SurvivalHudPayload | null
}

export function SurvivalHUD({ hud }: SurvivalHUDProps) {
  if (!hud) return null

  const healthPct = Math.max(0, (hud.health / hud.maxHealth) * 100)
  const manaPct = Math.max(0, (hud.mana / hud.maxMana) * 100)

  return (
    <div className="survival-hud">
      <div className="survival-hud__top">
        <div className="bar-group">
          <span>HP</span>
          <div className="bar">
            <div className="bar__fill bar__fill--health" style={{ width: `${healthPct}%` }} />
          </div>
          <span>
            {hud.health}/{hud.maxHealth}
          </span>
        </div>
        <div className="bar-group">
          <span>MP</span>
          <div className="bar">
            <div className="bar__fill bar__fill--mana" style={{ width: `${manaPct}%` }} />
          </div>
          <span>
            {hud.mana}/{hud.maxMana}
          </span>
        </div>
      </div>

      <div className="survival-hud__bottom">
        <span className={hud.weapon === 'sword' ? 'active-weapon' : ''}>[1] Sword</span>
        <span className={hud.weapon === 'gun' ? 'active-weapon' : ''}>[2] Gun</span>
        <span className={hud.weapon === 'melee' ? 'active-weapon' : ''}>[3] Melee</span>
        <span>Kills: {hud.kills}</span>
        <span>Level: {hud.level}</span>
        <span>Wave: {hud.wave}</span>
        <span>Coins: {hud.coins}</span>
      </div>
    </div>
  )
}
