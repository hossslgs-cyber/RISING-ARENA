export function emitAssignStat(stat: string) {
  if (typeof window === 'undefined') return
  const game = (window as unknown as { __ARENA_GAME?: { scene: { getScene: (key: string) => { events: { emit: (e: string, d: string) => void } } | null } } }).__ARENA_GAME
  game?.scene.getScene('SurvivalScene')?.events.emit('assign-stat', stat)
}

export function emitResumeAfterLevelUp() {
  if (typeof window === 'undefined') return
  const game = (window as unknown as { __ARENA_GAME?: { scene: { getScene: (key: string) => { events: { emit: (e: string) => void } } | null } } }).__ARENA_GAME
  game?.scene.getScene('SurvivalScene')?.events.emit('resume-after-levelup')
}

export function emitTogglePause() {
  if (typeof window === 'undefined') return
  const game = (window as unknown as { __ARENA_GAME?: { scene: { getScene: (key: string) => { events: { emit: (e: string) => void } } | null } } }).__ARENA_GAME
  game?.scene.getScene('SurvivalScene')?.events.emit('toggle-pause')
  game?.scene.getScene('AdventureScene')?.events.emit('toggle-pause')
}

export function emitResumeGame() {
  if (typeof window === 'undefined') return
  const game = (window as unknown as { __ARENA_GAME?: { scene: { getScene: (key: string) => { events: { emit: (e: string) => void } } | null } } }).__ARENA_GAME
  game?.scene.getScene('SurvivalScene')?.events.emit('resume-game')
  game?.scene.getScene('AdventureScene')?.events.emit('resume-game')
}

export function emitToggleLeaderboard() {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent('arena-toggle-leaderboard'))
}

export function emitToggleUpgradeMenu() {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent('arena-toggle-upgrade-menu'))
}
