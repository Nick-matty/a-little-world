import { ArrowRight, Cloud, Eye, Link2, Loader2, Monitor } from 'lucide-react'
import { OPENING_BUTTON, OPENING_SUBTITLE, OPENING_TITLE } from '../../constants/defaults'
import { cn } from '../../lib/utils'
import type { GiftContent } from '../../types/gift'
import { WaxSeal } from '../ui/Ornaments'

interface StudioPreviewCardProps {
  content: GiftContent
  mode: 'cloud' | 'local'
  draftState: 'saving' | 'saved' | 'error'
  publishing: boolean
  publishedSlug: string | null
  onPreview: () => void
  onPublish: () => void
  onOpenShare: () => void
  onStartFresh: () => void
}

export function StudioPreviewCard({
  content,
  mode,
  draftState,
  publishing,
  publishedSlug,
  onPreview,
  onPublish,
  onOpenShare,
  onStartFresh,
}: StudioPreviewCardProps) {
  const recipient = content.recipientName.trim()
  const sender = content.senderName.trim()
  const title = content.opening.title.trim() || OPENING_TITLE
  const subtitle = content.opening.subtitle.trim() || OPENING_SUBTITLE
  const buttonLabel = content.opening.buttonLabel.trim() || OPENING_BUTTON
  const messageCount = content.messages.filter((message) => message.trim()).length
  const photoCount = content.memories.photos.length
  const letterWritten = content.letter.paragraphs.some((paragraph) => paragraph.trim())
  const musicTitle = content.music?.src.trim() ? content.music.title.trim() || 'Added' : 'None'

  const rows: Array<[string, string]> = [
    ['For', recipient || 'Not set yet'],
    ['From', sender || 'Not set yet'],
    ['Messages', `${messageCount} written`],
    ['Photos', photoCount === 0 ? 'None yet' : `${photoCount} added`],
    ['Letter', letterWritten ? 'Written' : 'Not written yet'],
    ['Music', musicTitle],
  ]

  return (
    <div className="overflow-hidden rounded-[5px] border border-ink/10 bg-cream shadow-[0_30px_70px_-56px_rgba(48,25,20,0.5)]">
      <div className="relative overflow-hidden bg-ivory px-6 pb-8 pt-8 text-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-[84%] w-[68%] -translate-x-1/2 -translate-y-[46%] rounded-t-full rounded-b-[1.6rem] border border-[var(--accent)]/15 bg-blush/35"
        />
        <div className="relative">
          <WaxSeal size="sm" className="mx-auto" />
          <p className="mt-4 font-hand text-[1.5rem] leading-none text-[var(--accent)]">
            {recipient ? `for ${recipient},` : 'for you,'}
          </p>
          <p className="mx-auto mt-3 max-w-[15rem] font-serif text-[2rem] font-medium leading-[0.98] tracking-[-0.025em] text-ink [text-wrap:balance]">
            {title}
          </p>
          <p className="mx-auto mt-3 max-w-[16rem] text-[11.5px] leading-[1.7] text-ink/55">{subtitle}</p>
          <span
            className="mx-auto mt-5 inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-[9px] font-medium uppercase tracking-[0.18em] text-[#fffaf3]"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            {buttonLabel}
            <ArrowRight size={11} strokeWidth={1.6} aria-hidden="true" />
          </span>
        </div>
      </div>

      <div className="p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <p className="eyebrow text-ink/40">Your little world</p>
          <span
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.12em]',
              mode === 'cloud'
                ? 'border-[#6b7a5a]/25 bg-[#edf0e6] text-[#4e5d42]'
                : 'border-ink/10 bg-ivory text-ink/45',
            )}
          >
            {mode === 'cloud' ? (
              <Cloud size={11} strokeWidth={1.6} aria-hidden="true" />
            ) : (
              <Monitor size={11} strokeWidth={1.6} aria-hidden="true" />
            )}
            {mode === 'cloud' ? 'Cloud sync on' : 'This device only'}
          </span>
        </div>

        <dl className="mt-4 space-y-2.5 text-[12.5px]">
          {rows.map(([label, value]) => (
            <div key={label} className="flex items-baseline justify-between gap-4">
              <dt className="flex-none text-ink/40">{label}</dt>
              <dd className="min-w-0 truncate text-right text-ink/75">{value}</dd>
            </div>
          ))}
        </dl>

        <p className="mt-4 border-t border-ink/10 pt-3 text-[11px] leading-relaxed text-ink/40">
          The seven message cards are already built in and never change.
        </p>

        <div className="mt-4 space-y-2.5">
          <button type="button" onClick={onPreview} className="btn btn-secondary w-full">
            <Eye size={14} strokeWidth={1.6} aria-hidden="true" />
            Preview full experience
          </button>
          <button type="button" onClick={onPublish} disabled={publishing} className="btn btn-primary w-full">
            {publishing ? <Loader2 size={14} className="animate-spin" aria-hidden="true" /> : null}
            {publishing ? 'Saving...' : publishedSlug ? 'Save changes' : 'Create share link'}
            {!publishing ? <ArrowRight size={14} strokeWidth={1.6} aria-hidden="true" /> : null}
          </button>
          {publishedSlug ? (
            <button type="button" onClick={onOpenShare} className="btn btn-ghost btn-sm w-full">
              <Link2 size={13} strokeWidth={1.6} aria-hidden="true" />
              View share link
            </button>
          ) : null}
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-ink/10 pt-4 text-[10.5px]">
          <span
            className={cn(
              'inline-flex items-center gap-1.5',
              draftState === 'error' ? 'text-[#8a2635]' : 'text-ink/40',
            )}
          >
            {draftState === 'saving' ? 'Saving draft...' : draftState === 'error' ? 'Draft not saved' : 'Draft saved'}
          </span>
          <button
            type="button"
            onClick={onStartFresh}
            className="text-ink/40 underline decoration-ink/15 underline-offset-4 transition-colors hover:text-ink/70"
          >
            Start fresh
          </button>
        </div>
      </div>
    </div>
  )
}
