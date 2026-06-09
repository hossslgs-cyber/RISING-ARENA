export type MissionType = 'kill_all' | 'survive' | 'collect' | 'boss' | 'escort'

export interface StageConfig {
  id: number
  missionType: MissionType
  missionTarget: number
  enemyScaling: number
  allowedEnemies: string[]
  bossId?: string
  timeLimit?: number
  rewards: {
    coins: number
    statPoints?: number
    unlockId?: string
  }
}

export interface AdventureProgress {
  currentStage: number
  stagesCompleted: number[]
  highestStage: number
  adventureEnergy: number
  energyLastRefill: string
}
