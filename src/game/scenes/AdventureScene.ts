import Phaser from 'phaser'
import { getCharacter } from '@/game/config/characters'
import { getStage, missionLabel } from '@/game/config/stages'
import { COIN_DROP_VALUE } from '@/game/config/constants'
import { Enemy } from '@/game/entities/Enemy'
import { Player } from '@/game/entities/Player'
import { Projectile } from '@/game/entities/Projectile'
import { ChunkManager } from '@/game/managers/ChunkManager'
import { SpawnManager } from '@/game/managers/SpawnManager'
import { getAudioManager } from '@/game/systems/AudioManager'
import { ParticleEffects } from '@/game/systems/ParticleEffects'
import { InputHandler } from '@/game/systems/InputHandler'
import type { StageConfig } from '@/types/adventure'
import type { SurvivalHudPayload } from '@/types/game'
import type { UpgradeLevels } from '@/types/profile'

interface CoinPickup {
  body: Phaser.GameObjects.Arc
  value: number
}

export default class AdventureScene extends Phaser.Scene {
  private player!: Player
  private inputHandler!: InputHandler
  private spawnManager!: SpawnManager
  private chunkManager!: ChunkManager
  private particles!: ParticleEffects
  private audio = getAudioManager()
  private stage!: StageConfig
  private enemies: Enemy[] = []
  private projectiles: Projectile[] = []
  private coins: CoinPickup[] = []
  private npc: Phaser.GameObjects.Arc | null = null
  private boss: Enemy | null = null
  private kills = 0
  private coinsCollected = 0
  private surviveTimer = 0
  private escortTimer = 0
  private elapsed = 0
  private dead = false
  private pausedForMenu = false
  private missionComplete = false

  constructor() {
    super({ key: 'AdventureScene' })
  }

  init(data: { stageId?: number }) {
    const stageId = data.stageId ?? (this.registry.get('stageId') as number) ?? 1
    this.registry.set('stageId', stageId)
  }

  create() {
    const stageId = this.registry.get('stageId') as number
    this.stage = getStage(stageId)
    this.enemies = []
    this.projectiles = []
    this.coins = []
    this.kills = 0
    this.coinsCollected = 0
    this.surviveTimer = 0
    this.escortTimer = 0
    this.elapsed = 0
    this.dead = false
    this.pausedForMenu = false
    this.missionComplete = false
    this.boss = null
    this.npc = null

    const characterId = this.registry.get('characterId') as string
    const character = getCharacter(characterId)
    const upgrades = this.registry.get('upgrades') as UpgradeLevels | undefined
    const playerColor = (this.registry.get('playerColor') as number | undefined) ?? character.color
    const { width, height } = this.scale

    this.chunkManager = new ChunkManager(this)
    this.particles = new ParticleEffects(this)
    this.inputHandler = new InputHandler(this)
    this.player = new Player(this, width / 2, height / 2, { ...character.stats }, playerColor, this.inputHandler, upgrades)

    this.cameras.main.startFollow(this.player.body, true, 0.1, 0.1)
    this.chunkManager.update(this.player.x, this.player.y)

    this.spawnManager = new SpawnManager(this)
    this.spawnManager.setWave(Math.max(1, Math.floor(this.stage.enemyScaling)))

    if (this.stage.missionType === 'boss') {
      this.boss = new Enemy(this, this.player.x + 200, this.player.y, this.stage.enemyScaling * 3)
      this.boss.makeBoss()
      this.particles.bossEntrance(this.boss.body.x, this.boss.body.y, 0xaa00ff)
      this.boss.maxHealth *= 5
      this.boss.health = this.boss.maxHealth
    }

    if (this.stage.missionType === 'escort') {
      this.npc = this.add.circle(this.player.x - 60, this.player.y, 10, 0x00ccff).setDepth(9)
    }

    this.events.on('player-attack', this.handlePlayerAttack, this)
    this.events.on('toggle-pause', () => this.togglePause())
    this.events.on('resume-game', () => {
      this.pausedForMenu = false
      this.scene.resume()
    })

    this.audio.resume()
    this.emitMission()
    this.emitHud()
  }

