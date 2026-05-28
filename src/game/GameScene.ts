import Phaser from 'phaser'

export default class GameScene extends Phaser.Scene {
  cursors!: Phaser.Types.Input.Keyboard.CursorKeys
  w!: Phaser.Input.Keyboard.Key
  a!: Phaser.Input.Keyboard.Key
  s!: Phaser.Input.Keyboard.Key
  d!: Phaser.Input.Keyboard.Key
  player!: Phaser.GameObjects.Arc

  constructor() {
    super({ key: 'GameScene' })
  }

  preload() {}

  create() {
    const { width, height } = this.scale

    // simple player as a circle
    this.player = this.add.circle(width / 2, height / 2, 12, 0x00ff00) as Phaser.GameObjects.Arc
    this.player.setDepth(1)

    this.cursors = this.input.keyboard.createCursorKeys()
    this.w = this.input.keyboard.addKey('W')
    this.a = this.input.keyboard.addKey('A')
    this.s = this.input.keyboard.addKey('S')
    this.d = this.input.keyboard.addKey('D')

    // pointer aim visual
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      const angle = Phaser.Math.Angle.Between(this.player.x, this.player.y, p.worldX, p.worldY)
      this.player.setRotation(angle)
    })
  }

  update(time: number, delta: number) {
    const speed = 200
    const dt = delta / 1000
    let vx = 0
    let vy = 0
    if (this.w.isDown) vy -= 1
    if (this.s.isDown) vy += 1
    if (this.a.isDown) vx -= 1
    if (this.d.isDown) vx += 1

    const len = Math.hypot(vx, vy)
    if (len > 0) {
      vx /= len
      vy /= len
      this.player.x += vx * speed * dt
      this.player.y += vy * speed * dt
    }
  }
}
