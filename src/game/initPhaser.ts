import Phaser from 'phaser'
import BootScene from '@/game/scenes/BootScene'
import PreloadScene from '@/game/scenes/PreloadScene'
import SurvivalScene from '@/game/scenes/SurvivalScene'

export interface GameOptions {
  characterId: string
}

export function startGame(containerId: string, options: GameOptions) {
  const container = document.getElementById(containerId)
  if (!container) return null

  const existing = (window as unknown as { __ARENA_GAME?: Phaser.Game }).__ARENA_GAME
  if (existing) {
    existing.destroy(true)
  }

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: containerId,
    width: container.clientWidth || 800,
    height: container.clientHeight || 600,
    backgroundColor: '#1a1a2e',
    scene: [],
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    physics: {
      default: 'arcade',
      arcade: { debug: false },
    },
  }

  const game = new Phaser.Game(config)
  game.registry.set('characterId', options.characterId)
  game.scene.add('BootScene', BootScene, true)
  game.scene.add('PreloadScene', PreloadScene, false)
  game.scene.add('SurvivalScene', SurvivalScene, false)
  ;(window as unknown as { __ARENA_GAME?: Phaser.Game }).__ARENA_GAME = game

  return game
}

export function getSurvivalScene(game: Phaser.Game): SurvivalScene | null {
  const scene = game.scene.getScene('SurvivalScene')
  return scene?.scene.isActive() ? (scene as SurvivalScene) : null
}

export default startGame
