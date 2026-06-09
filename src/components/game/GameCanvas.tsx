import { useEffect, useRef } from 'react'
import type { SurvivalHudPayload } from '@/types/game'

interface GameCanvasProps {
  characterId: string
  onHudUpdate?: (payload: SurvivalHudPayload) => void
  onLevelUp?: (data: { level: number; statPoints: number }) => void
  onDeath?: (data: { level: number; kills: number; coins: number }) => void
}

export default function GameCanvas({
  characterId,
  onHudUpdate,
  onLevelUp,
  onDeath,
}: GameCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const gameRef = useRef<{ destroy: (removeCanvas: boolean) => void } | null>(null)

  useEffect(() => {
    if (!containerRef.current) return

    let destroyed = false

    import('@/game/initPhaser').then(({ startGame }) => {
      if (destroyed || !containerRef.current) return

      const game = startGame(containerRef.current.id, { characterId })
      if (!game) return
      gameRef.current = game

      const attachListeners = () => {
        const scene = game.scene.getScene('SurvivalScene')
        if (!scene) {
          requestAnimationFrame(attachListeners)
          return
        }

        scene.events.on('hud-update', (payload: SurvivalHudPayload) => {
          onHudUpdate?.(payload)
        })
        scene.events.on('level-up', (data: { level: number; statPoints: number }) => {
          onLevelUp?.(data)
        })
        scene.events.on('player-death', (data: { level: number; kills: number; coins: number }) => {
          onDeath?.(data)
        })
      }

      attachListeners()
    })

    return () => {
      destroyed = true
      gameRef.current?.destroy(true)
      gameRef.current = null
      ;(window as unknown as { __ARENA_GAME?: unknown }).__ARENA_GAME = undefined
    }
  }, [characterId, onHudUpdate, onLevelUp, onDeath])

  return <div id="game-container" ref={containerRef} className="game-canvas" />
}
