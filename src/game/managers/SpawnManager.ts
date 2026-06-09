import Phaser from 'phaser'
import { Enemy } from '@/game/entities/Enemy'

export class SpawnManager {
  private scene: Phaser.Scene
  private spawnRate = 2000
  private lastSpawn = 0
  private maxEnemies = 50
  private wave = 1

  constructor(scene: Phaser.Scene) {
    this.scene = scene
  }

  setWave(wave: number) {
    this.wave = wave
    this.maxEnemies = 50 + wave * 5
    this.spawnRate = Math.max(300, 2000 - wave * 50)
  }

  update(time: number, enemyCount: number, playerX: number, playerY: number): Enemy | null {
    if (time - this.lastSpawn <= this.spawnRate || enemyCount >= this.maxEnemies) {
      return null
    }
    this.lastSpawn = time
    const edge = Phaser.Math.Between(0, 3)
    const cam = this.scene.cameras.main
    const margin = 40
    let x = playerX
    let y = playerY

    if (edge === 0) {
      x = Phaser.Math.Between(cam.worldView.x - margin, cam.worldView.right + margin)
      y = cam.worldView.y - margin
    } else if (edge === 1) {
      x = cam.worldView.right + margin
      y = Phaser.Math.Between(cam.worldView.y - margin, cam.worldView.bottom + margin)
    } else if (edge === 2) {
      x = Phaser.Math.Between(cam.worldView.x - margin, cam.worldView.right + margin)
      y = cam.worldView.bottom + margin
    } else {
      x = cam.worldView.x - margin
      y = Phaser.Math.Between(cam.worldView.y - margin, cam.worldView.bottom + margin)
    }

    const scaling = 1 + this.wave * 0.05
    return new Enemy(this.scene, x, y, scaling)
  }
}
