import Phaser from 'phaser'

const TILE = 32
const CHUNK_TILES = 8

export class Chunk {
  readonly cx: number
  readonly cy: number
  private container: Phaser.GameObjects.Container
  private destroyed = false

  constructor(scene: Phaser.Scene, cx: number, cy: number, seed: number) {
    this.cx = cx
    this.cy = cy
    this.container = scene.add.container(cx * 256, cy * 256)
    this.container.setDepth(0)
    this.generate(scene, seed)
  }

  private generate(scene: Phaser.Scene, seed: number) {
    const rng = new Phaser.Math.RandomDataGenerator([String(seed)])

    for (let ty = 0; ty < CHUNK_TILES; ty++) {
      for (let tx = 0; tx < CHUNK_TILES; tx++) {
        const x = tx * TILE
        const y = ty * TILE
        const variant = rng.integer() % 5
        const base = variant === 0 ? 0x1e2a3a : variant === 1 ? 0x243447 : 0x1a2535
        const tile = scene.add.rectangle(x + TILE / 2, y + TILE / 2, TILE - 1, TILE - 1, base)
        this.container.add(tile)

        if (rng.frac() < 0.08) {
          const decoColor = rng.frac() < 0.5 ? 0x2d4a3e : 0x3a2d4a
          const size = rng.integerInRange(4, 10)
          const deco = scene.add.rectangle(
            x + rng.integerInRange(8, TILE - 8),
            y + rng.integerInRange(8, TILE - 8),
            size,
            size,
            decoColor,
            0.7,
          )
          this.container.add(deco)
        }
      }
    }
  }

  destroy() {
    if (this.destroyed) return
    this.destroyed = true
    this.container.destroy(true)
  }
}
