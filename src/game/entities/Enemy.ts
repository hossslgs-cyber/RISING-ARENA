import Phaser from 'phaser'
import { GRUNT_BASE_DAMAGE, GRUNT_BASE_HEALTH, ENEMY_BASE_SPEED } from '@/game/config/constants'

export class Enemy {
  body: Phaser.GameObjects.Arc
  health: number
  maxHealth: number
  damage: number
  speed: number
  private scene: Phaser.Scene

  constructor(scene: Phaser.Scene, x: number, y: number, scaling = 1) {
    this.scene = scene
    this.maxHealth = Math.floor(GRUNT_BASE_HEALTH * scaling)
    this.health = this.maxHealth
    this.damage = Math.floor(GRUNT_BASE_DAMAGE * scaling)
    this.speed = ENEMY_BASE_SPEED * (0.8 + scaling * 0.1)
    this.body = scene.add.circle(x, y, 10, 0xff4444)
    this.body.setDepth(5)
  }

  update(playerX: number, playerY: number, delta: number) {
    const dt = delta / 1000
    const angle = Phaser.Math.Angle.Between(this.body.x, this.body.y, playerX, playerY)
    this.body.x += Math.cos(angle) * this.speed * dt
    this.body.y += Math.sin(angle) * this.speed * dt
  }

  takeDamage(amount: number): boolean {
    this.health -= amount
    this.showDamageNumber(amount)
    if (this.health <= 0) {
      this.destroy()
      return true
    }
    return false
  }

  private showDamageNumber(amount: number) {
    const text = this.scene.add
      .text(this.body.x, this.body.y - 16, `-${amount}`, {
        fontSize: '12px',
        color: '#ffcc00',
      })
      .setOrigin(0.5)
      .setDepth(20)
    this.scene.tweens.add({
      targets: text,
      y: text.y - 24,
      alpha: 0,
      duration: 600,
      onComplete: () => text.destroy(),
    })
  }

  destroy() {
    this.body.destroy()
  }
}
