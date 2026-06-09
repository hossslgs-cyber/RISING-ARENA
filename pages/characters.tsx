import Head from 'next/head'
import { useRouter } from 'next/router'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Panel } from '@/components/ui/Panel'
import { CHARACTERS } from '@/game/config/characters'
import { ensureProfile, setCharacter } from '@/lib/profile'
import type { CharacterId } from '@/types/game'

export default function CharactersPage() {
  const router = useRouter()
  const [selected, setSelected] = useState<CharacterId | null>(null)

  const handleConfirm = () => {
    if (!selected) return
    setCharacter(selected)
    router.push('/hub')
  }

  const profile = typeof window !== 'undefined' ? ensureProfile() : null

  return (
    <>
      <Head>
        <title>Choose Character — Arena Rising</title>
      </Head>
      <main className="page characters-page">
        <Panel title="Choose Your Fighter">
          {profile ? <p className="character-user">Warrior: {profile.username}</p> : null}
          <div className="character-grid">
            {CHARACTERS.map((character) => (
              <button
                key={character.id}
                type="button"
                className={`character-card ${selected === character.id ? 'character-card--selected' : ''}`}
                onClick={() => setSelected(character.id)}
              >
                <div
                  className="character-card__avatar"
                  style={{ backgroundColor: `#${character.color.toString(16).padStart(6, '0')}` }}
                />
                <h3>{character.name}</h3>
                <p>{character.playstyle}</p>
                <ul className="character-stats">
                  <li>HP {character.stats.health}</li>
                  <li>MP {character.stats.mana}</li>
                  <li>Sword {character.stats.sword}</li>
                  <li>Gun {character.stats.gun}</li>
                  <li>Melee {character.stats.melee}</li>
                </ul>
              </button>
            ))}
          </div>
          <div className="character-actions">
            <Button onClick={handleConfirm} disabled={!selected}>
              Enter Arena
            </Button>
            {profile?.characterId ? (
              <Button variant="secondary" href="/hub">
                Back to Hub
              </Button>
            ) : null}
          </div>
        </Panel>
      </main>
    </>
  )
}
