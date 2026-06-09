import Phaser from 'phaser'

export class ParticleEffects {
  private scene: Phaser.Scene

  constructor(scene: Phaser.Scene) {
    this.scene = scene
  }

  hitSparks(x: number, y: number, color = 0xffcc00) {
    for (let i = 0; i < 8; i++) {
      const p = this.scene.add.circle(x, y, 2 + i % 2, color).setDepth(20)
      const angle = Phaser.Math.FloatBetween(0, Math.PI * 2)
      const dist = Phaser.Math.Between(20, 40)
      this.scene.tweens.add({
        targets: p,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist,
        alpha: 0,
        scale: 1.6,
        duration: 320,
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
    for (let i = 0; i < 14; i++) {
      const p = this.scene.add.circle(x, y, Phaser.Math.Between(3, 7), i % 2 ? 0xffcc66 : 0xff4444).setDepth(20)
      const angle = Phaser.Math.FloatBetween(0, Math.PI * 2)
      const dist = Phaser.Math.Between(15, 65)
      this.scene.tweens.add({
        targets: p,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist,
        alpha: 0,
        duration: 550,
        onComplete: () => p.destroy(),
      })
    }
  }

  bossEntrance(x: number, y: number, color = 0xaa00ff) {
    const pulse = this.scene.add.circle(x, y, 4, color, 0.35).setDepth(18)
    this.scene.tweens.add({
      targets: pulse,
      radius: 40,
      alpha: 0,
      duration: 700,
      onComplete: () => pulse.destroy(),
    })
  }

  screenShake(intensity = 0.005) {
    this.scene.cameras.main.shake(120, intensity)
  }

  slashTrail(x: number, y: number, angle: number, color = 0x8b5cf6) {
    const trail = this.scene.add.graphics().setDepth(7)
    trail.lineStyle(3, color, 0.8)
    trail.beginPath()
    trail.moveTo(x, y)
    trail.lineTo(x + Math.cos(angle) * 45, y + Math.sin(angle) * 45)
    trail.strokePath()
    this.scene.tweens.add({
      targets: trail,
      alpha: 0,
      duration: 180,
      onComplete: () => trail.destroy(),
    })
  }

  auraPulse(x: number, y: number, color = 0x38bdf8) {
    const ring = this.scene.add.circle(x, y, 18, color, 0.12).setDepth(9)
    this.scene.tweens.add({
      targets: ring,
      scale: 1.8,
      alpha: 0,
      duration: 500,
      onComplete: () => ring.destroy(),
    })
  }

  energyBurst(x: number, y: number, color = 0x22d3ee) {
    for (let i = 0; i < 10; i++) {
      const p = this.scene.add.circle(x, y, 2, color).setDepth(19)
      const angle = Phaser.Math.FloatBetween(0, Math.PI * 2)
      const dist = Phaser.Math.Between(12, 30)
      this.scene.tweens.add({
        targets: p,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist,
        alpha: 0,
        duration: 450,
        onComplete: () => p.destroy(),
      })
    }
  }
}
