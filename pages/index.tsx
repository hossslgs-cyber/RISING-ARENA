import Head from 'next/head'
import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'
import { ensureProfile, loadProfile } from '@/lib/profile'

export default function Home() {
  const router = useRouter()
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const existing = loadProfile()
    if (!existing) {
      router.replace('/login')
    } else if (!existing.characterId) {
      router.replace('/characters')
    } else {
      router.replace('/hub')
    }
    ensureProfile()
    setReady(true)
  }, [router])

  return (
    <>
      <Head>
        <title>Arena Rising</title>
      </Head>
      <div className="page-center">
        <p>{ready ? 'Loading...' : 'Starting Arena Rising...'}</p>
      </div>
    </>
  )
}
