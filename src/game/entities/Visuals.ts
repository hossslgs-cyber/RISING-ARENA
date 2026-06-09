import Phaser from 'phaser'

function drawPlayerArt(graphics: Phaser.GameObjects.Graphics, color: number) {
  graphics.clear()
  graphics.fillStyle(color, 1)
  graphics.fillRoundedRect(-16, -12, 32, 24, 8)
  graphics.fillStyle(0x1f2937, 1)
  graphics.fillRoundedRect(-10, -6, 20, 12, 5)
  graphics.fillStyle(0x111827, 1)
  graphics.fillRoundedRect(-14, -4, 28, 6, 3)
  graphics.fillStyle(0xfff2c7, 1)
  graphics.fillCircle(-5, -2, 2)
  graphics.fillCircle(5, -2, 2)
  graphics.fillStyle(0x111827, 1)
  graphics.fillCircle(-5, -2, 1)
  graphics.fillCircle(5, -2, 1)
  graphics.fillStyle(0x8b5cf6, 0.35)
  graphics.fillRoundedRect(-18, -14, 36, 28, 10)
  graphics.lineStyle(2, 0x111827, 1)
  graphics.strokeRoundedRect(-16, -12, 32, 24, 8)
}

function drawMonsterArt(graphics: Phaser.GameObjects.Graphics, color: number, scale = 1, variant: 'grunt' | 'runner' | 'tank' = 'grunt') {
  const size = 14 * scale
  graphics.clear()
  graphics.fillStyle(color, 1)

  if (variant === 'runner') {
    graphics.fillEllipse(0, 0, size * 1.8, size * 1.2)
    graphics.fillStyle(0x2d1b69, 1)
    graphics.fillTriangle(0, -size * 1.2, -6, -size * 0.1, 6, -size * 0.1)
    graphics.fillStyle(0x111827, 1)
    graphics.fillCircle(-4, -2, 2)
    graphics.fillCircle(4, -2, 2)
    graphics.lineStyle(2, 0x220000, 1)
    graphics.strokeEllipse(0, 0, size * 1.8, size * 1.2)
    return
  }

  if (variant === 'tank') {
    graphics.fillRoundedRect(-size * 1.4, -size * 1.1, size * 2.8, size * 2.2, 10)
    graphics.fillStyle(0x1f2937, 1)
    graphics.fillRoundedRect(-size * 0.8, -size * 0.4, size * 1.6, size * 0.8, 6)
    graphics.fillStyle(0xfff2c7, 1)
    graphics.fillCircle(-4, -2, 2)
    graphics.fillCircle(4, -2, 2)
    graphics.lineStyle(2, 0x220000, 1)
    graphics.strokeRoundedRect(-size * 1.4, -size * 1.1, size * 2.8, size * 2.2, 10)
    return
  }

  graphics.fillEllipse(0, 0, size * 2.1, size * 1.8)
  graphics.fillStyle(0x330000, 1)
  for (let i = 0; i < 5; i += 1) {
    const angle = (i / 5) * Math.PI * 2
    const x = Math.cos(angle) * (size + 3)
    const y = Math.sin(angle) * (size * 0.75)
    graphics.fillTriangle(x, y, x - 3, y + 8, x + 3, y + 8)
  }
  graphics.fillStyle(0xfff2c7, 1)
  graphics.fillCircle(-4, -2, 2)
  graphics.fillCircle(4, -2, 2)
  graphics.fillStyle(0x111827, 1)
  graphics.fillCircle(-4, -2, 1)
  graphics.fillCircle(4, -2, 1)
  graphics.lineStyle(2, 0x220000, 1)
  graphics.strokeEllipse(0, 0, size * 2.1, size * 1.8)
}

export function createPlayerSprite(scene: Phaser.Scene, x: number, y: number, color: number): Phaser.GameObjects.Container {
  const container = scene.add.container(x, y)
  const art = scene.add.graphics()
  drawPlayerArt(art, color)
  container.add(art)
  container.setSize(32, 24)
  return container
}

export function createMonsterSprite(scene: Phaser.Scene, x: number, y: number, color: number, scale = 1, variant: 'grunt' | 'runner' | 'tank' = 'grunt'): Phaser.GameObjects.Container {
  const container = scene.add.container(x, y)
  const art = scene.add.graphics()
  drawMonsterArt(art, color, scale, variant)
  container.add(art)
  container.setSize(30 * scale, 24 * scale)
  return container
}

export function createProjectileSprite(scene: Phaser.Scene, x: number, y: number, color: number): Phaser.GameObjects.Graphics {
  const art = scene.add.graphics()
  art.fillStyle(color, 1)
  art.fillRoundedRect(-5, -3, 10, 6, 3)
  art.fillStyle(0xffffff, 0.9)
  art.fillCircle(2, 0, 1.5)
  return art
}

export function recolorPlayerSprite(container: Phaser.GameObjects.Container, color: number) {
  const art = container.getAt(0) as Phaser.GameObjects.Graphics | undefined
  if (art) drawPlayerArt(art, color)
}

export function recolorMonsterSprite(container: Phaser.GameObjects.Container, color: number, scale = 1, variant: 'grunt' | 'runner' | 'tank' = 'grunt') {
  const art = container.getAt(0) as Phaser.GameObjects.Graphics | undefined
  if (art) drawMonsterArt(art, color, scale, variant)
}
