import Head from 'next/head'
import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Panel } from '@/components/ui/Panel'
import { STAGES } from '@/game/config/stages'
import {
  getEnergyTimeToNext,
  isStageUnlocked,
  syncAdventureProgress,
} from '@/lib/adventure'
import type { AdventureProgress } from '@/types/adventure'

function formatMs(ms: number) {
  const m = Math.floor(ms / 60000)
  const s = Math.floor((ms % 60000) / 1000)
  return `${m}:${s.toString().padStart(2, '0')}`
}

export default function AdventureMapPage() {
  const router = useRouter()
  const [progress, setProgress] = useState<AdventureProgress | null>(null)

  useEffect(() => {
    setProgress(syncAdventureProgress())
    const t = setInterval(() => setProgress(syncAdventureProgress()), 10000)
    return () => clearInterval(t)
  }, [])

  if (!progress) {
    return (
      <div className="page-center">
        <p>Loading adventure map...</p>
      </div>
    )
  }

  const nextRefill = getEnergyTimeToNext()

  return (
    <>
      <Head>
        <title>Adventure Map — Arena Rising</title>
      </Head>
      <main className="page adventure-page">
        <Panel title="Adventure Campaign">
          <div className="adventure-meta">
            <span>Energy: {'⚡'.repeat(progress.adventureEnergy)}{'○'.repeat(6 - progress.adventureEnergy)}</span>
            <span>Highest Stage: {progress.highestStage}</span>
            {nextRefill > 0 ? <span>Next energy in {formatMs(nextRefill)}</span> : null}
          </div>
          <div className="stage-grid">
            {STAGES.map((stage) => {
              const unlocked = isStageUnlocked(stage.id)
              const completed = progress.stagesCompleted.includes(stage.id)
              return (
                <button
                  key={stage.id}
                  type="button"
                  className={`stage-cell ${completed ? 'stage-cell--done' : ''} ${unlocked ? '' : 'stage-cell--locked'}`}
                  disabled={!unlocked || progress.adventureEnergy <= 0}
                  onClick={() => router.push(`/game/adventure?stage=${stage.id}`)}
                  title={stage.missionType}
                >
                  {stage.id}
                </button>
              )
            })}
          </div>
          <Button href="/hub" variant="secondary">
            Back to Hub
          </Button>
        </Panel>
      </main>
    </>
  )
}
