import { motion } from 'framer-motion'
import { List, RotateCcw, X } from 'lucide-react'
import { displayName, truncate } from '../../lib/utils'
import { WaxSeal } from '../ui/Ornaments'
import { MusicToggle, type MusicControl } from './MusicToggle'

interface ExperienceHeaderProps {
  recipientName: string
  /** 0 = chapter 02, 1 = chapter 03, ... 4 = chapter 06. */
  chapterIndex: number
  onOpenMenu: () => void
  onReplay: () => void
  music: MusicControl | null
  onExitPreview?: () => void
}

export function ExperienceHeader({
  recipientName,
  chapterIndex,
  onOpenMenu,
  onReplay,
  music,
  onExitPreview,
}: ExperienceHeaderProps) {
  const chapterNumber = String(chapterIndex + 2).padStart(2, '0')
  const progress = ((chapterIndex + 1) / 5) * 100
  const recipient = truncate(displayName(recipientName, 'you'), 24)

  return (
    <header className="fixed inset-x-0 top-0 z-40 bg-ivory">
      <div className="mx-auto flex h-16 w-full max-w-[1280px] items-center justify-between gap-2 px-4 sm:px-8">
        <button
          type="button"
          onClick={onOpenMenu}
          className="flex min-w-0 items-center gap-2.5 rounded-full text-left sm:gap-3"
          aria-label="Open contents"
        >
          <WaxSeal size="sm" />
          <span className="min-w-0 leading-tight">
            <span className="hidden text-[9px] font-medium uppercase tracking-[0.22em] text-ink/45 sm:block">
              A little world for
            </span>
            <span className="block max-w-[5.6rem] truncate font-serif text-[17px] italic leading-tight text-ink/85 sm:max-w-[12rem] sm:text-lg">
              {recipient}
            </span>
          </span>
        </button>

        <div className="flex flex-none items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="Open contents"
            className="inline-flex h-10 items-center gap-2 rounded-full px-3 text-ink/65 transition-colors hover:bg-ink/[0.045] hover:text-ink"
          >
            <List size={17} strokeWidth={1.5} aria-hidden="true" />
            <span className="hidden text-[10px] font-medium uppercase tracking-[0.18em] md:inline">Contents</span>
            <span className="hidden font-serif text-sm italic text-ink/45 sm:inline">
              {chapterNumber} / 06
            </span>
          </button>
          {music ? <MusicToggle {...music} /> : null}
          {onExitPreview ? (
            <button
              type="button"
              onClick={onExitPreview}
              aria-label="Exit preview and go back to the studio"
              title="Exit preview"
              className="hidden h-10 w-10 flex-none items-center justify-center rounded-full border border-ink/12 text-ink/65 transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] sm:inline-flex"
            >
              <X size={15} strokeWidth={1.6} aria-hidden="true" />
            </button>
          ) : null}
          <button
            type="button"
            onClick={onReplay}
            aria-label="Replay from the beginning"
            title="Replay from the beginning"
            className="inline-flex h-10 w-10 flex-none items-center justify-center rounded-full border border-ink/12 text-ink/65 transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            <RotateCcw size={15} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="h-px w-full bg-ink/[0.07]">
        <motion.div
          className="h-full bg-[var(--accent)]"
          initial={false}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
    </header>
  )
}
