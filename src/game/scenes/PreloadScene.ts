import Phaser from 'phaser'

export default class PreloadScene extends Phaser.Scene {
  constructor() {
    super({ key: 'PreloadScene' })
  }

  create() {
    const { width, height } = this.scale
    const bar = this.add.rectangle(width / 2, height / 2, 0, 8, 0x00ff88)
    this.tweens.add({
      targets: bar,
      width: 200,
      duration: 400,
      onComplete: () => {
        const mode = this.registry.get('gameMode') as string
        const stageId = this.registry.get('stageId') as number | undefined
        if (mode === 'adventure') {
          this.scene.start('AdventureScene', { stageId })
        } else {
          this.scene.start('SurvivalScene')
        }
      },
    })
  }
}