  update(time: number, delta: number) {
    if (this.dead || this.pausedForMenu || this.missionComplete) return

    const dt = delta / 1000
    this.elapsed += dt

    if (this.inputHandler.isEscJustDown()) this.togglePause()
    if (this.stage.timeLimit && this.elapsed >= this.stage.timeLimit) {
      this.failStage()
      return
    }

    this.player.update(time, delta)
    this.chunkManager.update(this.player.x, this.player.y)

    if (this.stage.missionType === 'boss' && this.boss) {
      this.boss.update(this.player.x, this.player.y, delta)
      this.checkEnemyTouch(this.boss, time)
    } else if (this.stage.missionType !== 'survive') {
      const newEnemy = this.spawnManager.update(time, this.enemies.length, this.player.x, this.player.y)
      if (newEnemy) this.enemies.push(newEnemy)
      for (const enemy of this.enemies) {
        enemy.update(this.player.x, this.player.y, delta)
        this.checkEnemyTouch(enemy, time)
      }
    }

    if (this.npc) {
      const angle = Phaser.Math.Angle.Between(this.npc.x, this.npc.y, this.player.x, this.player.y)
      this.npc.x += Math.cos(angle) * 60 * dt
      this.npc.y += Math.sin(angle) * 60 * dt
    }

    this.updateProjectiles(delta)

    for (const coin of this.coins) {
      const dist = Phaser.Math.Distance.Between(coin.body.x, coin.body.y, this.player.x, this.player.y)
      if (dist < 20) {
        this.coinsCollected += coin.value
        this.particles.coinSparkle(coin.body.x, coin.body.y)
        this.audio.playSfx('coin')
        coin.body.destroy()
        this.checkMissionProgress()
      }
    }
    this.coins = this.coins.filter((c) => c.body.active)

    if (this.stage.missionType === 'survive') {
      this.surviveTimer += dt
      this.checkMissionProgress()
    }

    if (this.stage.missionType === 'escort' && this.npc) {
      this.escortTimer += dt
      const npcDist = Phaser.Math.Distance.Between(this.npc.x, this.npc.y, this.player.x, this.player.y)
      if (npcDist > 200) this.failStage()
      this.checkMissionProgress()
    }

    this.emitMission()
    this.emitHud()
  }

  private checkEnemyTouch(enemy: Enemy, time: number) {
    const dist = Phaser.Math.Distance.Between(enemy.body.x, enemy.body.y, this.player.x, this.player.y)
    if (dist < 22) {
      this.player.takeDamage(enemy.damage, time)
      if (this.player.health <= 0) this.failStage()
    }
  }

  private updateProjectiles(delta: number) {
    for (const projectile of this.projectiles) {
      projectile.update(delta)
      const targets = this.boss ? [this.boss, ...this.enemies] : this.enemies
      for (const enemy of targets) {
        const dist = Phaser.Math.Distance.Between(projectile.body.x, projectile.body.y, enemy.body.x, enemy.body.y)
        if (dist < 16 && projectile.active) {
          this.particles.hitSparks(enemy.body.x, enemy.body.y)
          if (enemy.takeDamage(projectile.damage)) {
            this.onEnemyKilled(enemy)
          }
          projectile.destroy()
          break
        }
      }
      if (projectile.active && !this.cameras.main.worldView.contains(projectile.body.x, projectile.body.y)) {
        projectile.destroy()
      }
    }
    this.projectiles = this.projectiles.filter((p) => p.active)
  }

