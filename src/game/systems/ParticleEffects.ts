import Phaser from 'phaser'

export class ParticleEffects {
  private scene: Phaser.Scene

  constructor(scene: Phaser.Scene) {
    this.scene = scene
  }

  hitSparks(x: number, y: number, color = 0xffcc00) {
    for (let i = 0; i < 6; i++) {
      const p = this.scene.add.circle(x, y, 2, color).setDepth(20)
      const angle = Phaser.Math.FloatBetween(0, Math.PI * 2)
      const dist = Phaser.Math.Between(20, 40)
      this.scene.tweens.add({
        targets: p,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist,
        alpha: 0,
        duration: 300,
        onComplete: () => p.destroy(),
      })
    }
  }

  coinSparkle(x: number, y: number) {
    for (let i = 0; i < 4; i++) {
      const p = this.scene.add.circle(x, y, 3, 0xffd700).setDepth(20)
      this.scene.tweens.add({
        targets: p,
        y: y - 20,
        alpha: 0,
        scale: 1.5,
        duration: 400,
        onComplete: () => p.destroy(),
      })
    }
  }

  deathPoof(x: number, y: number) {
    for (let i = 0; i < 10; i++) {
      const p = this.scene.add.circle(x, y, Phaser.Math.Between(3, 6), 0xff4444).setDepth(20)
      const angle = Phaser.Math.FloatBetween(0, Math.PI * 2)
      const dist = Phaser.Math.Between(10, 50)
      this.scene.tweens.add({
        targets: p,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist,
        alpha: 0,
        duration: 500,
        onComplete: () => p.destroy(),
      })
    }
  }

  screenShake(intensity = 0.005) {
    this.scene.cameras.main.shake(120, intensity)
  }
}
