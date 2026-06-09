import Phaser from 'phaser'
import { getCharacter } from '@/game/config/characters'
import {
  COIN_DROP_VALUE,
  KILLS_PER_LEVEL,
  STAT_POINTS_PER_LEVEL,
} from '@/game/config/constants'
import { Enemy } from '@/game/entities/Enemy'
import { Player } from '@/game/entities/Player'
import { Projectile } from '@/game/entities/Projectile'
import { ChunkManager } from '@/game/managers/ChunkManager'
import { SpawnManager } from '@/game/managers/SpawnManager'
import { getAudioManager } from '@/game/systems/AudioManager'
import { ParticleEffects } from '@/game/systems/ParticleEffects'
import { InputHandler } from '@/game/systems/InputHandler'
import type { CharacterStats, SurvivalHudPayload } from '@/types/game'
import type { UpgradeLevels } from '@/types/profile'

interface CoinPickup {
  body: Phaser.GameObjects.Arc
  value: number
}

export default class SurvivalScene extends Phaser.Scene {
  private player!: Player
  private inputHandler!: InputHandler
  private spawnManager!: SpawnManager
  private chunkManager!: ChunkManager
  private particles!: ParticleEffects
  private audio = getAudioManager()
  private enemies: Enemy[] = []
  private projectiles: Projectile[] = []
  private coins: CoinPickup[] = []
  private kills = 0
  private level = 1
  private coinsEarned = 0
  private statPoints = 0
  private wave = 1
  private dead = false
  private pausedForLevelUp = false
  private pausedForMenu = false
  private killsAtLastLevel = 0

  constructor() {
    super({ key: 'SurvivalScene' })
  }

  init(data: { characterId?: string }) {
    this.registry.set('characterId', data.characterId ?? 'knight')
  }

  create() {
    this.enemies = []
    this.projectiles = []
    this.coins = []
    this.kills = 0
    this.level = 1
    this.coinsEarned = 0
    this.statPoints = 0
    this.wave = 1
    this.dead = false
    this.pausedForLevelUp = false
    this.pausedForMenu = false
    this.killsAtLastLevel = 0

    const characterId = this.registry.get('characterId') as string
    const character = getCharacter(characterId)
    const upgrades = this.registry.get('upgrades') as UpgradeLevels | undefined
    const playerColor = (this.registry.get('playerColor') as number | undefined) ?? character.color
    const { width, height } = this.scale

    this.chunkManager = new ChunkManager(this)
    this.particles = new ParticleEffects(this)

    this.inputHandler = new InputHandler(this)
    this.player = new Player(
      this,
      width / 2,
      height / 2,
      { ...character.stats },
      playerColor,
      this.inputHandler,
      upgrades,
    )

    this.cameras.main.startFollow(this.player.body, true, 0.1, 0.1)
    this.cameras.main.setZoom(1)
    this.chunkManager.update(this.player.x, this.player.y)

    this.spawnManager = new SpawnManager(this)
    this.spawnManager.setWave(this.wave)

    this.events.on('player-attack', this.handlePlayerAttack, this)
    this.events.on('assign-stat', this.handleAssignStat, this)
    this.events.on('resume-after-levelup', () => {
      this.pausedForLevelUp = false
    })
    this.events.on('toggle-pause', () => this.togglePause())
    this.events.on('resume-game', () => {
      this.pausedForMenu = false
      this.scene.resume()
    })

    this.audio.resume()
    this.audio.startMusic()
    this.emitHud()
  }

