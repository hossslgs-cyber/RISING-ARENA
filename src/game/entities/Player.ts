import Phaser from 'phaser'
import type { CharacterStats, WeaponType } from '@/types/game'
import { PLAYER_SPEED, WEAPON_COOLDOWNS } from '@/game/config/constants'
import { getDamageMultiplier, getFireRateMultiplier } from '@/game/config/upgrades'
import { InputHandler } from '@/game/systems/InputHandler'
import { createPlayerSprite, recolorPlayerSprite } from '@/game/entities/Visuals'
import type { UpgradeLevels } from '@/types/profile'

export class Player {
  body: Phaser.GameObjects.Container
  private scene: Phaser.Scene
  private input: InputHandler
  private weaponIndicator: Phaser.GameObjects.Triangle
  private color: number

  health: number
  maxHealth: number
  mana: number
  maxMana: number
  stats: CharacterStats
  weapon: WeaponType = 'sword'
  lastAttack = 0
  invincibleUntil = 0
  private upgrades: UpgradeLevels

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    stats: CharacterStats,
    color: number,
    input: InputHandler,
    upgrades?: UpgradeLevels,
  ) {
    this.scene = scene
    this.input = input
    this.color = color
    this.upgrades = upgrades ?? {
      dash: 0, aoe: 0, heal: 0, shield: 0, berserk: 0,
      fireRate: 0, damage: 0, pierce: 0, critChance: 0, ammoCapacity: 0,
    }
    this.stats = { ...stats }
    this.maxHealth = stats.health
    this.health = stats.health
    this.maxMana = stats.mana
    this.mana = stats.mana

    this.body = createPlayerSprite(scene, x, y, color)
    this.body.setDepth(10)
    scene.tweens.add({
      targets: this.body,
      scaleX: 1.03,
      scaleY: 1.03,
      yoyo: true,
      repeat: -1,
      duration: 500,
    })
    this.weaponIndicator = scene.add.triangle(x + 18, y, 0, 6, 12, 0, 0, -6, 0xffffff)
    this.weaponIndicator.setDepth(11)
  }

  update(time: number, delta: number) {
    const dt = delta / 1000
    const move = this.input.getMovement()
    this.body.x += move.x * PLAYER_SPEED * dt
    this.body.y += move.y * PLAYER_SPEED * dt

    const angle = this.input.getAimAngle(this.scene, this.body.x, this.body.y)
    this.body.setRotation(angle)
    this.weaponIndicator.setPosition(
      this.body.x + Math.cos(angle) * 18,
      this.body.y + Math.sin(angle) * 18,
    )
    this.weaponIndicator.setRotation(angle)

    if (this.input.isWeaponKeyJustDown('sword')) this.weapon = 'sword'
    if (this.input.isWeaponKeyJustDown('gun')) this.weapon = 'gun'
    if (this.input.isWeaponKeyJustDown('melee')) this.weapon = 'melee'

    if (this.scene.input.activePointer.isDown) {
      this.tryAttack(time)
    }
  }

  private tryAttack(time: number) {
    const cooldown = WEAPON_COOLDOWNS[this.weapon] * getFireRateMultiplier(this.upgrades)
    if (time - this.lastAttack < cooldown) return
    this.lastAttack = time
    this.scene.events.emit('player-attack', {
      weapon: this.weapon,
      x: this.body.x,
      y: this.body.y,
      angle: this.body.rotation,
      damage: this.getDamage(),
    })
  }

  getDamage(): number {
    let base = this.stats.sword
    if (this.weapon === 'gun') base = this.stats.gun
    if (this.weapon === 'melee') base = this.stats.melee
    return Math.floor(base * getDamageMultiplier(this.upgrades))
  }

  takeDamage(amount: number, time: number) {
    if (time < this.invincibleUntil) return
    this.health = Math.max(0, this.health - amount)
    this.invincibleUntil = time + 500
    recolorPlayerSprite(this.body, 0xff6666)
    this.scene.time.delayedCall(100, () => {
      if (this.health > 0) recolorPlayerSprite(this.body, this.color)
    })
  }

  get x() {
    return this.body.x
  }

  get y() {
    return this.body.y
  }

  destroy() {
    this.body.destroy()
    this.weaponIndicator.destroy()
  }
}
