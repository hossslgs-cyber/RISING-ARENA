import type { AdventureProgress } from '@/types/adventure'
import { ensureProfile, loadProfile, saveProfile } from '@/lib/profile'

const ENERGY_MAX = 6
const REFILL_MS = 20 * 60 * 1000

export function getAdventureProgress(): AdventureProgress {
  const profile = ensureProfile()
  return {
    currentStage: profile.currentStage,
    stagesCompleted: profile.stagesCompleted,
    highestStage: profile.highestAdventureStage,
    adventureEnergy: profile.adventureEnergy,
    energyLastRefill: profile.energyLastRefill,
  }
}

export function refillEnergy(progress: AdventureProgress): AdventureProgress {
  const last = new Date(progress.energyLastRefill).getTime()
  const elapsed = Date.now() - last
  const gained = Math.floor(elapsed / REFILL_MS)
  if (gained <= 0 || progress.adventureEnergy >= ENERGY_MAX) return progress

  const newEnergy = Math.min(ENERGY_MAX, progress.adventureEnergy + gained)
  const newLast = new Date(last + gained * REFILL_MS).toISOString()
  return { ...progress, adventureEnergy: newEnergy, energyLastRefill: newLast }
}

export function syncAdventureProgress(): AdventureProgress {
  const profile = ensureProfile()
  const base: AdventureProgress = {
    currentStage: profile.currentStage,
    stagesCompleted: profile.stagesCompleted,
    highestStage: profile.highestAdventureStage,
    adventureEnergy: profile.adventureEnergy,
    energyLastRefill: profile.energyLastRefill,
  }
  const refilled = refillEnergy(base)
  if (
    refilled.adventureEnergy !== base.adventureEnergy ||
    refilled.energyLastRefill !== base.energyLastRefill
  ) {
    saveProfile({
      ...profile,
      adventureEnergy: refilled.adventureEnergy,
      energyLastRefill: refilled.energyLastRefill,
    })
  }
  return refilled
}

export function isStageUnlocked(stageId: number): boolean {
  if (stageId === 1) return true
  const { stagesCompleted } = syncAdventureProgress()
  return stagesCompleted.includes(stageId - 1)
}

export function consumeEnergy(): boolean {
  const profile = ensureProfile()
  const progress = refillEnergy(getAdventureProgress())
  if (progress.adventureEnergy <= 0) return false

  saveProfile({
    ...profile,
    adventureEnergy: progress.adventureEnergy - 1,
    energyLastRefill: progress.energyLastRefill,
  })
  return true
}

export function completeStage(stageId: number, coins: number): void {
  const profile = ensureProfile()
  const completed = profile.stagesCompleted.includes(stageId)
    ? profile.stagesCompleted
    : [...profile.stagesCompleted, stageId]

  saveProfile({
    ...profile,
    coins: profile.coins + coins,
    currentStage: Math.max(profile.currentStage, stageId + 1),
    stagesCompleted: completed,
    highestAdventureStage: Math.max(profile.highestAdventureStage, stageId),
  })
}

export function getEnergyTimeToNext(): number {
  const progress = syncAdventureProgress()
  if (progress.adventureEnergy >= ENERGY_MAX) return 0
  const last = new Date(progress.energyLastRefill).getTime()
  const next = last + REFILL_MS
  return Math.max(0, next - Date.now())
}
