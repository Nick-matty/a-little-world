import { Check, Copy, ExternalLink, KeyRound, Lock, Share2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { copyText } from '../../lib/clipboard'
import type { PublishGiftResult } from '../../types/gift'
import { Modal } from '../ui/Modal'
import { toast } from '../ui/Toast'

interface ShareDialogProps {
  open: boolean
  onClose: () => void
  result: PublishGiftResult | null
  recipientName: string
}

type CopiedTarget = 'share' | 'edit' | null

export function ShareDialog({ open, onClose, result, recipientName }: ShareDialogProps) {
  const [copied, setCopied] = useState<CopiedTarget>(null)

  useEffect(() => {
    if (open) setCopied(null)
  }, [open, result?.slug])

  if (typeof window === 'undefined') return null

  const origin = window.location.origin
  const shareUrl = result ? `${origin}/g/${encodeURIComponent(result.slug)}` : ''
  const editUrl = result
    ? `${origin}/?edit=${encodeURIComponent(result.slug)}&key=${encodeURIComponent(result.editToken)}`
    : ''
  const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function'

  const flashCopied = (target: Exclude<CopiedTarget, null>) => {
    setCopied(target)
    window.setTimeout(() => {
      setCopied((current) => (current === target ? null : current))
    }, 2200)
  }

  const handleCopyShare = async () => {
    if (!shareUrl) return
    const ok = await copyText(shareUrl)
    if (ok) {
      flashCopied('share')
      toast('Share link copied.', 'success')
    } else {
      toast("Couldn't copy automatically. Select the link and copy it.", 'error')
    }
  }

  const handleCopyEdit = async () => {
    if (!editUrl) return
    const ok = await copyText(editUrl)
    if (ok) {
      flashCopied('edit')
      toast('Private edit link copied. Keep it to yourself.', 'success')
    } else {
      toast("Couldn't copy automatically. Select the link and copy it.", 'error')
    }
  }

  const handleShare = async () => {
    if (!shareUrl) return
    try {
      await navigator.share({
        title: `A little world for ${recipientName || 'you'}`,
        text: 'I made something for you.',
        url: shareUrl,
      })
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
      const ok = await copyText(shareUrl)
      if (ok) {
        flashCopied('share')
        toast('Sharing is not available here, so the link was copied instead.', 'success')
      }
    }
  }

  return (
    <Modal open={open} onClose={onClose} labelledBy="share-title" className="max-w-[560px]">
      {result ? (
        <>
          <p className="eyebrow text-[var(--accent)]">Ready to send</p>
          <h2
            id="share-title"
            className="mt-2 pr-10 font-serif text-[clamp(2.2rem,5vw,2.8rem)] font-medium leading-[0.98] tracking-[-0.025em] text-ink"
          >
            Your little world is <em className="font-normal italic text-[var(--accent)]">ready.</em>
          </h2>
          <p className="mt-3 max-w-[30rem] text-sm leading-relaxed text-ink/60">
            Send this link to {recipientName.trim() || 'your person'}. It opens the whole experience from the cover
            {result.mode === 'cloud' ? ', on any phone or computer' : ''}.
          </p>

          <div className="mt-6">
            <label htmlFor="share-link" className="field-label">
              Your share link
            </label>
            <div className="flex gap-2">
              <input
                id="share-link"
                readOnly
                value={shareUrl}
                onFocus={(event) => event.currentTarget.select()}
                className="field min-w-0 flex-1 text-sm"
              />
              <button
                type="button"
                onClick={() => void handleCopyShare()}
                className="btn btn-primary btn-sm flex-none px-4"
                aria-label="Copy share link"
              >
                {copied === 'share' ? (
                  <Check size={14} strokeWidth={1.8} aria-hidden="true" />
                ) : (
                  <Copy size={14} strokeWidth={1.6} aria-hidden="true" />
                )}
                <span className="hidden sm:inline">{copied === 'share' ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>

          {result.passwordProtected ? (
            <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-ink/55">
              <Lock size={13} strokeWidth={1.6} className="mt-0.5 flex-none text-[var(--accent)]" aria-hidden="true" />
              This gift is password protected. Send the password separately, not in the same message as the link.
            </p>
          ) : null}

          {result.mode === 'local' ? (
            <div className="mt-4 rounded-[3px] border border-[#b08968]/30 bg-[#f4e9da] px-4 py-3 text-xs leading-relaxed text-ink/65">
              <p className="font-medium text-ink/80">Saved in this browser only.</p>
              <p className="mt-1">
                This link works right now on this device. To open it on their phone, connect Supabase, run the SQL file
                in <code className="rounded bg-black/[0.05] px-1 py-0.5 text-[11px]">supabase/schema.sql</code>, add
                your Supabase keys, then save again.
              </p>
            </div>
          ) : (
            <p className="mt-3 text-xs leading-relaxed text-ink/45">
              Saved to Supabase. Photos and audio are stored in your project&apos;s{' '}
              <code className="rounded bg-black/[0.05] px-1 py-0.5 text-[11px]">gift-media</code> bucket.
            </p>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-2">
            <a href={shareUrl} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm">
              <ExternalLink size={13} strokeWidth={1.6} aria-hidden="true" />
              Open gift
            </a>
            {canShare ? (
              <button type="button" onClick={() => void handleShare()} className="btn btn-secondary btn-sm">
                <Share2 size={13} strokeWidth={1.6} aria-hidden="true" />
                Share
              </button>
            ) : null}
            <button type="button" onClick={() => void handleCopyEdit()} className="btn btn-ghost btn-sm">
              {copied === 'edit' ? (
                <Check size={13} strokeWidth={1.8} aria-hidden="true" />
              ) : (
                <KeyRound size={13} strokeWidth={1.6} aria-hidden="true" />
              )}
              {copied === 'edit' ? 'Edit link copied' : 'Copy private edit link'}
            </button>
          </div>

          <p className="mt-4 text-[11px] leading-relaxed text-ink/40">
            The edit link lets you change names, words, photos, music and the password later. Anyone with it can edit,
            so keep it somewhere safe.
          </p>

          <button
            type="button"
            onClick={onClose}
            className="btn btn-primary mt-6 w-full"
          >
            Done
          </button>
        </>
      ) : null}
    </Modal>
  )
}
