import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { LetterContent } from '../../../types/gift'
import { displayName } from '../../../lib/utils'
import { Sprig } from '../../ui/Ornaments'
import { Envelope } from '../Envelope'

interface LetterChapterProps {
  letter: LetterContent
  recipientName: string
  senderName: string
  onBack: () => void
  onContinue: () => void
}

type Phase = 'closed' | 'opening' | 'reading'

const OPENING_MS = 1850

export function LetterChapter({ letter, recipientName, senderName, onBack, onContinue }: LetterChapterProps) {
  const reduceMotion = useReducedMotion()
  const [phase, setPhase] = useState<Phase>('closed')
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current)
    }
  }, [])

  const openLetter = () => {
    if (phase !== 'closed') return
    if (reduceMotion) {
      setPhase('reading')
      return
    }
    setPhase('opening')
    timerRef.current = window.setTimeout(() => {
      setPhase('reading')
      timerRef.current = null
    }, OPENING_MS)
  }

  const sender = displayName(senderName, 'me')
  const signature = letter.signature.trim() || sender

  return (
    <section
      className="mx-auto flex min-h-[calc(100svh-4rem)] w-full max-w-[1000px] flex-col px-5 pb-8 pt-9 sm:px-8 sm:pb-10 sm:pt-12"
      aria-labelledby="letter-title"
    >
      <header className="text-center">
        <p className="eyebrow text-[var(--accent)]">Chapter 05 · Something I wrote for you</p>
        <h1 id="letter-title" className="sr-only">
          Something I wrote for you
        </h1>
      </header>

      <div className="flex flex-1 flex-col items-center justify-center py-7 sm:py-9">
        <AnimatePresence mode="wait" initial={false}>
          {phase !== 'reading' ? (
            <motion.div
              key="envelope-view"
              className="flex w-full flex-col items-center"
              initial={reduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -16, scale: 0.985 }}
              transition={{ duration: reduceMotion ? 0.12 : 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="w-full px-1 pt-4 sm:px-6 sm:pt-6">
                <Envelope phase={phase === 'opening' ? 'opening' : 'closed'} onOpen={openLetter} recipientName={recipientName} />
              </div>

              <div className="mt-8 flex min-h-[4.2rem] flex-col items-center text-center sm:mt-10">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.p
                    key={phase}
                    initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduceMotion ? undefined : { opacity: 0, y: -4 }}
                    transition={{ duration: reduceMotion ? 0.1 : 0.3 }}
                    className="font-hand text-[1.65rem] leading-tight text-[var(--accent)] sm:text-[1.9rem]"
                  >
                    {phase === 'opening' ? 'Just a moment...' : letter.instruction.trim()}
                  </motion.p>
                </AnimatePresence>
                <p className="mt-1.5 text-[9.5px] font-medium uppercase tracking-[0.22em] text-ink/35">
                  {phase === 'opening' ? 'opening the envelope' : 'Tap the envelope'}
                </p>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="letter-view"
              className="w-full"
              initial={reduceMotion ? { opacity: 0 } : { opacity: 1 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.article
                aria-label="A letter for you"
                className="relative mx-auto w-full max-w-[650px]"
                initial={
                  reduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, rotateX: -18, y: -18, clipPath: 'inset(0 0 100% 0)' }
                }
                animate={{ opacity: 1, rotateX: 0, y: 0, clipPath: 'inset(0 0 0% 0)' }}
                transition={{ duration: reduceMotion ? 0.2 : 0.95, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformPerspective: 1300, transformOrigin: 'top center' }}
              >
                <div className="relative border border-ink/10 bg-[#fffdf8] px-6 py-10 shadow-[0_34px_90px_-48px_rgba(55,28,22,0.5)] sm:px-14 sm:py-16">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-3 border border-[var(--accent)]/10 sm:inset-4"
                  />
                  <div className="relative">
                    <Sprig className="mx-auto mb-7 h-11 w-8 text-[var(--accent)]/55" />
                    <p className="font-hand text-[clamp(1.9rem,4vw,2.4rem)] leading-none text-[var(--accent)]">
                      {letter.salutation.trim() || 'My dearest,'}
                    </p>
                    <div className="mt-6 space-y-5 font-serif text-[1.2rem] leading-[1.68] text-ink/85 sm:text-[1.38rem] sm:leading-[1.7]">
                      {letter.paragraphs.map((paragraph, index) => (
                        <p key={index}>{paragraph}</p>
                      ))}
                    </div>
                    <div className="mt-9">
                      <p className="font-serif text-[1.1rem] italic text-ink/55">
                        {letter.closing.trim() || 'With all my love,'}
                      </p>
                      <p className="mt-1.5 font-hand text-[2.2rem] leading-tight text-[var(--accent)] sm:text-[2.55rem]">
                        {signature}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.article>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <footer className="flex items-center justify-between gap-4 border-t border-ink/10 pt-5">
        <button type="button" onClick={onBack} className="btn btn-ghost btn-sm">
          <ArrowLeft size={14} strokeWidth={1.6} aria-hidden="true" />
          <span>Back</span>
        </button>

        {phase === 'reading' ? (
          <motion.button
            type="button"
            onClick={onContinue}
            className="btn btn-primary group btn-sm sm:px-6"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0.15 : 0.5, delay: reduceMotion ? 0 : 0.5 }}
          >
            <span>The words to remember</span>
            <ArrowRight
              size={14}
              strokeWidth={1.6}
              className="transition-transform duration-300 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </motion.button>
        ) : (
          <span className="text-[9.5px] font-medium uppercase tracking-[0.2em] text-ink/35">A letter, just for you</span>
        )}
      </footer>
    </section>
  )
}
