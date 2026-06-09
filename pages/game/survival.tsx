import Head from 'next/head'
import dynamic from 'next/dynamic'
import { useRouter } from 'next/router'
import { useCallback, useEffect, useState } from 'react'
import { DeathScreen } from '@/components/hud/DeathScreen'
import { LevelUpModal } from '@/components/hud/LevelUpModal'
import { SurvivalHUD } from '@/components/hud/SurvivalHUD'
import { ensureProfile, updateProfileAfterRun } from '@/lib/profile'
import type { SurvivalHudPayload } from '@/types/game'

const GameCanvas = dynamic(() => import('@/components/game/GameCanvas'), { ssr: false })

export default function SurvivalGamePage() {
  const router = useRouter()
  const [characterId, setCharacterId] = useState<string | null>(null)
  const [hud, setHud] = useState<SurvivalHudPayload | null>(null)
  const [levelUp, setLevelUp] = useState<{ level: number; statPoints: number } | null>(null)
  const [death, setDeath] = useState<{ level: number; kills: number; coins: number } | null>(null)
  const [retryKey, setRetryKey] = useState(0)

  useEffect(() => {
    const profile = ensureProfile()
    if (!profile.characterId) {
      router.replace('/characters')
      return
    }
    setCharacterId(profile.characterId)
  }, [router])

  const handleHudUpdate = useCallback((payload: SurvivalHudPayload) => {
    setHud(payload)
    if (levelUp && payload.statPoints !== levelUp.statPoints) {
      setLevelUp((prev) => (prev ? { ...prev, statPoints: payload.statPoints } : null))
    }
  }, [levelUp])

  const handleLevelUp = useCallback((data: { level: number; statPoints: number }) => {
    setLevelUp(data)
  }, [])

  const handleDeath = useCallback((data: { level: number; kills: number; coins: number }) => {
    updateProfileAfterRun(data.kills, data.level, data.coins)
    setDeath(data)
  }, [])

  const handleRetry = () => {
    setDeath(null)
    setLevelUp(null)
    setHud(null)
    setRetryKey((k) => k + 1)
  }

  if (!characterId) {
    return (
      <div className="page-center">
        <p>Loading survival mode...</p>
      </div>
    )
  }

  return (
    <>
      <Head>
        <title>Survival — Arena Rising</title>
      </Head>
      <div className="game-page">
        <header className="game-page__header">
          <button type="button" className="pixel-btn pixel-btn--secondary" onClick={() => router.push('/hub')}>
            ← Hub
          </button>
          <span>Survival Mode</span>
        </header>
        <div className="game-page__canvas-wrap">
          <GameCanvas
            key={`${characterId}-${retryKey}`}
            characterId={characterId}
            onHudUpdate={handleHudUpdate}
            onLevelUp={handleLevelUp}
            onDeath={handleDeath}
          />
          <SurvivalHUD hud={hud} />
          {levelUp ? (
            <LevelUpModal
              level={levelUp.level}
              statPoints={hud?.statPoints ?? levelUp.statPoints}
              onClose={() => setLevelUp(null)}
            />
          ) : null}
          {death ? (
            <DeathScreen
              level={death.level}
              kills={death.kills}
              coins={death.coins}
              onHub={() => router.push('/hub')}
              onRetry={handleRetry}
            />
          ) : null}
        </div>
      </div>
    </>
  )
}
