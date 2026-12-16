import { AnimatePresence, motion, useReducedMotion, type Variants } from 'framer-motion'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { cn } from '../../../lib/utils'

interface WishYouKnewProps {
  messages: string[]
  onContinue: () => void
}

export function WishYouKnew({ messages, onContinue }: WishYouKnewProps) {
  const reduceMotion = useReducedMotion()
  const [index, setIndex] = useState(0)
  const [direction, setDirection] = useState(1)
  const total = messages.length
  const isLast = index === total - 1

  const goTo = (next: number) => {
    if (next < 0 || next >= total || next === index) return
    setDirection(next > index ? 1 : -1)
    setIndex(next)
  }

  const next = () => goTo(index + 1)
  const previous = () => goTo(index - 1)

  const variants: Variants = {
    enter: (dir: number) => ({ opacity: 0, y: dir > 0 ? 22 : -14 }),
    center: {
      opacity: 1,
      y: 0,
      transition: { duration: reduceMotion ? 0.15 : 0.55, ease: [0.22, 1, 0.36, 1] },
    },
    exit: (dir: number) => ({
      opacity: 0,
      y: dir > 0 ? -14 : 14,
      transition: { duration: reduceMotion ? 0.1 : 0.28, ease: 'easeIn' },
    }),
  }

  return (
    <section
      className="mx-auto flex min-h-[calc(100svh-4rem)] w-full max-w-[1000px] flex-col px-5 pb-8 pt-10 sm:px-8 sm:pb-10 sm:pt-14"
      aria-labelledby="wish-title"
    >
      <header className="mx-auto max-w-[840px] text-center">
        <p className="eyebrow text-[var(--accent)]">Chapter 02 · Things I wish you knew</p>
        <h1
          id="wish-title"
          className="mt-4 font-serif text-[clamp(2.7rem,6vw,4.7rem)] font-medium leading-[0.95] tracking-[-0.028em] text-ink"
        >
          Things I wish <em className="font-normal italic text-[var(--accent)]">you</em> knew
        </h1>
        <p className="mt-3.5 text-[14px] leading-relaxed text-ink/55">
          Not the big speeches. Just the things I mean.
        </p>
      </header>

      <div className="flex flex-1 items-center justify-center py-7 sm:py-9">
        <button
          type="button"
          onClick={next}
          disabled={isLast}
          aria-label={isLast ? 'Last message in this chapter' : 'Reveal the next message'}
          className="group flex w-full max-w-[900px] flex-col items-center rounded-[4px] px-1 py-5 text-center outline-offset-8 disabled:cursor-default sm:px-6 sm:py-8"
        >
          <span className="eyebrow flex items-center gap-3 text-[9px] text-ink/40">
            <span className="text-[var(--accent)]">{String(index + 1).padStart(2, '0')}</span>
            <span className="h-px w-8 bg-ink/20" aria-hidden="true" />
            <span>{String(total).padStart(2, '0')}</span>
          </span>

          <span
            className="mt-7 block min-h-[15.5rem] w-full sm:mt-8 sm:min-h-[14rem]"
            aria-live="polite"
          >
            <AnimatePresence mode="wait" custom={direction} initial={false}>
              <motion.span
                key={index}
                custom={direction}
                variants={variants}
                initial="enter"
                animate="center"
                exit="exit"
                className="block break-words font-serif text-[clamp(1.85rem,4.4vw,3.45rem)] font-medium leading-[1.16] tracking-[-0.018em] text-ink [text-wrap:balance]"
              >
                {messages[index]}
              </motion.span>
            </AnimatePresence>
          </span>

          <span
            className={cn(
              'mt-6 text-[9.5px] font-medium uppercase tracking-[0.22em] transition-colors sm:mt-8',
              isLast ? 'invisible' : 'text-ink/35 group-hover:text-[var(--accent)]',
            )}
            aria-hidden={isLast}
          >
            Tap the message for the next one
          </span>
        </button>
      </div>

      <footer className="flex items-center justify-between gap-3 border-t border-ink/10 pt-5">
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2.5">
          <button
            type="button"
            onClick={previous}
            disabled={index === 0}
            aria-label="Previous message"
            className="icon-button mr-1 h-9 w-9 sm:mr-2"
          >
            <ArrowLeft size={15} strokeWidth={1.5} aria-hidden="true" />
          </button>
          {messages.map((_, dotIndex) => (
            <button
              key={dotIndex}
              type="button"
              onClick={() => goTo(dotIndex)}
              aria-label={`Go to message ${dotIndex + 1}`}
              aria-current={dotIndex === index ? 'true' : undefined}
              className={cn(
                'h-1.5 rounded-full transition-all duration-300',
                dotIndex === index
                  ? 'w-6 bg-[var(--accent)]'
                  : 'w-1.5 bg-ink/20 hover:bg-ink/40',
              )}
            />
          ))}
        </div>

        {isLast ? (
          <button type="button" onClick={onContinue} className="btn btn-primary group btn-sm sm:px-6">
            <span>Even on hard days</span>
            <ArrowRight
              size={14}
              strokeWidth={1.6}
              className="transition-transform duration-300 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </button>
        ) : (
          <button type="button" onClick={next} className="btn btn-secondary btn-sm sm:px-6">
            <span>Next message</span>
            <ArrowRight size={14} strokeWidth={1.6} aria-hidden="true" />
          </button>
        )}
      </footer>
    </section>
  )
}
