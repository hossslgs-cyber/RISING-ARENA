import Head from 'next/head'
import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Panel } from '@/components/ui/Panel'
import { STAGES, missionLabel } from '@/game/config/stages'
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
  const [selectedStageId, setSelectedStageId] = useState(1)

  useEffect(() => {
    const nextProgress = syncAdventureProgress()
    setProgress(nextProgress)
    setSelectedStageId(Math.max(1, Math.min(nextProgress.currentStage, STAGES.length)))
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
  const selectedStage = STAGES.find((stage) => stage.id === selectedStageId) ?? STAGES[0]
  const selectedUnlocked = isStageUnlocked(selectedStage.id)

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
          <section className="adventure-stage-card">
            <div>
              <p className="adventure-stage-card__eyebrow">Mission focus</p>
              <h2>Stage {selectedStage.id}</h2>
              <p>{missionLabel(selectedStage)}</p>
            </div>
            <div className="adventure-stage-card__chips">
              <span>Reward: {selectedStage.rewards.coins} coins</span>
              <span>{selectedUnlocked ? 'Unlocked' : 'Locked until previous stage is cleared'}</span>
              <span>Enemies: {selectedStage.allowedEnemies.join(', ')}</span>
            </div>
          </section>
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
                  onClick={() => {
                    setSelectedStageId(stage.id)
                    if (unlocked && progress.adventureEnergy > 0) {
                      router.push(`/game/adventure?stage=${stage.id}`)
                    }
                  }}
                  title={missionLabel(stage)}
                >
                  <span>{stage.id}</span>
                  <small>{stage.missionType.replace('_', ' ')}</small>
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
