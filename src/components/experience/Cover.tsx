import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, X } from 'lucide-react'
import { OPENING_TITLE } from '../../constants/defaults'
import type { GiftContent } from '../../types/gift'
import { displayName, truncate } from '../../lib/utils'
import { Sprig, WaxSeal } from '../ui/Ornaments'
import { MusicToggle, type MusicControl } from './MusicToggle'

interface CoverProps {
  content: GiftContent
  onOpen: () => void
  music: MusicControl | null
  onExitPreview?: () => void
}

function OpeningTitle({ title }: { title: string }) {
  const trimmed = title.trim()
  if (trimmed === OPENING_TITLE) {
    return (
      <>
        <span className="block">I made something</span>{' '}
        <em className="block font-normal italic text-[var(--accent)]">for you.</em>
      </>
    )
  }
  return <span className="block [text-wrap:balance]">{trimmed}</span>
}

export function Cover({ content, onOpen, music, onExitPreview }: CoverProps) {
  const reduceMotion = useReducedMotion()
  const recipient = displayName(content.recipientName, 'you')
  const sender = displayName(content.senderName, 'me')
  const title = content.opening.title.trim() || OPENING_TITLE
  const isDefaultTitle = title === OPENING_TITLE

  return (
    <motion.section
      className="relative flex min-h-[100svh] w-full flex-col overflow-hidden bg-ivory"
      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -18, scale: 0.992 }}
      transition={{ duration: reduceMotion ? 0.2 : 0.65, ease: [0.22, 1, 0.36, 1] }}
    >
      <header className="relative z-20 mx-auto flex w-full max-w-[1280px] items-center justify-between gap-4 px-5 pt-6 sm:px-10 sm:pt-8">
        <div className="flex min-w-0 items-center gap-3">
          <WaxSeal size="sm" />
          <p className="hidden text-[10px] font-medium uppercase tracking-[0.26em] text-ink/55 sm:block">
            A little world, made for you
          </p>
        </div>
        <div className="flex flex-none items-center gap-2">
          {music ? <MusicToggle {...music} /> : null}
          {onExitPreview ? (
            <button
              type="button"
              onClick={onExitPreview}
              aria-label="Exit preview and go back to the studio"
              className="inline-flex h-10 items-center gap-2 rounded-full border border-ink/12 px-3.5 text-[10px] font-medium uppercase tracking-[0.18em] text-ink/60 transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              <X size={14} strokeWidth={1.6} aria-hidden="true" />
              <span className="hidden sm:inline">Exit preview</span>
            </button>
          ) : null}
        </div>
      </header>

      <main className="cover-main relative z-10 mx-auto flex w-full max-w-[1180px] flex-1 flex-col items-center px-5 pb-7 sm:px-8">
        <div className="cover-content relative flex w-full flex-1 flex-col items-center justify-center py-9 sm:py-12">
          <div
            aria-hidden="true"
            className="cover-arch pointer-events-none absolute left-1/2 top-1/2 h-[min(73svh,680px)] min-h-[440px] w-[min(88vw,560px)] -translate-x-1/2 -translate-y-[49%] rounded-t-full rounded-b-[2.75rem] border border-[var(--accent)]/15 bg-blush/35"
          />
          <div
            aria-hidden="true"
            className="cover-arch-inner pointer-events-none absolute left-1/2 top-1/2 hidden h-[min(68svh,632px)] min-h-[400px] w-[min(82vw,520px)] -translate-x-1/2 -translate-y-[48%] rounded-t-full rounded-b-[2.25rem] border border-[var(--accent)]/10 sm:block"
          />

          <div className="relative z-10 flex w-full flex-col items-center text-center">
            <motion.p
              className="font-hand text-[1.65rem] leading-none text-[var(--accent)] sm:text-[1.9rem]"
              initial={reduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            >
              for {recipient},
            </motion.p>

            <motion.div
              initial={reduceMotion ? false : { opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            >
              <Sprig className="cover-sprig mt-5 h-11 w-8 text-[var(--accent)]/65 sm:mt-6" />
            </motion.div>

            <motion.h1
              className={[
                'cover-title mt-5 font-serif font-medium leading-[0.88] tracking-[-0.035em] text-ink',
                isDefaultTitle
                  ? 'text-[clamp(3.55rem,11vw,8.6rem)]'
                  : 'text-[clamp(2.9rem,8.4vw,6.6rem)] [text-wrap:balance]',
              ].join(' ')}
              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
            >
              <OpeningTitle title={title} />
            </motion.h1>

            <motion.p
              className="cover-note mt-7 max-w-[29rem] text-[15px] leading-[1.75] text-ink/65 sm:mt-8 sm:text-[16.5px]"
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              {content.opening.subtitle.trim()}
            </motion.p>

            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.52, ease: [0.22, 1, 0.36, 1] }}
            >
              <button type="button" onClick={onOpen} className="btn btn-primary cover-cta group mt-9 px-7 py-4 sm:mt-10">
                <span>{content.opening.buttonLabel.trim()}</span>
                <ArrowRight
                  size={15}
                  strokeWidth={1.6}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </button>
            </motion.div>
          </div>

          <div className="absolute bottom-[6%] right-[2%] z-20 hidden rotate-[9deg] sm:block lg:right-[7%]">
            <WaxSeal size="lg" />
          </div>
        </div>

        <footer className="cover-footer relative z-10 flex w-full flex-col-reverse items-center justify-between gap-2 pb-1 text-center sm:flex-row sm:items-end sm:text-left">
          <p className="font-serif text-[17px] italic text-ink/50">
            Made with love, <span className="text-ink/80">{truncate(sender, 32)}</span>
          </p>
          <p className="font-hand text-xl text-ink/45">take your time.</p>
        </footer>
      </main>
    </motion.section>
  )
}
