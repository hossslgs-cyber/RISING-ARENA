import Phaser from 'phaser'
import { Chunk } from '@/game/world/Chunk'

export class ChunkManager {
  private scene: Phaser.Scene
  private chunkSize = 256
  private renderDistance = 2
  private activeChunks = new Map<string, Chunk>()
  private chunkPool: Chunk[] = []

  constructor(scene: Phaser.Scene) {
    this.scene = scene
  }

  update(playerX: number, playerY: number) {
    const pcx = Math.floor(playerX / this.chunkSize)
    const pcy = Math.floor(playerY / this.chunkSize)

    for (let dx = -this.renderDistance; dx <= this.renderDistance; dx++) {
      for (let dy = -this.renderDistance; dy <= this.renderDistance; dy++) {
        const cx = pcx + dx
        const cy = pcy + dy
        const key = `${cx},${cy}`
        if (!this.activeChunks.has(key)) {
          this.loadChunk(cx, cy)
        }
      }
    }

    for (const [key, chunk] of this.activeChunks) {
      const [cx, cy] = key.split(',').map(Number)
      if (
        Math.abs(cx - pcx) > this.renderDistance + 1 ||
        Math.abs(cy - pcy) > this.renderDistance + 1
      ) {
        this.unloadChunk(key, chunk)
      }
    }
  }

  private getChunkSeed(cx: number, cy: number): number {
    return ((cx * 73856093) ^ (cy * 19349663)) >>> 0
  }

  private loadChunk(cx: number, cy: number) {
    const key = `${cx},${cy}`
    const seed = this.getChunkSeed(cx, cy)
    const chunk = new Chunk(this.scene, cx, cy, seed)
    this.activeChunks.set(key, chunk)
  }

  private unloadChunk(key: string, chunk: Chunk) {
    chunk.destroy()
    this.activeChunks.delete(key)
  }

  destroy() {
    for (const chunk of this.activeChunks.values()) {
      chunk.destroy()
    }
    this.activeChunks.clear()
    this.chunkPool = []
  }
}
