import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { displayName } from '../../lib/utils'
import { WaxSeal } from '../ui/Ornaments'

interface EnvelopeProps {
  phase: 'closed' | 'opening'
  onOpen: () => void
  recipientName: string
}

/**
 * A paper envelope built from flat shapes: a burgundy lining, a letter that
 * rises out, a folding top flap and a wax seal. No images are used.
 */
export function Envelope({ phase, onOpen, recipientName }: EnvelopeProps) {
  const reduceMotion = useReducedMotion()
  const isOpening = phase !== 'closed'
  const [flapBehind, setFlapBehind] = useState(false)

  useEffect(() => {
    if (!isOpening) {
      setFlapBehind(false)
      return
    }
    const timer = window.setTimeout(() => setFlapBehind(true), reduceMotion ? 0 : 330)
    return () => window.clearTimeout(timer)
  }, [isOpening, reduceMotion])

  const recipient = displayName(recipientName, 'you')

  return (
    <motion.button
      type="button"
      onClick={onOpen}
      disabled={isOpening}
      aria-label="Open the letter"
      className="relative mx-auto block w-full max-w-[430px] rounded-[7px] outline-offset-8 disabled:cursor-default sm:max-w-[470px]"
      whileHover={!isOpening && !reduceMotion ? { y: -5 } : undefined}
      whileTap={!isOpening && !reduceMotion ? { scale: 0.985 } : undefined}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="relative aspect-[1.5/1] w-full [perspective:1500px]">
        {/* Inside lining */}
        <div
          aria-hidden="true"
          className="absolute inset-0 overflow-hidden rounded-[7px] shadow-[0_34px_72px_-38px_rgba(48,25,20,0.6)]"
          style={{ backgroundColor: 'var(--accent, #5c1b27)' }}
        >
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-black/[0.08]" />
        </div>

        {/* The letter peeks out as the flap lifts */}
        <motion.div
          aria-hidden="true"
          className="absolute left-[6.5%] right-[6.5%] top-[8%] z-10 h-[86%] origin-bottom overflow-hidden rounded-[3px] bg-[#fffdf8] px-[8%] pt-[7%] shadow-[0_-10px_26px_-14px_rgba(40,20,15,0.3)]"
          initial={false}
          animate={isOpening ? { y: -104, opacity: 1 } : { y: 44, opacity: 0 }}
          transition={
            reduceMotion
              ? { duration: 0.2 }
              : {
                  y: { duration: 0.9, delay: isOpening ? 0.32 : 0, ease: [0.22, 1, 0.36, 1] },
                  opacity: { duration: 0.3, delay: isOpening ? 0.32 : 0 },
                }
          }
        >
          <div className="flex h-full flex-col">
            <p className="font-hand text-[clamp(1.3rem,4vw,1.9rem)] leading-none text-[var(--accent)]">
              for {recipient},
            </p>
            <div className="mt-4 space-y-2.5">
              <span className="block h-px w-[86%] bg-ink/10" />
              <span className="block h-px w-[72%] bg-ink/10" />
              <span className="block h-px w-[80%] bg-ink/10" />
              <span className="block h-px w-[48%] bg-ink/10" />
            </div>
          </div>
        </motion.div>

        {/* Top flap, hinged at its top edge */}
        <motion.div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[62%] origin-top [transform-style:preserve-3d]"
          style={{ zIndex: flapBehind ? 5 : 30 }}
          initial={false}
          animate={{ rotateX: isOpening ? 180 : 0 }}
          transition={
            reduceMotion
              ? { duration: 0.2 }
              : { duration: 0.8, ease: [0.3, 0.9, 0.3, 1], delay: isOpening ? 0.05 : 0 }
          }
        >
          <div
            className="absolute inset-0 bg-[#f0e2d2] [backface-visibility:hidden]"
            style={{
              clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
              filter: 'drop-shadow(0 2px 2px rgba(55, 28, 22, 0.12))',
            }}
          />
          <div
            className="absolute inset-0 [backface-visibility:hidden] [transform:rotateX(180deg)]"
            style={{
              clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
              backgroundColor: 'var(--accent, #5c1b27)',
            }}
          />
        </motion.div>

        {/* Front pocket and fold lines */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-20 rounded-b-[7px]"
          style={{ filter: 'drop-shadow(0 -2px 4px rgba(55, 28, 22, 0.1))' }}
        >
          <svg viewBox="0 0 450 300" preserveAspectRatio="none" className="h-full w-full">
            <path
              d="M0 46 L225 176 L450 46 L450 293 Q450 300 443 300 L7 300 Q0 300 0 293 Z"
              fill="#f8eee2"
            />
            <path d="M0 46 L225 176 L450 46" fill="none" stroke="#d6c0ab" strokeWidth="1.1" strokeOpacity=".85" />
            <path d="M0 299 L225 176 L450 299" fill="none" stroke="#d8c4b0" strokeWidth="1" strokeOpacity=".7" />
            <path d="M0 46 L0 299" stroke="#e8d8c7" strokeWidth="1" />
            <path d="M450 46 L450 299" stroke="#e8d8c7" strokeWidth="1" />
          </svg>
        </div>

        {/* Wax seal */}
        <motion.div
          aria-hidden="true"
          className="absolute left-1/2 top-[56%] z-40 -translate-x-1/2 -translate-y-1/2"
          initial={false}
          animate={isOpening ? { opacity: 0, scale: 0.65, rotate: -18 } : { opacity: 1, scale: 1, rotate: 6 }}
          transition={{ duration: reduceMotion ? 0.1 : 0.32, ease: 'easeIn' }}
        >
          <WaxSeal size="xl" className="shadow-[0_14px_26px_-10px_rgba(40,18,14,0.65)]" />
        </motion.div>
      </div>
    </motion.button>
  )
}
