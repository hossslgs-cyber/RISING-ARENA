import Phaser from 'phaser'
import BootScene from '@/game/scenes/BootScene'
import PreloadScene from '@/game/scenes/PreloadScene'
import SurvivalScene from '@/game/scenes/SurvivalScene'
import AdventureScene from '@/game/scenes/AdventureScene'

import type { UpgradeLevels } from '@/types/profile'

export interface GameOptions {
  characterId: string
  mode?: 'survival' | 'adventure'
  stageId?: number
  upgrades?: UpgradeLevels
  playerColor?: number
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
  game.registry.set('gameMode', options.mode ?? 'survival')
  if (options.stageId != null) game.registry.set('stageId', options.stageId)
  if (options.upgrades) game.registry.set('upgrades', options.upgrades)
  if (options.playerColor != null) game.registry.set('playerColor', options.playerColor)

  game.scene.add('BootScene', BootScene, true)
  game.scene.add('PreloadScene', PreloadScene, false)
  game.scene.add('SurvivalScene', SurvivalScene, false)
  game.scene.add('AdventureScene', AdventureScene, false)
  ;(window as unknown as { __ARENA_GAME?: Phaser.Game }).__ARENA_GAME = game

  return game
}

export default startGame
