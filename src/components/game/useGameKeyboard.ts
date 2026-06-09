import { emitResumeGame, emitTogglePause } from '@/components/game/gameEvents'

export function useGameKeyboard() {
  // Handled in SurvivalScene via Phaser input; React listens to events from GameCanvas
}

export function resumeFromPause() {
  emitResumeGame()
}

export function togglePause() {
  emitTogglePause()
}
