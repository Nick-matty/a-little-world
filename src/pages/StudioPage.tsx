import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Eye, Link2, Loader2 } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { HardDaysEditor } from '../components/studio/HardDaysEditor'
import { LetterEditor } from '../components/studio/LetterEditor'
import { MemoriesEditor } from '../components/studio/MemoriesEditor'
import { MessagesEditor } from '../components/studio/MessagesEditor'
import { OpeningEditor } from '../components/studio/OpeningEditor'
import { ShareDialog } from '../components/studio/ShareDialog'
import { StudioPreviewCard } from '../components/studio/StudioPreviewCard'
import { StyleEditor } from '../components/studio/StyleEditor'
import { Modal } from '../components/ui/Modal'
import { PageLoader, WaxSeal } from '../components/ui/Ornaments'
import { QuietScreen } from '../components/ui/QuietScreen'
import { toast } from '../components/ui/Toast'
import { DEFAULT_CONTENT } from '../constants/defaults'
import {
  forgetPublishedRef,
  getGiftForEdit,
  publishGift,
  recalledPublishedRef,
  rememberEditToken,
  rememberPublishedRef,
  storeMode,
  type PublishedRef,
} from '../lib/giftRepository'
import { clearDraft, loadDraft, saveDraft } from '../lib/localDb'
import { withDefaults } from '../lib/normalize'
import { isCloudConfigured } from '../lib/supabase'
import { cn, normalizeAccent } from '../lib/utils'
import { validateForPublish } from '../lib/validation'
import type { GiftContent } from '../types/gift'
import { STUDIO_TABS, type StudioTab } from '../types/studio'

function prepareForPublish(content: GiftContent): GiftContent {
  const prepared: GiftContent = structuredClone(content)
  const defaults = DEFAULT_CONTENT

  prepared.recipientName = content.recipientName.trim()
  prepared.senderName = content.senderName.trim()

  prepared.opening.title = content.opening.title.trim() || defaults.opening.title
  prepared.opening.subtitle = content.opening.subtitle.trim() || defaults.opening.subtitle
  prepared.opening.buttonLabel = content.opening.buttonLabel.trim() || defaults.opening.buttonLabel

  prepared.messages = content.messages.map((message) => message.trim())

  prepared.hardDays.paragraphs = content.hardDays.paragraphs.map((paragraph) => paragraph.trim())
  prepared.hardDays.closing = content.hardDays.closing.trim()

  prepared.letter.instruction = content.letter.instruction.trim() || defaults.letter.instruction
  prepared.letter.salutation = content.letter.salutation.trim() || defaults.letter.salutation
  prepared.letter.paragraphs = content.letter.paragraphs.map((paragraph) => paragraph.trim())
  prepared.letter.closing = content.letter.closing.trim() || defaults.letter.closing
  prepared.letter.signature = content.letter.signature.trim() || prepared.senderName

  prepared.memories.intro = content.memories.intro.trim()
  prepared.memories.emptyTitle = content.memories.emptyTitle.trim() || defaults.memories.emptyTitle
  prepared.memories.emptyText = content.memories.emptyText.trim() || defaults.memories.emptyText
  prepared.memories.photos = content.memories.photos.map((photo) => ({
    ...photo,
    title: photo.title.trim(),
    caption: photo.caption.trim(),
    description: photo.description.trim(),
  }))

  prepared.theme.accent = normalizeAccent(content.theme.accent)
  prepared.music =
    content.music && content.music.src.trim()
      ? { src: content.music.src.trim(), title: content.music.title.trim() }
      : null

  return prepared
}

