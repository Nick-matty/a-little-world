import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, RotateCcw, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { CHAPTERS } from '../../constants/defaults'
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock'
import { cn } from '../../lib/utils'
import { MusicToggle, type MusicControl } from './MusicToggle'

interface ChapterMenuProps {
  open: boolean
  onClose: () => void
  /** 0 = cover, 1 = chapter 02, ... 5 = chapter 06. */
  currentChapter: number
  onGoCover: () => void
  onGoChapter: (index: number) => void
  onReplay: () => void
  music: MusicControl | null
  onExitPreview?: () => void
}

export function ChapterMenu({
  open,
  onClose,
  currentChapter,
  onGoCover,
  onGoChapter,
  onReplay,
  music,
  onExitPreview,
}: ChapterMenuProps) {
  const closeRef = useRef<HTMLButtonElement>(null)
  useBodyScrollLock(open)

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    const timer = window.setTimeout(() => closeRef.current?.focus(), 80)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.clearTimeout(timer)
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-50 flex justify-end bg-ink/35"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
        >
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="contents-title"
            className="flex h-[100dvh] w-full max-w-[440px] flex-col overflow-y-auto bg-cream px-6 pb-7 pt-6 shadow-[-30px_0_80px_-40px_rgba(27,22,19,0.5)] sm:px-10 sm:pb-9 sm:pt-8"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="eyebrow text-ink/45">Contents</p>
                <h2 id="contents-title" className="mt-2 font-serif text-[2rem] leading-none tracking-[-0.02em] text-ink">
                  A little world, <em className="italic text-[var(--accent)]">in six parts.</em>
                </h2>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label="Close contents"
                className="inline-flex h-10 w-10 flex-none items-center justify-center rounded-full border border-ink/12 text-ink/60 transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <X size={17} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>

            <ol className="mt-7">
              {CHAPTERS.map((chapter, index) => {
                const isActive = index === currentChapter
                return (
                  <li key={chapter.id} className="border-b border-ink/10">
                    <button
                      type="button"
                      onClick={() => {
                        if (index === 0) onGoCover()
                        else onGoChapter(index - 1)
                        onClose()
                      }}
                      className="group flex w-full items-center gap-4 py-4 text-left"
                      aria-current={isActive ? 'page' : undefined}
                    >
                      <span
                        className={cn(
                          'w-6 flex-none font-serif text-sm italic',
                          isActive ? 'text-[var(--accent)]' : 'text-ink/35',
                        )}
                      >
                        {chapter.number}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span
                          className={cn(
                            'block font-serif text-[1.35rem] leading-tight transition-colors sm:text-[1.5rem]',
                            isActive
                              ? 'italic text-[var(--accent)]'
                              : 'text-ink/85 group-hover:text-[var(--accent)]',
                          )}
                        >
                          {chapter.title}
                        </span>
                        <span className="mt-0.5 block text-[11px] tracking-[0.04em] text-ink/45">{chapter.note}</span>
                      </span>
                      {isActive ? (
                        <span className="flex flex-none items-center gap-2 text-[9px] font-medium uppercase tracking-[0.2em] text-[var(--accent)]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" aria-hidden="true" />
                          Here
                        </span>
                      ) : (
                        <ArrowUpRight
                          size={16}
                          strokeWidth={1.4}
                          className="flex-none text-ink/25 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--accent)]"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  </li>
                )
              })}
            </ol>

            <div className="mt-auto flex flex-wrap items-center gap-2 pt-7">
              <button type="button" onClick={onReplay} className="btn btn-secondary btn-sm">
                <RotateCcw size={13} strokeWidth={1.6} aria-hidden="true" />
                Start again
              </button>
              {music ? <MusicToggle {...music} /> : null}
              {onExitPreview ? (
                <button type="button" onClick={onExitPreview} className="btn btn-ghost btn-sm">
                  <X size={13} strokeWidth={1.6} aria-hidden="true" />
                  Exit preview
                </button>
              ) : null}
            </div>
          </motion.aside>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
