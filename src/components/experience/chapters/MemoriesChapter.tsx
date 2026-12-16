import { motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useState } from 'react'
import type { MemoriesContent } from '../../../types/gift'
import { cn, formatMemoryDate } from '../../../lib/utils'
import { Sprig } from '../../ui/Ornaments'
import { MemoryLightbox } from './MemoryLightbox'

interface MemoriesChapterProps {
  memories: MemoriesContent
  onBack: () => void
  onContinue: () => void
}

const ROTATIONS = [-2.2, 1.6, -1.2, 2.0]
const ASPECTS = ['aspect-[4/5]', 'aspect-[1/1]', 'aspect-[4/5]', 'aspect-[4/3]']

export function MemoriesChapter({ memories, onBack, onContinue }: MemoriesChapterProps) {
  const reduceMotion = useReducedMotion()
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const photos = memories.photos

  return (
    <section
      className="mx-auto w-full max-w-[1160px] px-5 pb-14 pt-10 sm:px-8 sm:pb-20 sm:pt-16"
      aria-labelledby="memories-title"
    >
      <header className="mx-auto max-w-[780px] text-center">
        <p className="eyebrow text-[var(--accent)]">Chapter 04 · Our little memories</p>
        <h1
          id="memories-title"
          className="mt-4 font-serif text-[clamp(2.8rem,6.4vw,5.2rem)] font-medium leading-[0.95] tracking-[-0.03em] text-ink"
        >
          Our little <em className="font-normal italic text-[var(--accent)]">memories</em>
        </h1>
        {photos.length > 0 && memories.intro.trim() ? (
          <p className="mx-auto mt-5 max-w-[33rem] text-[15px] leading-[1.75] text-ink/60">
            {memories.intro}
          </p>
        ) : null}
      </header>

      {photos.length === 0 ? (
        <motion.div
          className="mx-auto mt-10 flex max-w-[560px] flex-col items-center text-center sm:mt-14"
          initial={reduceMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0.15 : 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="relative w-[210px] -rotate-3 bg-[#fffdf9] p-3 pb-12 shadow-[0_26px_60px_-34px_rgba(48,28,22,0.5)] ring-1 ring-ink/[0.06] sm:w-[240px]">
            <span
              aria-hidden="true"
              className="absolute -top-2.5 left-1/2 h-5 w-20 -translate-x-1/2 rotate-2 bg-blush/70 sm:h-6 sm:w-24"
            />
            <div className="flex aspect-[4/5] items-center justify-center border border-dashed border-ink/15 bg-[#f3eadf]">
              <Sprig className="h-20 w-14 text-[var(--accent)]/40" />
            </div>
            <p className="absolute inset-x-0 bottom-3 font-hand text-2xl text-ink/55">to be continued...</p>
          </div>
          <h2 className="mt-10 font-serif text-[clamp(1.9rem,4vw,2.5rem)] leading-tight tracking-[-0.015em] text-ink">
            {memories.emptyTitle}
          </h2>
          <p className="mt-3 max-w-[27rem] text-[15px] leading-[1.75] text-ink/55">{memories.emptyText}</p>
        </motion.div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-12 sm:mt-14 sm:grid-cols-2 sm:gap-x-5 sm:gap-y-14 lg:grid-cols-12 lg:gap-x-10 lg:gap-y-16">
          {photos.map((photo, index) => (
            <motion.article
              key={photo.id}
              initial={reduceMotion ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{
                duration: reduceMotion ? 0.15 : 0.7,
                delay: reduceMotion ? 0 : (index % 2) * 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
              className={cn(
                'relative',
                index % 2 === 0 ? 'lg:col-span-6 lg:col-start-1' : 'lg:col-span-6 lg:col-start-7',
                index % 4 === 1 && 'lg:mt-14',
                index % 4 === 2 && 'sm:mt-3 lg:mt-0',
              )}
            >
              <div
                className="mx-auto w-full max-w-[500px]"
                style={{ transform: `rotate(${ROTATIONS[index % ROTATIONS.length]}deg)` }}
              >
                <button
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  aria-label={`Open photo: ${photo.title || 'a memory'}${photo.date ? `, ${formatMemoryDate(photo.date)}` : ''}`}
                  className="group block w-full text-left"
                >
                  <div className="relative bg-[#fffdf9] p-3 pb-5 shadow-[0_24px_60px_-34px_rgba(48,28,22,0.5)] ring-1 ring-ink/[0.06] transition-shadow duration-500 group-hover:shadow-[0_32px_72px_-32px_rgba(48,28,22,0.56)] sm:p-4 sm:pb-6">
                    <span
                      aria-hidden="true"
                      className="absolute -top-2.5 left-1/2 z-10 h-5 w-20 -translate-x-1/2 -rotate-2 bg-blush/70 shadow-[0_1px_2px_rgba(60,35,28,0.08)] sm:h-6 sm:w-24"
                    />
                    <div className={cn('overflow-hidden bg-[#eadfd2]', ASPECTS[index % ASPECTS.length])}>
                      <img
                        src={photo.src}
                        alt={photo.title || photo.caption || 'A memory'}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full cursor-zoom-in object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.035]"
                      />
                    </div>
                    <div className="px-1 pt-5 sm:px-2">
                      {photo.date ? (
                        <p className="eyebrow text-[9px] text-ink/40">{formatMemoryDate(photo.date)}</p>
                      ) : null}
                      {photo.title ? (
                        <h3
                          className={cn(
                            'font-serif text-[1.7rem] font-medium leading-tight tracking-[-0.015em] text-ink sm:text-[2rem]',
                            photo.date && 'mt-1.5',
                          )}
                        >
                          {photo.title}
                        </h3>
                      ) : null}
                      {photo.caption ? (
                        <p
                          className={cn(
                            'font-hand text-[1.5rem] leading-snug text-[var(--accent)]',
                            (photo.title || photo.date) && 'mt-1.5',
                          )}
                        >
                          {photo.caption}
                        </p>
                      ) : null}
                      {photo.description ? (
                        <p className="mt-3 text-[13.5px] leading-[1.7] text-ink/60">{photo.description}</p>
                      ) : null}
                    </div>
                  </div>
                </button>
              </div>
            </motion.article>
          ))}
        </div>
      )}

      <footer className="mt-14 flex items-center justify-between gap-4 border-t border-ink/10 pt-6 sm:mt-20">
        <button type="button" onClick={onBack} className="btn btn-ghost btn-sm">
          <ArrowLeft size={14} strokeWidth={1.6} aria-hidden="true" />
          <span>Back</span>
        </button>
        <button type="button" onClick={onContinue} className="btn btn-primary group">
          <span>A letter for you</span>
          <ArrowRight
            size={14}
            strokeWidth={1.6}
            className="transition-transform duration-300 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </button>
      </footer>

      <MemoryLightbox
        photos={photos}
        activeIndex={activeIndex}
        onChange={setActiveIndex}
        onClose={() => setActiveIndex(null)}
      />
    </section>
  )
}