export default function StudioPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const editSlug = searchParams.get('edit')
  const editKey = searchParams.get('key')
  const searchKey = searchParams.toString()
  const reduceMotion = useReducedMotion()

  const [content, setContent] = useState<GiftContent>(() => withDefaults(DEFAULT_CONTENT))
  const [tab, setTab] = useState<StudioTab>('opening')
  const [initializing, setInitializing] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [draftState, setDraftState] = useState<'saving' | 'saved' | 'error'>('saved')
  const [published, setPublished] = useState<PublishedRef | null>(null)
  const [publishedProtected, setPublishedProtected] = useState(false)
  const [passwordInput, setPasswordInput] = useState('')
  const [shareResult, setShareResult] = useState<{
    slug: string
    content: GiftContent
    editToken: string
    mode: 'cloud' | 'local'
    passwordProtected: boolean
  } | null>(null)
  const [shareOpen, setShareOpen] = useState(false)
  const [publishing, setPublishing] = useState(false)
  const [previewing, setPreviewing] = useState(false)
  const [resetOpen, setResetOpen] = useState(false)
  const [resetting, setResetting] = useState(false)
  const editorTopRef = useRef<HTMLDivElement>(null)

  const mode = storeMode()
  const tabIndex = STUDIO_TABS.findIndex((item) => item.id === tab)

  // Load an edit link, or the saved draft for this browser.
  useEffect(() => {
    let active = true

    const init = async () => {
      setInitializing(true)
      setLoadError(null)

      if (editSlug) {
        if (!editKey) {
          if (active) {
            setLoadError('This edit link is missing its private key. Open the full edit link again.')
            setInitializing(false)
          }
          return
        }

        try {
          const data = await getGiftForEdit(editSlug, editKey)
          if (!active) return
          const loaded = withDefaults(data.content)
          loaded.passwordProtected = data.passwordProtected
          const ref: PublishedRef = {
            slug: data.slug,
            editToken: editKey,
            mode: storeMode(),
            passwordProtected: data.passwordProtected,
          }
          setContent(loaded)
          setPublished(ref)
          setPublishedProtected(data.passwordProtected)
          rememberPublishedRef(ref)
          rememberEditToken(data.slug, editKey)
          setShareResult(null)
          setPasswordInput('')
          setTab('opening')
        } catch (error) {
          if (active) {
            setLoadError(error instanceof Error ? error.message : "We couldn't open this gift for editing.")
          }
        } finally {
          if (active) setInitializing(false)
        }
        return
      }

      try {
        const draft = await loadDraft()
        if (!active) return
        setContent(withDefaults(draft ?? DEFAULT_CONTENT))
        const ref = draft ? recalledPublishedRef() : null
        if (ref) {
          setPublished(ref)
          setPublishedProtected(ref.passwordProtected)
        } else {
          setPublished(null)
          setPublishedProtected(false)
        }
        setShareResult(null)
        setPasswordInput('')
        setTab('opening')
      } catch (error) {
        if (!active) return
        setContent(withDefaults(DEFAULT_CONTENT))
        setPublished(null)
        setPublishedProtected(false)
        toast(
          error instanceof Error
            ? `${error.message} Starting from a blank page.`
            : "We couldn't open your saved draft. Starting from a blank page.",
          'error',
        )
      } finally {
        if (active) setInitializing(false)
      }
    }

    void init()
    return () => {
      active = false
    }
  }, [editKey, editSlug, searchKey])

  // Autosave the draft shortly after each change.
  useEffect(() => {
    if (initializing || loadError) return
    setDraftState('saving')
    const timer = window.setTimeout(() => {
      void saveDraft(content)
        .then(() => setDraftState('saved'))
        .catch((error) => {
          console.error('[a-little-world] Draft save failed', error)
          setDraftState('error')
        })
    }, 650)
    return () => window.clearTimeout(timer)
  }, [content, initializing, loadError])

  const update = useCallback((mutator: (draft: GiftContent) => void) => {
    setContent((previous) => {
      const next = structuredClone(previous)
      mutator(next)
      return next
    })
  }, [])

  const focusEditor = useCallback(() => {
    editorTopRef.current?.scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
      block: 'start',
    })
  }, [reduceMotion])

  const goToAdjacentTab = (delta: -1 | 1) => {
    const nextIndex = Math.min(STUDIO_TABS.length - 1, Math.max(0, tabIndex + delta))
    if (nextIndex === tabIndex) return
    setTab(STUDIO_TABS[nextIndex].id)
    window.setTimeout(focusEditor, 40)
  }

  const handlePreview = async () => {
    if (previewing || initializing) return
    setPreviewing(true)
    try {
      await saveDraft(content)
      navigate('/preview')
    } catch (error) {
      toast(error instanceof Error ? error.message : "We couldn't save your draft for preview.", 'error')
      setPreviewing(false)
    }
  }

  const handlePublish = async () => {
    if (publishing || initializing) return

    const wantsProtected = content.passwordProtected
    const existingProtected = published?.passwordProtected ?? false
    const passwordChanged = wantsProtected
      ? !published || !existingProtected || passwordInput.length > 0
      : Boolean(published?.passwordProtected)
    const needsPassword = passwordChanged && wantsProtected
    const passwordTooShort = needsPassword && passwordInput.length < 4

    const issue = validateForPublish(content, passwordTooShort)
    if (issue) {
      setTab(issue.tab)
      toast(issue.message, 'error')
      window.setTimeout(focusEditor, 60)
      return
    }

    const prepared = prepareForPublish(content)
    prepared.passwordProtected = wantsProtected

    setPublishing(true)
    try {
      const result = await publishGift({
        slug: published?.slug,
        editToken: published?.editToken,
        content: prepared,
        password: needsPassword ? passwordInput : null,
        changePassword: passwordChanged,
      })

      const ref: PublishedRef = {
        slug: result.slug,
        editToken: result.editToken,
        mode: result.mode,
        passwordProtected: result.passwordProtected,
      }

      setContent(result.content)
      setPublished(ref)
      setPublishedProtected(result.passwordProtected)
      setPasswordInput('')
      rememberPublishedRef(ref)
      rememberEditToken(result.slug, result.editToken)
      setShareResult(result)
      setShareOpen(true)
      void saveDraft(result.content)
        .then(() => setDraftState('saved'))
        .catch(() => undefined)
      toast(published ? 'Your changes are saved.' : 'Your little world is ready.', 'success')
    } catch (error) {
      toast(
        error instanceof Error ? error.message : "We couldn't save your little world. Please try again.",
        'error',
      )
    } finally {
      setPublishing(false)
    }
  }

  const openShare = () => {
    if (shareResult) {
      setShareOpen(true)
      return
    }
    if (published) {
      setShareResult({
        slug: published.slug,
        content,
        editToken: published.editToken,
        mode: published.mode,
        passwordProtected: published.passwordProtected,
      })
      setShareOpen(true)
    }
  }

  const closeShare = useCallback(() => setShareOpen(false), [])

  const confirmStartFresh = async () => {
    if (resetting) return
    setResetting(true)
    try {
      await clearDraft()
    } catch (error) {
      toast(
        error instanceof Error ? error.message : "We couldn't clear the old draft. Please try again.",
        'error',
      )
      setResetting(false)
      return
    }

    forgetPublishedRef()
    setContent(withDefaults(DEFAULT_CONTENT))
    setPublished(null)
    setPublishedProtected(false)
    setPasswordInput('')
    setShareResult(null)
    setShareOpen(false)
    setResetOpen(false)
    setTab('opening')
    if (searchKey) navigate('/', { replace: true })
    toast('Started fresh. Links you already shared are untouched.', 'success')
    setResetting(false)
  }

  const renderTab = () => {
    switch (tab) {
      case 'opening':
        return <OpeningEditor content={content} update={update} />
      case 'messages':
        return <MessagesEditor content={content} update={update} />
      case 'hard':
        return <HardDaysEditor content={content} update={update} />
      case 'letter':
        return <LetterEditor content={content} update={update} />
      case 'memories':
        return <MemoriesEditor content={content} update={update} />
      case 'style':
        return (
          <StyleEditor
            content={content}
            update={update}
            password={passwordInput}
            onPasswordChange={setPasswordInput}
            isExistingProtected={publishedProtected}
            cloud={isCloudConfigured}
          />
        )
    }
  }

  if (loadError) {
    return (
      <QuietScreen
        eyebrow="Edit link"
        title="That edit link didn't work."
        body={loadError}
        actionLabel="Go to the studio"
        onAction={() => {
          window.location.href = '/'
        }}
      />
    )
  }

  if (initializing) return <PageLoader label="Opening your studio…" />

  return (
    <div
      className="min-h-[100svh] bg-ivory text-ink"
      style={{ '--accent': content.theme.accent } as CSSProperties}
    >
      <header className="sticky top-0 z-40 border-b border-ink/10 bg-ivory">
        <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-4 px-5 sm:px-8">
          <Link to="/" className="flex items-center gap-3" aria-label="A little world — The Studio">
            <WaxSeal size="sm" />
            <span className="leading-tight">
              <span className="block text-[9px] font-medium uppercase tracking-[0.24em] text-ink/45">
                A little world
              </span>
              <span className="block font-serif text-lg italic leading-tight text-ink">The Studio</span>
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <span
              className={cn(
                'mr-1 hidden text-[11px] lg:inline',
                draftState === 'error' ? 'text-[#8a2635]' : 'text-ink/40',
              )}
            >
              {draftState === 'saving'
                ? 'Saving draft...'
                : draftState === 'error'
                  ? 'Draft not saved'
                  : 'Draft saved'}
            </span>
            <button
              type="button"
              onClick={() => void handlePreview()}
              disabled={previewing}
              className="btn btn-secondary btn-sm hidden lg:inline-flex"
            >
              <Eye size={14} strokeWidth={1.6} aria-hidden="true" />
              {previewing ? 'Opening...' : 'Preview'}
            </button>
            <button
              type="button"
              onClick={() => void handlePublish()}
              disabled={publishing}
              className="btn btn-primary btn-sm hidden lg:inline-flex"
            >
              {publishing ? <Loader2 size={14} className="animate-spin" aria-hidden="true" /> : null}
              {publishing ? 'Saving...' : published ? 'Save changes' : 'Create share link'}
            </button>
            <span
              className={cn(
                'text-[11px] lg:hidden',
                draftState === 'error' ? 'text-[#8a2635]' : 'text-ink/40',
              )}
            >
              {draftState === 'saving' ? 'Saving...' : draftState === 'error' ? 'Not saved' : 'Draft saved'}
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1320px] px-5 pb-28 pt-8 sm:px-8 sm:pt-10 lg:pb-16">
        <section className="mb-8 grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-end xl:gap-12">
          <div>
            <p className="eyebrow text-[var(--accent)]">The Studio</p>
            <h1 className="mt-3 max-w-[18ch] font-serif text-[clamp(2.7rem,5.6vw,4.7rem)] font-medium leading-[0.95] tracking-[-0.03em] text-ink">
              Make them <em className="font-normal italic text-[var(--accent)]">something</em> they&apos;ll keep.
            </h1>
          </div>
          <p className="max-w-[25rem] text-[14px] leading-[1.75] text-ink/55 lg:pb-1.5">
            Write it in your own words. Add your photos. We&apos;ll turn it into a private little website with its own
            link.
          </p>
        </section>

        {published ? (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-[4px] border border-[#6b7a5a]/25 bg-[#eef0e7] px-4 py-3">
            <p className="min-w-0 text-xs leading-relaxed text-ink/65">
              <Link2 size={13} strokeWidth={1.6} className="mr-2 inline-block align-[-2px]" aria-hidden="true" />
              Your link is ready:{' '}
              <span className="break-all font-medium text-ink">
                {window.location.origin}/g/{published.slug}
              </span>
            </p>
            <button type="button" onClick={openShare} className="btn btn-secondary btn-sm">
              View share link
            </button>
          </div>
        ) : null}

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] xl:gap-12">
          <section aria-label="Gift editor" className="min-w-0">
            <div ref={editorTopRef} className="scroll-mt-24">
              <div
                role="tablist"
                aria-label="Gift sections"
                className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-2"
              >
                {STUDIO_TABS.map((item) => {
                  const active = tab === item.id
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      id={`tab-${item.id}`}
                      aria-selected={active}
                      aria-controls={`panel-${item.id}`}
                      onClick={() => setTab(item.id)}
                      className={cn(
                        'inline-flex flex-none items-center gap-2 rounded-full border px-3.5 py-2.5 text-[10px] font-medium uppercase tracking-[0.16em] transition-colors',
                        active
                          ? 'border-ink bg-ink text-ivory'
                          : 'border-ink/10 bg-transparent text-ink/50 hover:border-ink/25 hover:text-ink',
                      )}
                    >
                      <span className={cn('text-[9px] tabular-nums', active ? 'text-ivory/45' : 'text-ink/30')}>
                        {item.number}
                      </span>
                      {item.label}
                    </button>
                  )
                })}
              </div>

              <div className="mt-3 rounded-[5px] border border-ink/10 bg-cream p-5 sm:p-8">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={tab}
                    id={`panel-${tab}`}
                    role="tabpanel"
                    aria-labelledby={`tab-${tab}`}
                    initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                    transition={{ duration: reduceMotion ? 0.1 : 0.25, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {renderTab()}
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="mt-5 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => goToAdjacentTab(-1)}
                  disabled={tabIndex === 0}
                  className="btn btn-ghost btn-sm"
                >
                  <ArrowLeft size={14} strokeWidth={1.6} aria-hidden="true" />
                  Back
                </button>
                <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-ink/35">
                  Step {tabIndex + 1} of {STUDIO_TABS.length}
                </span>
                {tabIndex < STUDIO_TABS.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => goToAdjacentTab(1)}
                    className="btn btn-secondary btn-sm"
                  >
                    Next
                    <ArrowRight size={14} strokeWidth={1.6} aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => void handlePreview()}
                    disabled={previewing}
                    className="btn btn-secondary btn-sm"
                  >
                    <Eye size={14} strokeWidth={1.6} aria-hidden="true" />
                    Preview
                  </button>
                )}
              </div>
            </div>
          </section>

          <aside className="hidden lg:block">
            <div className="sticky top-24">
              <StudioPreviewCard
                content={content}
                mode={mode}
                draftState={draftState}
                publishing={publishing}
                publishedSlug={published?.slug ?? null}
                onPreview={() => void handlePreview()}
                onPublish={() => void handlePublish()}
                onOpenShare={openShare}
                onStartFresh={() => setResetOpen(true)}
              />
            </div>
          </aside>
        </div>
      </main>

      {/* Mobile and tablet action bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-cream px-4 pb-[max(0.85rem,env(safe-area-inset-bottom))] pt-3 lg:hidden">
        <div className="mx-auto flex max-w-[720px] items-center gap-2.5">
          <button
            type="button"
            onClick={() => void handlePreview()}
            disabled={previewing}
            className="btn btn-secondary btn-sm flex-1"
          >
            <Eye size={14} strokeWidth={1.6} aria-hidden="true" />
            {previewing ? 'Opening...' : 'Preview'}
          </button>
          <button
            type="button"
            onClick={() => void handlePublish()}
            disabled={publishing}
            className="btn btn-primary btn-sm flex-[1.3]"
          >
            {publishing ? <Loader2 size={14} className="animate-spin" aria-hidden="true" /> : null}
            {publishing ? 'Saving...' : published ? 'Save changes' : 'Create link'}
            {!publishing ? <ArrowRight size={14} strokeWidth={1.6} aria-hidden="true" /> : null}
          </button>
        </div>
      </div>

      <ShareDialog
        open={shareOpen}
        onClose={closeShare}
        result={shareResult}
        recipientName={content.recipientName}
      />

      <Modal
        open={resetOpen}
        onClose={() => {
          if (!resetting) setResetOpen(false)
        }}
        labelledBy="reset-title"
        className="max-w-[470px]"
        showClose={!resetting}
      >
        <p className="eyebrow text-[var(--accent)]">Start fresh</p>
        <h2
          id="reset-title"
          className="mt-2 pr-8 font-serif text-[2.3rem] font-medium leading-[0.98] tracking-[-0.025em] text-ink"
        >
          A new little world?
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-ink/60">
          {published
            ? 'This clears the draft in this browser and starts a new gift. Links you already shared keep working, and your private edit link can still open the saved version.'
            : 'This clears the draft in this browser and starts again from the suggested wording.'}
        </p>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => setResetOpen(false)}
            disabled={resetting}
            className="btn btn-secondary btn-sm"
          >
            Keep editing
          </button>
          <button
            type="button"
            onClick={() => void confirmStartFresh()}
            disabled={resetting}
            className="btn btn-primary btn-sm"
          >
            {resetting ? <Loader2 size={14} className="animate-spin" aria-hidden="true" /> : null}
            {resetting ? 'Starting...' : 'Start fresh'}
          </button>
        </div>
      </Modal>
    </div>
  )
}
