import { AnimatePresence, motion, useReducedMotion, type Variants } from 'framer-motion'
import { ArrowLeft, ArrowRight, List, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { CARD_MESSAGES, CARD_COUNT } from '../../../constants/cards'
import { cn } from '../../../lib/utils'
import { MusicToggle, type MusicControl } from '../MusicToggle'

interface RememberCardsProps {
  onOpenMenu: () => void
  onReplay: () => void
  onBackToChapters: () => void
  music: MusicControl | null
  onExitPreview?: () => void
}

interface CardCustom {
  direction: number
  final: boolean
}

export function RememberCards({ onOpenMenu, onReplay, onBackToChapters, music, onExitPreview }: RememberCardsProps) {
  const reduceMotion = useReducedMotion()
  const [index, setIndex] = useState(0)
  const [direction, setDirection] = useState(1)
  const ignoreClickRef = useRef(false)
  const touchStartRef = useRef<{ x: number; y: number } | null>(null)

  const isFinal = index === CARD_COUNT - 1
  const card = CARD_MESSAGES[index]

  const goNext = () => {
    if (index >= CARD_COUNT - 1) return
    setDirection(1)
    setIndex(index + 1)
  }

  const goPrev = () => {
    if (index <= 0) return
    setDirection(-1)
    setIndex(index - 1)
  }

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') {
        if (index < CARD_COUNT - 1) {
          event.preventDefault()
          setDirection(1)
          setIndex(index + 1)
        }
      } else if (event.key === 'ArrowLeft') {
        if (index > 0) {
          event.preventDefault()
          setDirection(-1)
          setIndex(index - 1)
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [index])

  const handleCardClick = () => {
    if (ignoreClickRef.current) {
      ignoreClickRef.current = false
      return
    }
    goNext()
  }

  const handleTouchStart = (event: React.TouchEvent<HTMLButtonElement>) => {
    const touch = event.changedTouches[0]
    touchStartRef.current = { x: touch.clientX, y: touch.clientY }
  }

  const handleTouchEnd = (event: React.TouchEvent<HTMLButtonElement>) => {
    const start = touchStartRef.current
    touchStartRef.current = null
    if (!start) return
    const touch = event.changedTouches[0]
    const dx = touch.clientX - start.x
    const dy = touch.clientY - start.y
    if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      // Stop the click that follows a swipe from advancing a second time.
      ignoreClickRef.current = true
      window.setTimeout(() => {
        ignoreClickRef.current = false
      }, 420)
      if (dx < 0) goNext()
      else goPrev()
    }
  }

  const custom: CardCustom = { direction, final: isFinal }

  const variants: Variants = {
    enter: (value: CardCustom) => ({
      opacity: 0,
      y: value.direction > 0 ? (value.final ? 28 : 18) : -14,
    }),
    center: (value: CardCustom) => ({
      opacity: 1,
      y: 0,
      transition: {
        duration: reduceMotion ? 0.15 : value.final ? 1.2 : 0.55,
        delay: value.final && !reduceMotion ? 0.12 : 0,
        ease: [0.22, 1, 0.36, 1],
      },
    }),
    exit: (value: CardCustom) => ({
      opacity: 0,
      y: value.direction > 0 ? -14 : 14,
      transition: { duration: reduceMotion ? 0.1 : 0.28, ease: 'easeIn' },
    }),
  }

  return (
    <section
      className="relative flex min-h-[100svh] w-full flex-col overflow-x-hidden bg-[#FDFCF9] text-black"
      aria-label="The words I want you to remember"
    >
      {/* Quiet top bar: contents, seven-part progress, optional music */}
      <div className="relative z-20 mx-auto grid w-full max-w-[1280px] grid-cols-[1fr_auto_1fr] items-center gap-2 px-4 pb-1 pt-4 sm:px-8 sm:pt-6">
        <div className="flex items-center justify-self-start">
          <button
            type="button"
            onClick={onOpenMenu}
            className="inline-flex h-10 items-center gap-2 rounded-full px-2.5 text-black/50 transition-colors hover:bg-black/[0.05] hover:text-black sm:px-3"
          >
            <List size={17} strokeWidth={1.5} aria-hidden="true" />
            <span className="text-[10px] font-medium uppercase tracking-[0.2em]">Contents</span>
          </button>
          {onExitPreview ? (
            <button
              type="button"
              onClick={onExitPreview}
              aria-label="Exit preview and go back to the studio"
              title="Exit preview"
              className="hidden h-10 w-10 items-center justify-center rounded-full text-black/45 transition-colors hover:bg-black/[0.05] hover:text-black sm:inline-flex"
            >
              <X size={15} strokeWidth={1.6} aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <div
          className="flex items-center justify-center gap-[3px] sm:gap-1.5"
          role="progressbar"
          aria-label="Message progress"
          aria-valuemin={1}
          aria-valuemax={CARD_COUNT}
          aria-valuenow={index + 1}
          aria-valuetext={`Message ${index + 1} of ${CARD_COUNT}`}
        >
          {CARD_MESSAGES.map((_, dotIndex) => (
            <span
              key={dotIndex}
              className={cn(
                'h-[2px] rounded-full transition-all duration-500 sm:w-8',
                dotIndex < index ? 'w-4 bg-black/45' : dotIndex === index ? 'w-5 bg-black sm:w-8' : 'w-4 bg-black/10',
              )}
            />
          ))}
        </div>

        <div className="flex items-center justify-self-end">
          {music ? (
            <MusicToggle variant="icon" {...music} />
          ) : (
            <span className="inline-block h-10 w-10" aria-hidden="true" />
          )}
        </div>
      </div>

      {/* The card itself. Tapping anywhere on it reveals the next message. */}
      <button
        type="button"
        onClick={handleCardClick}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        aria-disabled={isFinal}
        className={cn(
          'relative z-10 flex w-full flex-1 flex-col items-center justify-center px-6 py-5 text-center outline-offset-[-8px] sm:px-10 sm:py-8',
          isFinal ? 'cursor-default' : 'cursor-pointer',
        )}
      >
        <span className="sr-only" role="status" aria-live="polite">
          {`Message ${index + 1} of ${CARD_COUNT}`}
        </span>
        <AnimatePresence mode="wait" initial={false} custom={custom}>
          <motion.span
            key={index}
            custom={custom}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            className={cn('block w-full', isFinal ? 'remember-final max-w-[1000px]' : 'remember-line max-w-[1120px]')}
          >
            {card}
          </motion.span>
        </AnimatePresence>
      </button>

      {/* Minimal navigation */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1280px] items-center justify-between gap-2 px-4 pb-6 pt-1 sm:px-8 sm:pb-8">
        {!isFinal ? (
          <>
            <button
              type="button"
              onClick={goPrev}
              disabled={index === 0}
              aria-label="Previous message"
              className="inline-flex h-11 flex-none items-center gap-2 rounded-full px-3 text-[10px] font-medium uppercase tracking-[0.2em] text-black/50 transition-colors hover:bg-black/[0.05] hover:text-black disabled:pointer-events-none disabled:opacity-0 sm:px-4"
            >
              <ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true" />
              <span className="hidden sm:inline">Back</span>
            </button>

            <p className="pointer-events-none hidden text-center text-[9.5px] font-medium uppercase tracking-[0.24em] text-black/35 sm:block">
              Tap anywhere to continue
            </p>

            <button
              type="button"
              onClick={goNext}
              aria-label="Next message"
              className="inline-flex h-11 flex-none items-center gap-2 rounded-full px-3 text-[10px] font-medium uppercase tracking-[0.2em] text-black/60 transition-colors hover:bg-black/[0.05] hover:text-black sm:px-4"
            >
              <span>Next</span>
              <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous message"
              className="inline-flex h-11 flex-none items-center gap-2 rounded-full px-3 text-[10px] font-medium uppercase tracking-[0.2em] text-black/45 transition-colors hover:bg-black/[0.05] hover:text-black sm:px-4"
            >
              <ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true" />
              <span className="hidden sm:inline">Back</span>
            </button>

            <motion.div
              className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 sm:gap-x-6"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduceMotion ? 0.2 : 0.7, delay: reduceMotion ? 0 : 1.25, ease: [0.22, 1, 0.36, 1] }}
            >
              <button
                type="button"
                onClick={onReplay}
                className="inline-flex h-11 items-center justify-center rounded-full bg-black px-5 text-[10px] font-medium uppercase tracking-[0.2em] text-white transition-colors hover:bg-black/80 sm:px-6"
              >
                Replay our little world
              </button>
              <button
                type="button"
                onClick={onBackToChapters}
                className="text-[10px] font-medium uppercase tracking-[0.2em] text-black/45 underline decoration-black/20 underline-offset-[6px] transition-colors hover:text-black"
              >
                Back to chapters
              </button>
            </motion.div>

            <span className="hidden w-10 flex-none sm:block" aria-hidden="true" />
          </>
        )}
      </div>
    </section>
  )
}
