import Phaser from 'phaser'

export class InputHandler {
  private keys: Map<string, Phaser.Input.Keyboard.Key>

  constructor(scene: Phaser.Scene) {
    const kb = scene.input.keyboard!
    this.keys = new Map([
      ['w', kb.addKey('W')],
      ['a', kb.addKey('A')],
      ['s', kb.addKey('S')],
      ['d', kb.addKey('D')],
      ['1', kb.addKey('ONE')],
      ['2', kb.addKey('TWO')],
      ['3', kb.addKey('THREE')],
      ['esc', kb.addKey('ESC')],
      ['e', kb.addKey('E')],
      ['tab', kb.addKey('TAB')],
    ])
  }

  isEscJustDown(): boolean {
    return Phaser.Input.Keyboard.JustDown(this.keys.get('esc')!)
  }

  isEJustDown(): boolean {
    return Phaser.Input.Keyboard.JustDown(this.keys.get('e')!)
  }

  isTabJustDown(): boolean {
    return Phaser.Input.Keyboard.JustDown(this.keys.get('tab')!)
  }

  getMovement(): { x: number; y: number } {
    let x = 0
    let y = 0
    if (this.keys.get('w')!.isDown) y -= 1
    if (this.keys.get('s')!.isDown) y += 1
    if (this.keys.get('a')!.isDown) x -= 1
    if (this.keys.get('d')!.isDown) x += 1
    const len = Math.hypot(x, y)
    if (len > 0) {
      x /= len
      y /= len
    }
    return { x, y }
  }

  getAimAngle(scene: Phaser.Scene, playerX: number, playerY: number): number {
    const pointer = scene.input.activePointer
    const worldPoint = scene.cameras.main.getWorldPoint(pointer.x, pointer.y)
    return Phaser.Math.Angle.Between(playerX, playerY, worldPoint.x, worldPoint.y)
  }

  isWeaponKeyJustDown(weapon: 'sword' | 'gun' | 'melee'): boolean {
    const key = weapon === 'sword' ? '1' : weapon === 'gun' ? '2' : '3'
    return Phaser.Input.Keyboard.JustDown(this.keys.get(key)!)
  }
}
