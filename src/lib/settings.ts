export interface GameSettings {
  sfxVolume: number
  musicVolume: number
}

const STORAGE_KEY = 'arena-rising-settings'

const DEFAULTS: GameSettings = {
  sfxVolume: 0.5,
  musicVolume: 0.3,
}

export function loadSettings(): GameSettings {
  if (typeof window === 'undefined') return DEFAULTS
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULTS
    return { ...DEFAULTS, ...JSON.parse(raw) }
  } catch {
    return DEFAULTS
  }
}

export function saveSettings(settings: GameSettings): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
}
