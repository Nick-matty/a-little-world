import { motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { HARD_DAYS_HEADING } from '../../../constants/defaults'
import { Sprig } from '../../ui/Ornaments'

interface HardDaysProps {
  paragraphs: string[]
  closing: string
  onBack: () => void
  onContinue: () => void
}

export function HardDays({ paragraphs, closing, onBack, onContinue }: HardDaysProps) {
  const reduceMotion = useReducedMotion()

  return (
    <section
      className="mx-auto w-full max-w-[1140px] px-5 pb-14 pt-10 sm:px-8 sm:pb-20 sm:pt-16"
      aria-labelledby="hard-days-heading"
    >
      <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow text-[var(--accent)]">Chapter 03 · Through the good and bad days</p>
          <h1
            id="hard-days-heading"
            className="mt-5 font-serif text-[clamp(2.9rem,5.8vw,5rem)] font-medium leading-[0.96] tracking-[-0.03em] text-ink"
          >
            Even on the <em className="font-normal italic text-[var(--accent)]">difficult</em> days...
          </h1>
          <p className="sr-only">{HARD_DAYS_HEADING}</p>
          <Sprig className="mt-8 h-14 w-10 text-[var(--accent)]/55" />
          <p className="mt-6 max-w-[17rem] font-serif text-[1.45rem] italic leading-snug text-ink/55">
            Not because it&apos;s always easy. Because it&apos;s worth it.
          </p>
        </div>

        <div className="lg:pt-2">
          <div className="space-y-7 sm:space-y-8">
            {paragraphs.map((paragraph, index) => (
              <motion.p
                key={index}
                initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: reduceMotion ? 0.15 : 0.65,
                  delay: reduceMotion ? 0 : (index % 3) * 0.05,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="text-[16.5px] leading-[1.85] text-ink/80 sm:text-[17.5px]"
              >
                {paragraph}
              </motion.p>
            ))}
          </div>

          <motion.div
            className="mt-10 border-t border-ink/10 pt-8 sm:mt-12"
            initial={reduceMotion ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: reduceMotion ? 0.15 : 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="max-w-[34rem] font-serif text-[clamp(1.65rem,3.1vw,2.45rem)] italic leading-[1.25] tracking-[-0.012em] text-[var(--accent)]">
              {closing}
            </p>
          </motion.div>
        </div>
      </div>

      <footer className="mt-14 flex items-center justify-between gap-4 border-t border-ink/10 pt-6 sm:mt-16">
        <button type="button" onClick={onBack} className="btn btn-ghost btn-sm">
          <ArrowLeft size={14} strokeWidth={1.6} aria-hidden="true" />
          <span>Back</span>
        </button>
        <button type="button" onClick={onContinue} className="btn btn-primary group">
          <span>Our little memories</span>
          <ArrowRight
            size={14}
            strokeWidth={1.6}
            className="transition-transform duration-300 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </button>
      </footer>
    </section>
  )
}
