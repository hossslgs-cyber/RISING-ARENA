import Head from 'next/head'
import dynamic from 'next/dynamic'
import { useRouter } from 'next/router'
import { useCallback, useEffect, useState } from 'react'
import { PauseMenu } from '@/components/hud/PauseMenu'
import { SurvivalHUD } from '@/components/hud/SurvivalHUD'
import { emitResumeGame } from '@/components/game/gameEvents'
import { completeStage, consumeEnergy } from '@/lib/adventure'
import { ensureProfile } from '@/lib/profile'
import type { SurvivalHudPayload } from '@/types/game'

const GameCanvas = dynamic(() => import('@/components/game/GameCanvas'), { ssr: false })

export default function AdventureGamePage() {
  const router = useRouter()
  const stageId = parseInt(String(router.query.stage ?? '1'), 10)
  const [characterId, setCharacterId] = useState<string | null>(null)
  const [hud, setHud] = useState<SurvivalHudPayload | null>(null)
  const [mission, setMission] = useState<{ label: string; progress: number; target: number } | null>(null)
  const [paused, setPaused] = useState(false)
  const [result, setResult] = useState<{ type: 'win' | 'fail'; coins?: number } | null>(null)
  const [started, setStarted] = useState(false)

  useEffect(() => {
    const profile = ensureProfile()
    if (!profile.characterId) {
      router.replace('/characters')
      return
    }
    setCharacterId(profile.characterId)
  }, [router])

  useEffect(() => {
    setStarted(false)
  }, [stageId])

  useEffect(() => {
    if (!router.isReady || started) return
    if (consumeEnergy()) {
      setStarted(true)
    } else {
      router.replace('/adventure')
    }
  }, [router.isReady, stageId, started, router])

  const handleStageComplete = useCallback(
    (data: { stageId: number; coins: number }) => {
      completeStage(data.stageId, data.coins)
      setResult({ type: 'win', coins: data.coins })
    },
    [],
  )

  const handleStageFail = useCallback(() => {
    setResult({ type: 'fail' })
  }, [])

  if (!characterId || !started) {
    return (
      <div className="page-center">
        <p>Loading stage {stageId}...</p>
      </div>
    )
  }

  return (
    <>
      <Head>
        <title>Stage {stageId} — Arena Rising</title>
      </Head>
      <div className="game-page">
        <header className="game-page__header">
          <button type="button" className="pixel-btn pixel-btn--secondary" onClick={() => router.push('/adventure')}>
            ← Map
          </button>
          <span>Stage {stageId}</span>
          {mission ? (
            <span className="mission-tracker">
              {mission.label} ({mission.progress}/{mission.target})
            </span>
          ) : null}
        </header>
        <div className="game-page__canvas-wrap">
          <GameCanvas
            characterId={characterId}
            mode="adventure"
            stageId={stageId}
            onHudUpdate={setHud}
            onMissionUpdate={setMission}
            onStageComplete={handleStageComplete}
            onStageFail={handleStageFail}
            onPaused={setPaused}
          />
          <SurvivalHUD hud={hud} />
          {paused && !result ? (
            <PauseMenu onResume={() => { setPaused(false); emitResumeGame() }} onQuit={() => router.push('/adventure')} />
          ) : null}
          {result ? (
            <div className="overlay">
              <div className="pixel-panel">
                {result.type === 'win' ? (
                  <>
                    <h2>Stage Complete!</h2>
                    <p>Coins earned: {result.coins}</p>
                    <button type="button" className="pixel-btn" onClick={() => router.push('/adventure')}>
                      Back to Map
                    </button>
                  </>
                ) : (
                  <>
                    <h2>Mission Failed</h2>
                    <p>Energy consumed. Try again when ready.</p>
                    <button type="button" className="pixel-btn" onClick={() => router.push('/adventure')}>
                      Back to Map
                    </button>
                  </>
                )}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </>
  )
}
