import Phaser from 'phaser'

export default class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' })
  }

  preload() {
    // Placeholder for future asset manifest
  }

  create() {
    this.scene.start('PreloadScene')
  }
}
