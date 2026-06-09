import { Button } from '@/components/ui/Button'
import { saveSettings, loadSettings, type GameSettings } from '@/lib/settings'
import { getAudioManager } from '@/game/systems/AudioManager'
import { useState } from 'react'

interface PauseMenuProps {
  onResume: () => void
  onQuit: () => void
}

export function PauseMenu({ onResume, onQuit }: PauseMenuProps) {
  const [settings, setSettings] = useState<GameSettings>(loadSettings)

  const update = (patch: Partial<GameSettings>) => {
    const next = { ...settings, ...patch }
    setSettings(next)
    saveSettings(next)
    getAudioManager().applySettings()
  }

  return (
    <div className="overlay">
      <div className="pixel-panel pause-menu">
        <h2>Paused</h2>
        <div className="settings-sliders">
          <label>
            SFX Volume
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.sfxVolume}
              onChange={(e) => update({ sfxVolume: parseFloat(e.target.value) })}
            />
          </label>
          <label>
            Music Volume
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.musicVolume}
              onChange={(e) => update({ musicVolume: parseFloat(e.target.value) })}
            />
          </label>
        </div>
        <div className="pause-menu__actions">
          <Button onClick={onResume}>Resume</Button>
          <Button variant="secondary" onClick={onQuit}>
            Quit to Hub
          </Button>
        </div>
      </div>
    </div>
  )
}
