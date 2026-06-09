import { Button } from '@/components/ui/Button'

interface DeathScreenProps {
  level: number
  kills: number
  coins: number
  onHub: () => void
  onRetry: () => void
}

export function DeathScreen({ level, kills, coins, onHub, onRetry }: DeathScreenProps) {
  return (
    <div className="overlay">
      <div className="pixel-panel death-screen">
        <h2>You Died</h2>
        <p>Level reached: {level}</p>
        <p>Total kills: {kills}</p>
        <p>Coins earned: {coins}</p>
        <div className="death-screen__actions">
          <Button onClick={onRetry}>Retry</Button>
          <Button variant="secondary" onClick={onHub}>
            Return to Hub
          </Button>
        </div>
      </div>
    </div>
  )
}
