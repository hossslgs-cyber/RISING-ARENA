import { Button } from '@/components/ui/Button'
import { emitAssignStat, emitResumeAfterLevelUp } from '@/components/game/gameEvents'

interface LevelUpModalProps {
  level: number
  statPoints: number
  onClose: () => void
}

const STATS = [
  { key: 'health', label: 'Health' },
  { key: 'mana', label: 'Mana' },
  { key: 'sword', label: 'Sword' },
  { key: 'gun', label: 'Gun' },
  { key: 'melee', label: 'Melee' },
] as const

export function LevelUpModal({ level, statPoints, onClose }: LevelUpModalProps) {
  const handleAssign = (stat: string) => {
    if (statPoints <= 0) return
    emitAssignStat(stat)
  }

  const handleContinue = () => {
    emitResumeAfterLevelUp()
    onClose()
  }

  return (
    <div className="overlay">
      <div className="pixel-panel level-up-modal">
        <h2>Level Up! — Level {level}</h2>
        <p>Assign stat points ({statPoints} remaining)</p>
        <div className="stat-grid">
          {STATS.map(({ key, label }) => (
            <button
              key={key}
              className="pixel-btn pixel-btn--secondary"
              disabled={statPoints <= 0}
              onClick={() => handleAssign(key)}
            >
              +1 {label}
            </button>
          ))}
        </div>
        <Button onClick={handleContinue} disabled={statPoints > 0}>
          {statPoints > 0 ? 'Spend all points to continue' : 'Continue'}
        </Button>
      </div>
    </div>
  )
}