  update(time: number, delta: number) {
    if (this.dead || this.pausedForLevelUp || this.pausedForMenu) return

    if (this.inputHandler.isEscJustDown()) this.togglePause()
    if (this.inputHandler.isTabJustDown()) {
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('arena-toggle-leaderboard'))
      }
    }
    if (this.inputHandler.isEJustDown()) {
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('arena-toggle-upgrade-menu'))
      }
    }

    this.player.update(time, delta)
    this.chunkManager.update(this.player.x, this.player.y)

    const newEnemy = this.spawnManager.update(time, this.enemies.length, this.player.x, this.player.y)
    if (newEnemy) this.enemies.push(newEnemy)

    for (const enemy of this.enemies) {
      enemy.update(this.player.x, this.player.y, delta)
      const dist = Phaser.Math.Distance.Between(enemy.body.x, enemy.body.y, this.player.x, this.player.y)
      if (dist < 22) {
        this.player.takeDamage(enemy.damage, time)
        if (this.player.health <= 0) {
          this.handleDeath()
          return
        }
      }
    }

    for (const projectile of this.projectiles) {
      projectile.update(delta)
      for (const enemy of this.enemies) {
        const dist = Phaser.Math.Distance.Between(
          projectile.body.x,
          projectile.body.y,
          enemy.body.x,
          enemy.body.y,
        )
        if (dist < 16 && projectile.active) {
          this.particles.hitSparks(enemy.body.x, enemy.body.y)
          this.audio.playSfx('hit')
          if (enemy.takeDamage(projectile.damage)) {
            this.onEnemyKilled(enemy)
          }
          projectile.destroy()
          break
        }
      }
      if (
        projectile.active &&
        !this.cameras.main.worldView.contains(projectile.body.x, projectile.body.y)
      ) {
        projectile.destroy()
      }
    }
    this.projectiles = this.projectiles.filter((p) => p.active)

    for (const coin of this.coins) {
      const dist = Phaser.Math.Distance.Between(coin.body.x, coin.body.y, this.player.x, this.player.y)
      if (dist < 20) {
        this.coinsEarned += coin.value
        this.particles.coinSparkle(coin.body.x, coin.body.y)
        this.audio.playSfx('coin')
        coin.body.destroy()
      }
    }
    this.coins = this.coins.filter((c) => c.body.active)

    if (this.kills - this.killsAtLastLevel >= KILLS_PER_LEVEL) {
      this.killsAtLastLevel = this.kills
      this.level += 1
      this.statPoints += STAT_POINTS_PER_LEVEL
      this.wave = this.level
      this.spawnManager.setWave(this.wave)
      this.pausedForLevelUp = true
      this.audio.playSfx('levelup')
      this.events.emit('level-up', { level: this.level, statPoints: this.statPoints })
    }

    this.events.emit('run-state', this.getRunState())
    this.emitHud()
  }

  private togglePause() {
    if (this.dead || this.pausedForLevelUp) return
    this.pausedForMenu = !this.pausedForMenu
    if (this.pausedForMenu) {
      this.scene.pause()
      this.events.emit('game-paused')
    } else {
      this.scene.resume()
      this.events.emit('game-resumed')
    }
  }

  private handlePlayerAttack(payload: {
    weapon: 'sword' | 'gun' | 'melee'
    x: number
    y: number
    angle: number
    damage: number
  }) {
    if (payload.weapon === 'gun') {
      this.audio.playSfx('shoot')
      this.particles.auraPulse(payload.x, payload.y, 0x38bdf8)
      this.particles.energyBurst(payload.x, payload.y, 0x22d3ee)
      this.projectiles.push(
        new Projectile(this, payload.x, payload.y, payload.angle, payload.damage),
      )
      return
    }

    const range = payload.weapon === 'sword' ? 48 : 36
    const arc = payload.weapon === 'sword' ? Math.PI / 2 : Math.PI / 3
    let hit = false

    for (const enemy of [...this.enemies]) {
      const dist = Phaser.Math.Distance.Between(payload.x, payload.y, enemy.body.x, enemy.body.y)
      if (dist > range) continue
      const angleToEnemy = Phaser.Math.Angle.Between(payload.x, payload.y, enemy.body.x, enemy.body.y)
      const diff = Phaser.Math.Angle.Wrap(angleToEnemy - payload.angle)
      if (Math.abs(diff) <= arc / 2) {
        hit = true
        this.particles.auraPulse(payload.x, payload.y, 0xa78bfa)
        this.particles.slashTrail(payload.x, payload.y, payload.angle, 0xa78bfa)
        this.particles.hitSparks(enemy.body.x, enemy.body.y)
        this.audio.playSfx('hit')
        if (enemy.takeDamage(payload.damage)) {
          this.onEnemyKilled(enemy)
        }
      }
    }

    if (hit && payload.damage >= 12) {
      this.particles.screenShake()
    }
  }

  private onEnemyKilled(enemy: Enemy) {
    this.particles.deathPoof(enemy.body.x, enemy.body.y)
    this.enemies = this.enemies.filter((e) => e !== enemy)
    this.kills += 1
    this.spawnCoin(enemy.body.x, enemy.body.y)
  }

  private spawnCoin(x: number, y: number) {
    const body = this.add.circle(x, y, 6, 0xffd700).setDepth(6)
    this.coins.push({ body, value: COIN_DROP_VALUE })
  }

  private handleAssignStat(stat: keyof CharacterStats) {
    if (this.statPoints <= 0) return
    this.player.stats[stat] += 1
    if (stat === 'health') {
      this.player.maxHealth += 1
      this.player.health += 1
    }
    if (stat === 'mana') {
      this.player.maxMana += 1
      this.player.mana += 1
    }
    this.statPoints -= 1
    this.emitHud()
  }

  private handleDeath() {
    this.dead = true
    this.audio.playSfx('death')
    this.audio.stopMusic()
    this.events.emit('player-death', {
      level: this.level,
      kills: this.kills,
      coins: this.coinsEarned,
    })
  }

  getRunState() {
    return {
      health: this.player.health,
      mana: this.player.mana,
      level: this.level,
      kills: this.kills,
      coins: this.coinsEarned,
      positionX: this.player.x,
      positionY: this.player.y,
      wave: this.wave,
      stats: { ...this.player.stats },
    }
  }

  private emitHud() {
    const payload: SurvivalHudPayload = {
      health: this.player.health,
      maxHealth: this.player.maxHealth,
      mana: this.player.mana,
      maxMana: this.player.maxMana,
      weapon: this.player.weapon,
      level: this.level,
      kills: this.kills,
      coins: this.coinsEarned,
      statPoints: this.statPoints,
      wave: this.wave,
    }
    this.events.emit('hud-update', payload)
  }

  shutdown() {
    this.audio.stopMusic()
    this.events.off('player-attack', this.handlePlayerAttack, this)
    this.events.off('assign-stat', this.handleAssignStat, this)
    this.chunkManager?.destroy()
    this.player?.destroy()
    this.enemies.forEach((e) => e.destroy())
    this.projectiles.forEach((p) => p.destroy())
    this.coins.forEach((c) => c.body.destroy())
  }
}
