import Head from 'next/head'
import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Panel } from '@/components/ui/Panel'
import { getCharacter } from '@/game/config/characters'
import { ensureProfile } from '@/lib/profile'
import type { PlayerProfile } from '@/types/profile'

export default function HubPage() {
  const router = useRouter()
  const [profile, setProfile] = useState<PlayerProfile | null>(null)

  useEffect(() => {
    const p = ensureProfile()
    if (!p.characterId) {
      router.replace('/characters')
      return
    }
    setProfile(p)
  }, [router])

  if (!profile?.characterId) {
    return (
      <div className="page-center">
        <p>Loading hub...</p>
      </div>
    )
  }

  const character = getCharacter(profile.characterId)

  return (
    <>
      <Head>
        <title>Hub — Arena Rising</title>
      </Head>
      <main className="page hub-page">
        <Panel title="Arena Rising" className="hub-panel">
          <p className="hub-greeting">
            Welcome, <strong>{profile.username}</strong>
          </p>
          <p className="hub-character">
            Playing as <strong>{character.name}</strong> — {character.playstyle}
          </p>
          <div className="hub-stats">
            <span>Coins: {profile.coins}</span>
            <span>Total Kills: {profile.totalKills}</span>
            <span>Best Level: {profile.highestSurvivalLevel}</span>
          </div>

          <nav className="hub-nav">
            <Button href="/game/survival">Survival Mode</Button>
            <Button variant="secondary" disabled title="Coming in a future sprint">
              Adventure Mode
            </Button>
            <Button variant="secondary" disabled title="Coming in Sprint 4">
              Leaderboard
            </Button>
            <Button variant="secondary" disabled title="Coming in v0.6">
              Shop
            </Button>
            <Button variant="secondary" href="/characters">
              Change Character
            </Button>
          </nav>
        </Panel>
      </main>
    </>
  )
}
