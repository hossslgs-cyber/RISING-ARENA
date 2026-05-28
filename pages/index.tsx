import { useEffect } from 'react'

export default function Home() {
  useEffect(() => {
    // Client-only: dynamically import Phaser initializer
    if (typeof window !== 'undefined') {
      import('../src/game/initPhaser').then((m) => m.startGame('game-container'))
    }
  }, [])

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header style={{ padding: 12, background: '#111', color: '#fff' }}>
        <h1>Arena Rising — Dev Preview</h1>
      </header>
      <main style={{ flex: 1, position: 'relative' }}>
        <div id="game-container" style={{ width: '100%', height: '100%' }} />
      </main>
    </div>
  )
}
