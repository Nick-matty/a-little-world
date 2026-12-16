import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { GiftExperience } from '../components/experience/GiftExperience'
import { PageLoader } from '../components/ui/Ornaments'
import { QuietScreen } from '../components/ui/QuietScreen'
import { toast } from '../components/ui/Toast'
import { DEFAULT_CONTENT } from '../constants/defaults'
import { loadDraft } from '../lib/localDb'
import { forDisplay } from '../lib/normalize'
import type { GiftContent } from '../types/gift'

export default function PreviewPage() {
  const navigate = useNavigate()
  const [content, setContent] = useState<GiftContent | null>(null)
  const [failed, setFailed] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    const load = async () => {
      try {
        const draft = await loadDraft()
        if (active) setContent(forDisplay(draft ?? DEFAULT_CONTENT))
      } catch (error) {
        const message = error instanceof Error ? error.message : "We couldn't load your saved draft."
        if (active) {
          setContent(forDisplay(DEFAULT_CONTENT))
          setFailed(message)
          toast(`${message} Showing the suggested wording instead.`, 'error')
        }
      }
    }

    void load()
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    document.title = 'Preview — A little world'
    return () => {
      document.title = 'A little world, made for you'
    }
  }, [])

  if (failed && !content) {
    return (
      <QuietScreen
        eyebrow="Preview unavailable"
        title="We couldn't open your preview."
        body={failed}
        actionLabel="Back to the studio"
        actionTo="/"
      />
    )
  }

  if (!content) return <PageLoader label="Setting up your preview…" />

  return (
    <GiftExperience
      key="preview"
      gift={{ slug: 'preview', content, passwordProtected: false }}
      onExitPreview={() => navigate('/')}
    />
  )
}
