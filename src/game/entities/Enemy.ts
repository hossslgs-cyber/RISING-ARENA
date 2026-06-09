import Phaser from 'phaser'
import { GRUNT_BASE_DAMAGE, GRUNT_BASE_HEALTH, ENEMY_BASE_SPEED } from '@/game/config/constants'
import { createMonsterSprite, recolorMonsterSprite } from '@/game/entities/Visuals'

export class Enemy {
  body: Phaser.GameObjects.Container
  variant: 'grunt' | 'runner' | 'tank'
  health: number
  maxHealth: number
  damage: number
  speed: number
  private scene: Phaser.Scene

  constructor(scene: Phaser.Scene, x: number, y: number, scaling = 1) {
    this.scene = scene
    this.variant = scaling >= 2.8 ? 'tank' : scaling >= 1.7 ? 'runner' : 'grunt'
    this.maxHealth = Math.floor(GRUNT_BASE_HEALTH * scaling)
    this.health = this.maxHealth
    this.damage = Math.floor(GRUNT_BASE_DAMAGE * scaling)
    this.speed = ENEMY_BASE_SPEED * (0.8 + scaling * 0.1)
    this.body = createMonsterSprite(scene, x, y, 0xff5c5c, 1 + Math.max(0, scaling - 1) * 0.2, this.variant)
    this.body.setDepth(5)
  }

  update(playerX: number, playerY: number, delta: number) {
    const dt = delta / 1000
    const angle = Phaser.Math.Angle.Between(this.body.x, this.body.y, playerX, playerY)
    this.body.x += Math.cos(angle) * this.speed * dt
    this.body.y += Math.sin(angle) * this.speed * dt
    this.body.setRotation(angle + Math.PI / 2)
  }

  takeDamage(amount: number): boolean {
    this.health -= amount
    recolorMonsterSprite(this.body, 0xfff59d, this.body.scaleX, this.variant)
    this.scene.time.delayedCall(120, () => recolorMonsterSprite(this.body, 0xff5c5c, this.body.scaleX, this.variant))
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

  makeBoss() {
    this.body.setScale(1.35)
    this.variant = 'tank'
    recolorMonsterSprite(this.body, 0xaa00ff, 1.35, this.variant)
  }

  destroy() {
    this.body.destroy()
  }
}
