import { useEffect, useRef } from 'react'
import { SKINS } from '@/game/config/upgrades'
import { getUpgradeLevels } from '@/lib/upgrades'
import { ensureProfile } from '@/lib/profile'
import type { SurvivalHudPayload } from '@/types/game'

interface GameCanvasProps {
  characterId: string
  mode?: 'survival' | 'adventure'
  stageId?: number
  onHudUpdate?: (payload: SurvivalHudPayload) => void
  onLevelUp?: (data: { level: number; statPoints: number }) => void
  onDeath?: (data: { level: number; kills: number; coins: number }) => void
  onStageComplete?: (data: { stageId: number; coins: number }) => void
  onStageFail?: (data: { stageId: number }) => void
  onPaused?: (paused: boolean) => void
  onRunState?: (data: unknown) => void
  onMissionUpdate?: (data: { label: string; progress: number; target: number }) => void
}

export default function GameCanvas({
  characterId,
  mode = 'survival',
  stageId,
  onHudUpdate,
  onLevelUp,
  onDeath,
  onStageComplete,
  onStageFail,
  onPaused,
  onRunState,
  onMissionUpdate,
}: GameCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const gameRef = useRef<{ destroy: (removeCanvas: boolean) => void } | null>(null)

  useEffect(() => {
    if (!containerRef.current) return

    let destroyed = false

    import('@/game/initPhaser').then(({ startGame }) => {
      if (destroyed || !containerRef.current) return

      const profile = ensureProfile()
      const skin = SKINS.find((s) => s.id === profile.equippedSkin)
      const game = startGame(containerRef.current.id, {
        characterId,
        mode,
        stageId,
        upgrades: getUpgradeLevels(),
        playerColor: skin?.color,
      })
      if (!game) return
      gameRef.current = game

      const sceneKey = mode === 'adventure' ? 'AdventureScene' : 'SurvivalScene'

      const attachListeners = () => {
        const scene = game.scene.getScene(sceneKey)
        if (!scene) {
          requestAnimationFrame(attachListeners)
          return
        }

        scene.events.on('hud-update', (payload: SurvivalHudPayload) => onHudUpdate?.(payload))
        scene.events.on('level-up', (data: { level: number; statPoints: number }) => onLevelUp?.(data))
        scene.events.on('player-death', (data: { level: number; kills: number; coins: number }) =>
          onDeath?.(data),
        )
        scene.events.on('stage-complete', (data: { stageId: number; coins: number }) =>
          onStageComplete?.(data),
        )
        scene.events.on('stage-fail', (data: { stageId: number }) => onStageFail?.(data))
        scene.events.on('game-paused', () => onPaused?.(true))
        scene.events.on('game-resumed', () => onPaused?.(false))
        scene.events.on('run-state', (data: unknown) => onRunState?.(data))
        scene.events.on('mission-update', (data: { label: string; progress: number; target: number }) =>
          onMissionUpdate?.(data),
        )
      }

      attachListeners()
    })

    return () => {
      destroyed = true
      gameRef.current?.destroy(true)
      gameRef.current = null
      ;(window as unknown as { __ARENA_GAME?: unknown }).__ARENA_GAME = undefined
    }
  }, [
    characterId,
    mode,
    stageId,
    onHudUpdate,
    onLevelUp,
    onDeath,
    onStageComplete,
    onStageFail,
    onPaused,
    onRunState,
    onMissionUpdate,
  ])

  return <div id="game-container" ref={containerRef} className="game-canvas" />
}