  private handlePlayerAttack = (payload: {
    weapon: 'sword' | 'gun' | 'melee'
    x: number
    y: number
    angle: number
    damage: number
  }) => {
    if (payload.weapon === 'gun') {
      this.audio.playSfx('shoot')
      this.particles.auraPulse(payload.x, payload.y, 0x38bdf8)
      this.particles.energyBurst(payload.x, payload.y, 0x22d3ee)
      this.projectiles.push(new Projectile(this, payload.x, payload.y, payload.angle, payload.damage))
      return
    }

    const range = payload.weapon === 'sword' ? 48 : 36
    const arc = payload.weapon === 'sword' ? Math.PI / 2 : Math.PI / 3
    const targets = this.boss ? [this.boss, ...this.enemies] : this.enemies

    for (const enemy of targets) {
      const dist = Phaser.Math.Distance.Between(payload.x, payload.y, enemy.body.x, enemy.body.y)
      if (dist > range) continue
      const angleToEnemy = Phaser.Math.Angle.Between(payload.x, payload.y, enemy.body.x, enemy.body.y)
      const diff = Phaser.Math.Angle.Wrap(angleToEnemy - payload.angle)
      if (Math.abs(diff) <= arc / 2 && enemy.takeDamage(payload.damage)) {
        this.particles.auraPulse(payload.x, payload.y, 0xa78bfa)
        this.particles.slashTrail(payload.x, payload.y, payload.angle, 0xa78bfa)
        this.onEnemyKilled(enemy)
      }
    }
  }

  private onEnemyKilled(enemy: Enemy) {
    this.particles.deathPoof(enemy.body.x, enemy.body.y)
    if (this.boss === enemy) this.boss = null
    this.enemies = this.enemies.filter((e) => e !== enemy)
    this.kills += 1
    this.spawnCoin(enemy.body.x, enemy.body.y)
    this.checkMissionProgress()
  }

  private spawnCoin(x: number, y: number) {
    const body = this.add.circle(x, y, 6, 0xffd700).setDepth(6)
    this.coins.push({ body, value: COIN_DROP_VALUE })
  }

  private checkMissionProgress() {
    let done = false
    switch (this.stage.missionType) {
      case 'kill_all':
        done = this.kills >= this.stage.missionTarget
        break
      case 'survive':
        done = this.surviveTimer >= this.stage.missionTarget
        break
      case 'collect':
        done = this.coinsCollected >= this.stage.missionTarget
        break
      case 'boss':
        done = this.boss === null
        break
      case 'escort':
        done = this.escortTimer >= this.stage.missionTarget
        break
    }
    if (done) this.completeStage()
  }

  private completeStage() {
    this.missionComplete = true
    this.audio.playSfx('levelup')
    this.events.emit('stage-complete', {
      stageId: this.stage.id,
      coins: this.stage.rewards.coins,
    })
  }

  private failStage() {
    this.dead = true
    this.audio.playSfx('death')
    this.events.emit('stage-fail', { stageId: this.stage.id })
  }

  private togglePause() {
    if (this.dead || this.missionComplete) return
    this.pausedForMenu = !this.pausedForMenu
    if (this.pausedForMenu) {
      this.scene.pause()
      this.events.emit('game-paused')
    } else {
      this.scene.resume()
      this.events.emit('game-resumed')
    }
  }

  private emitMission() {
    let progress = 0
    switch (this.stage.missionType) {
      case 'kill_all':
        progress = this.kills
        break
      case 'survive':
        progress = Math.floor(this.surviveTimer)
        break
      case 'collect':
        progress = this.coinsCollected
        break
      case 'boss':
        progress = this.boss ? 0 : 1
        break
      case 'escort':
        progress = Math.floor(this.escortTimer)
        break
    }
    this.events.emit('mission-update', {
      label: missionLabel(this.stage),
      progress,
      target: this.stage.missionTarget,
    })
  }

  private emitHud() {
    const payload: SurvivalHudPayload = {
      health: this.player.health,
      maxHealth: this.player.maxHealth,
      mana: this.player.mana,
      maxMana: this.player.maxMana,
      weapon: this.player.weapon,
      level: this.stage.id,
      kills: this.kills,
      coins: this.coinsCollected,
      statPoints: 0,
      wave: this.stage.id,
    }
    this.events.emit('hud-update', payload)
  }

  shutdown() {
    this.events.off('player-attack', this.handlePlayerAttack, this)
    this.chunkManager?.destroy()
    this.player?.destroy()
    this.enemies.forEach((e) => e.destroy())
    this.boss?.destroy()
    this.npc?.destroy()
    this.projectiles.forEach((p) => p.destroy())
    this.coins.forEach((c) => c.body.destroy())
  }
}
