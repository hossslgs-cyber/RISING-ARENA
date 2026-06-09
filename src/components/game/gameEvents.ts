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
