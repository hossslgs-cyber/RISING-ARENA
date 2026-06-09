import Head from 'next/head'
import dynamic from 'next/dynamic'
import { useRouter } from 'next/router'
import { useCallback, useEffect, useRef, useState } from 'react'
import { DeathScreen } from '@/components/hud/DeathScreen'
import { LevelUpModal } from '@/components/hud/LevelUpModal'
import { PauseMenu } from '@/components/hud/PauseMenu'
import { SurvivalHUD } from '@/components/hud/SurvivalHUD'
import { emitResumeGame } from '@/components/game/gameEvents'
import { LeaderboardOverlay } from '@/components/leaderboard/LeaderboardOverlay'
import { UpgradeMenu } from '@/components/hud/UpgradeMenu'
import { ensureProfile, updateProfileAfterRun } from '@/lib/profile'
import { computeSurvivalScore, submitSurvivalScore } from '@/lib/leaderboard'
import { SaveManager } from '@/game/managers/SaveManager'
import type { SurvivalHudPayload } from '@/types/game'
import type { SurvivalRunPayload } from '@/types/api'

const GameCanvas = dynamic(() => import('@/components/game/GameCanvas'), { ssr: false })

export default function SurvivalGamePage() {
  const router = useRouter()
  const [characterId, setCharacterId] = useState<string | null>(null)
  const [hud, setHud] = useState<SurvivalHudPayload | null>(null)
  const [levelUp, setLevelUp] = useState<{ level: number; statPoints: number } | null>(null)
  const [death, setDeath] = useState<{ level: number; kills: number; coins: number } | null>(null)
  const [paused, setPaused] = useState(false)
  const [showLeaderboard, setShowLeaderboard] = useState(false)
  const [showUpgradeMenu, setShowUpgradeMenu] = useState(false)
  const [retryKey, setRetryKey] = useState(0)
  const saveManagerRef = useRef<SaveManager | null>(null)

  useEffect(() => {
    const profile = ensureProfile()
    if (!profile.characterId) {
      router.replace('/characters')
      return
    }
    setCharacterId(profile.characterId)
    saveManagerRef.current = new SaveManager(profile.id)
  }, [router])

  useEffect(() => {
    const onToggleLb = () => setShowLeaderboard((v) => !v)
    const onToggleUp = () => setShowUpgradeMenu((v) => !v)
    window.addEventListener('arena-toggle-leaderboard', onToggleLb)
    window.addEventListener('arena-toggle-upgrade-menu', onToggleUp)
    return () => {
      window.removeEventListener('arena-toggle-leaderboard', onToggleLb)
      window.removeEventListener('arena-toggle-upgrade-menu', onToggleUp)
    }
  }, [])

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
    const profile = updateProfileAfterRun(data.kills, data.level, data.coins)
    void submitSurvivalScore({
      userId: profile.id,
      username: profile.username,
      characterId: profile.characterId ?? 'knight',
      score: computeSurvivalScore(data.level, data.kills, data.coins),
      level: data.level,
      kills: data.kills,
      updatedAt: new Date().toISOString(),
    })
    void saveManagerRef.current?.forceSave()
    setDeath(data)
  }, [])

  const handleRunState = useCallback((data: unknown) => {
    const run = data as Omit<SurvivalRunPayload, 'userId'>
    saveManagerRef.current?.update(run)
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
            onPaused={setPaused}
            onRunState={handleRunState}
          />
          <SurvivalHUD hud={hud} />
          <LeaderboardOverlay open={showLeaderboard} onClose={() => setShowLeaderboard(false)} />
          <UpgradeMenu open={showUpgradeMenu} onClose={() => setShowUpgradeMenu(false)} onPurchased={() => {}} />
          {paused && !death && !levelUp ? (
            <PauseMenu onResume={() => { setPaused(false); emitResumeGame() }} onQuit={() => router.push('/hub')} />
          ) : null}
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
