import type { MissionType, StageConfig } from '@/types/adventure'

function scalingForStage(id: number): number {
  if (id <= 10) return 1 + id * 0.1
  if (id <= 25) return 2 + (id - 10) * 0.12
  if (id <= 50) return 3.8 + (id - 25) * 0.15
  if (id <= 75) return 7.55 + (id - 50) * 0.2
  if (id < 100) return 12.55 + (id - 75) * 0.25
  return 18.8
}

function missionForStage(id: number): { type: MissionType; target: number; timeLimit?: number } {
  if (id % 10 === 0) return { type: 'boss', target: 1, timeLimit: 120 }
  if (id % 7 === 0) return { type: 'escort', target: 60, timeLimit: 90 }
  if (id % 5 === 0) return { type: 'collect', target: 20 + id }
  if (id % 3 === 0) return { type: 'survive', target: 30 + Math.floor(id / 2) }
  return { type: 'kill_all', target: 15 + id }
}

function buildStage(id: number): StageConfig {
  const mission = missionForStage(id)
  return {
    id,
    missionType: mission.type,
    missionTarget: mission.target,
    enemyScaling: scalingForStage(id),
    allowedEnemies: id <= 25 ? ['grunt'] : id <= 50 ? ['grunt', 'runner'] : ['grunt', 'runner', 'tank'],
    bossId: mission.type === 'boss' ? `boss-${id}` : undefined,
    timeLimit: mission.timeLimit,
    rewards: {
      coins: 50 * id,
      statPoints: id % 5 === 0 ? 10 : undefined,
      unlockId: id % 10 === 0 ? `unlock-stage-${id}` : undefined,
    },
  }
}

export const STAGES: StageConfig[] = Array.from({ length: 100 }, (_, i) => buildStage(i + 1))

export function getStage(id: number): StageConfig {
  return STAGES.find((s) => s.id === id) ?? STAGES[0]
}

export function missionLabel(stage: StageConfig): string {
  switch (stage.missionType) {
    case 'kill_all':
      return `Eliminate ${stage.missionTarget} enemies`
    case 'survive':
      return `Survive ${stage.missionTarget} seconds`
    case 'collect':
      return `Collect ${stage.missionTarget} coins`
    case 'boss':
      return `Defeat the Stage ${stage.id} Boss`
    case 'escort':
      return `Protect the NPC for ${stage.missionTarget}s`
    default:
      return 'Complete the mission'
  }
}
