import { loadSettings } from '@/lib/settings'

type SfxType = 'hit' | 'coin' | 'levelup' | 'death' | 'shoot'

export class AudioManager {
  private ctx: AudioContext | null = null
  private musicGain: GainNode | null = null
  private sfxGain: GainNode | null = null
  private musicOsc: OscillatorNode | null = null
  private musicStarted = false

  private ensureContext() {
    if (typeof window === 'undefined') return null
    if (!this.ctx) {
      this.ctx = new AudioContext()
      this.musicGain = this.ctx.createGain()
      this.sfxGain = this.ctx.createGain()
      this.musicGain.connect(this.ctx.destination)
      this.sfxGain.connect(this.ctx.destination)
      this.applySettings()
    }
    return this.ctx
  }

  applySettings() {
    const settings = loadSettings()
    if (this.musicGain) this.musicGain.gain.value = settings.musicVolume
    if (this.sfxGain) this.sfxGain.gain.value = settings.sfxVolume
  }

  resume() {
    this.ensureContext()?.resume()
  }

  startMusic() {
    const ctx = this.ensureContext()
    if (!ctx || this.musicStarted || !this.musicGain) return
    this.musicStarted = true

    const osc = ctx.createOscillator()
    osc.type = 'sine'
    osc.frequency.value = 55
    const lfo = ctx.createOscillator()
    lfo.frequency.value = 0.2
    const lfoGain = ctx.createGain()
    lfoGain.gain.value = 8
    lfo.connect(lfoGain)
    lfoGain.connect(osc.frequency)
    osc.connect(this.musicGain)
    osc.start()
    lfo.start()
    this.musicOsc = osc
  }

  stopMusic() {
    this.musicOsc?.stop()
    this.musicOsc = null
    this.musicStarted = false
  }

  playSfx(type: SfxType) {
    const ctx = this.ensureContext()
    if (!ctx || !this.sfxGain) return

    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(this.sfxGain)

    const now = ctx.currentTime
    if (type === 'hit') {
      osc.type = 'square'
      osc.frequency.setValueAtTime(220, now)
      osc.frequency.exponentialRampToValueAtTime(80, now + 0.08)
      gain.gain.setValueAtTime(0.15, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08)
      osc.start(now)
      osc.stop(now + 0.1)
    } else if (type === 'coin') {
      osc.type = 'sine'
      osc.frequency.setValueAtTime(880, now)
      osc.frequency.setValueAtTime(1320, now + 0.05)
      gain.gain.setValueAtTime(0.12, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15)
      osc.start(now)
      osc.stop(now + 0.16)
    } else if (type === 'levelup') {
      osc.type = 'triangle'
      ;[440, 554, 659, 880].forEach((freq, i) => {
        osc.frequency.setValueAtTime(freq, now + i * 0.1)
      })
      gain.gain.setValueAtTime(0.15, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5)
      osc.start(now)
      osc.stop(now + 0.55)
    } else if (type === 'death') {
      osc.type = 'sawtooth'
      osc.frequency.setValueAtTime(200, now)
      osc.frequency.exponentialRampToValueAtTime(40, now + 0.5)
      gain.gain.setValueAtTime(0.2, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5)
      osc.start(now)
      osc.stop(now + 0.55)
    } else if (type === 'shoot') {
      osc.type = 'square'
      osc.frequency.setValueAtTime(300, now)
      osc.frequency.exponentialRampToValueAtTime(100, now + 0.06)
      gain.gain.setValueAtTime(0.08, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06)
      osc.start(now)
      osc.stop(now + 0.07)
    }
  }
}

let sharedAudio: AudioManager | null = null

export function getAudioManager(): AudioManager {
  if (!sharedAudio) sharedAudio = new AudioManager()
  return sharedAudio
}
