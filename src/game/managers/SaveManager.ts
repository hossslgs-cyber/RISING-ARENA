import type { SurvivalRunPayload } from '@/types/api'
import { saveRunState } from '@/lib/leaderboard'

export class SaveManager {
  private saveInterval = 30000
  private lastSave = 0
  private pendingSave: SurvivalRunPayload | null = null
  private isSaving = false
  private userId: string

  constructor(userId: string) {
    this.userId = userId
  }

  update(runData: Omit<SurvivalRunPayload, 'userId'>): void {
    this.pendingSave = { ...runData, userId: this.userId }
    const now = Date.now()
    if (now - this.lastSave > this.saveInterval && !this.isSaving) {
      void this.flush()
    }
  }

  async flush(): Promise<void> {
    if (!this.pendingSave || this.isSaving) return
    this.isSaving = true
    try {
      await saveRunState(this.pendingSave)
      this.lastSave = Date.now()
    } finally {
      this.isSaving = false
    }
  }

  async forceSave(): Promise<void> {
    await this.flush()
  }
}
