import Phaser from 'phaser'
import { PROJECTILE_SPEED } from '@/game/config/constants'

export class Projectile {
  body: Phaser.GameObjects.Arc
  damage: number
  private vx: number
  private vy: number
  private scene: Phaser.Scene
  active = true

  constructor(scene: Phaser.Scene, x: number, y: number, angle: number, damage: number) {
    this.scene = scene
    this.damage = damage
    this.body = scene.add.circle(x, y, 4, 0xffff00)
    this.body.setDepth(8)
    this.vx = Math.cos(angle) * PROJECTILE_SPEED
    this.vy = Math.sin(angle) * PROJECTILE_SPEED
  }

  update(delta: number) {
    const dt = delta / 1000
    this.body.x += this.vx * dt
    this.body.y += this.vy * dt
  }

  destroy() {
    this.active = false
    this.body.destroy()
  }
}
