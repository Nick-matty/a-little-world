import { useCallback, useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { GiftExperience } from '../components/experience/GiftExperience'
import { PasswordGate } from '../components/experience/PasswordGate'
import { PageLoader } from '../components/ui/Ornaments'
import { QuietScreen } from '../components/ui/QuietScreen'
import { getGift } from '../lib/giftRepository'
import type { GiftRecord } from '../types/gift'

type ViewState =
  | { kind: 'loading' }
  | { kind: 'gate' }
  | { kind: 'ready'; gift: GiftRecord }
  | { kind: 'missing' }
  | { kind: 'error'; message: string }

const DEFAULT_TITLE = 'A little world, made for you'

export default function GiftPage() {
  const { slug = '' } = useParams<{ slug: string }>()
  const [view, setView] = useState<ViewState>({ kind: 'loading' })
  const [gateError, setGateError] = useState<string | null>(null)
  const [checking, setChecking] = useState(false)

  const sessionKey = `alw.unlocked.${slug}`

  const loadGift = useCallback(async () => {
    setView({ kind: 'loading' })
    setGateError(null)
    setChecking(false)

    let savedPassword: string | null = null
    try {
      savedPassword = sessionStorage.getItem(sessionKey)
    } catch {
      savedPassword = null
    }

    try {
      const result = await getGift(slug, savedPassword ?? undefined)
      if (result.status === 'ok') {
        setView({ kind: 'ready', gift: result.gift })
      } else if (result.status === 'locked') {
        if (savedPassword) {
          try {
            sessionStorage.removeItem(sessionKey)
          } catch {
            // Session storage can be blocked; the password prompt still works.
          }
        }
        setView({ kind: 'gate' })
      } else {
        setView({ kind: 'missing' })
      }
    } catch (error) {
      setView({
        kind: 'error',
        message: error instanceof Error ? error.message : "We couldn't open this little world. Please try again.",
      })
    }
  }, [sessionKey, slug])

  useEffect(() => {
    void loadGift()
  }, [loadGift])

  useEffect(() => {
    if (view.kind !== 'ready') return
    const name = view.gift.content.recipientName.trim()
    document.title = name ? `For ${name} — a little world` : DEFAULT_TITLE
    return () => {
      document.title = DEFAULT_TITLE
    }
  }, [view])

  const handleUnlock = async (password: string) => {
    setChecking(true)
    setGateError(null)
    try {
      const result = await getGift(slug, password)
      if (result.status === 'ok') {
        try {
          sessionStorage.setItem(sessionKey, password)
        } catch {
          // The gift still opens; the password will be asked again next visit.
        }
        setView({ kind: 'ready', gift: result.gift })
      } else if (result.status === 'locked') {
        setGateError("That password isn't quite right. Have another try.")
      } else {
        setView({ kind: 'missing' })
      }
    } catch (error) {
      setGateError(
        error instanceof Error ? error.message : "We couldn't check that just now. Please try again.",
      )
    } finally {
      setChecking(false)
    }
  }

  if (view.kind === 'loading') return <PageLoader />

  if (view.kind === 'gate') {
    return <PasswordGate checking={checking} error={gateError} onSubmit={(password) => void handleUnlock(password)} />
  }

  if (view.kind === 'missing') {
    return (
      <QuietScreen
        eyebrow="Not found"
        title="This little world isn't here."
        body="The link may be incomplete, or the gift may have been removed. Check the link with the person who sent it to you."
        actionLabel="Make your own little world"
        actionTo="/"
      />
    )
  }

  if (view.kind === 'error') {
    return (
      <QuietScreen
        eyebrow="A small pause"
        title="We couldn't open this just now."
        body={view.message}
        actionLabel="Try again"
        onAction={() => void loadGift()}
        secondaryLabel="Go to the studio"
        onSecondary={() => {
          window.location.href = '/'
        }}
      />
    )
  }

  return <GiftExperience key={view.gift.slug} gift={view.gift} />
}
