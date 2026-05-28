import Phaser from 'phaser'
import GameScene from './GameScene'

export function startGame(containerId: string) {
  const container = document.getElementById(containerId)
  if (!container) return

  // Avoid creating multiple games on HMR
  if ((window as any).__ARENA_GAME) return

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: containerId,
    width: container.clientWidth || 800,
    height: container.clientHeight || 600,
    backgroundColor: '#1a1a1a',
    scene: [GameScene],
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
  }

  ;(window as any).__ARENA_GAME = new Phaser.Game(config)
}

export default startGame
