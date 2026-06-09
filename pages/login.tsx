import Head from 'next/head'
import { signIn } from 'next-auth/react'
import { Button } from '@/components/ui/Button'
import { Panel } from '@/components/ui/Panel'
import { createGuestProfile, saveProfile } from '@/lib/profile'
import { useRouter } from 'next/router'

export default function LoginPage() {
  const router = useRouter()
  const oauthAvailable =
    typeof window !== 'undefined' &&
    process.env.NEXT_PUBLIC_OAUTH_ENABLED === 'true'

  const playAsGuest = () => {
    const profile = createGuestProfile()
    saveProfile(profile)
    router.push('/characters')
  }

  return (
    <>
      <Head>
        <title>Login — Arena Rising</title>
      </Head>
      <main className="page login-page">
        <Panel title="Arena Rising">
          <p className="login-tagline">Twin-stick action. Infinite survival. Zero download.</p>
          <div className="login-actions">
            {oauthAvailable ? (
              <Button onClick={() => signIn('google', { callbackUrl: '/characters' })}>
                Sign in with Google
              </Button>
            ) : null}
            <Button variant="secondary" onClick={playAsGuest}>
              Play as Guest
            </Button>
          </div>
          {!oauthAvailable ? (
            <p className="login-note">
              OAuth is not configured. Guest mode saves progress locally in your browser.
            </p>
          ) : null}
        </Panel>
      </main>
    </>
  )
}
