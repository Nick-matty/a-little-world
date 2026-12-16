import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useBodyScrollLock } from '../../../hooks/useBodyScrollLock'
import type { MemoryPhoto } from '../../../types/gift'
import { formatMemoryDate } from '../../../lib/utils'

interface MemoryLightboxProps {
  photos: MemoryPhoto[]
  activeIndex: number | null
  onChange: (index: number) => void
  onClose: () => void
}

export function MemoryLightbox({ photos, activeIndex, onChange, onClose }: MemoryLightboxProps) {
  const reduceMotion = useReducedMotion()
  const closeRef = useRef<HTMLButtonElement>(null)
  const isOpen = activeIndex !== null && activeIndex >= 0 && activeIndex < photos.length
  const safeIndex = isOpen && activeIndex !== null ? activeIndex : 0
  const photo = isOpen ? photos[safeIndex] : null
  const total = photos.length

  useBodyScrollLock(isOpen)

  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      } else if (event.key === 'ArrowRight' && total > 1) {
        onChange((safeIndex + 1) % total)
      } else if (event.key === 'ArrowLeft' && total > 1) {
        onChange((safeIndex - 1 + total) % total)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    const timer = window.setTimeout(() => closeRef.current?.focus(), 80)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.clearTimeout(timer)
    }
  }, [isOpen, onClose, onChange, safeIndex, total])

  if (typeof document === 'undefined') return null

  return createPortal(
    <AnimatePresence>
      {photo ? (
        <motion.div
          key="memory-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={photo.title || 'A memory'}
          className="fixed inset-0 z-[80] flex flex-col bg-[#14100e]/[0.97] text-[#f8f2e9]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0.1 : 0.25 }}
        >
          <div className="flex flex-none items-center justify-between px-5 py-4 sm:px-8 sm:py-5">
            <p className="eyebrow text-white/45">
              {String(safeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </p>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Close photo"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/75 transition-colors hover:border-white/40 hover:bg-white/[0.06] hover:text-white"
            >
              <X size={18} strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>

          <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-y-auto px-5 py-2 sm:px-20">
            <AnimatePresence mode="wait" initial={false}>
              <motion.figure
                key={photo.id}
                initial={{ opacity: 0, scale: 0.985 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduceMotion ? 0.1 : 0.32, ease: [0.22, 1, 0.36, 1] }}
                className="mx-auto flex w-full max-w-[1040px] flex-col items-center"
              >
                <img
                  src={photo.src}
                  alt={photo.title || photo.caption || 'A memory'}
                  className="max-h-[48svh] w-auto max-w-full rounded-[2px] object-contain shadow-[0_30px_80px_-30px_rgba(0,0,0,0.8)] sm:max-h-[60svh]"
                />
                <figcaption className="mt-5 w-full max-w-[640px] pb-2 text-center">
                  {photo.date ? <p className="eyebrow text-[9.5px] text-white/40">{formatMemoryDate(photo.date)}</p> : null}
                  {photo.title ? (
                    <h2 className="mt-2 font-serif text-[clamp(1.65rem,3.2vw,2.35rem)] leading-tight tracking-[-0.015em] text-[#fffaf2]">
                      {photo.title}
                    </h2>
                  ) : null}
                  {photo.caption ? (
                    <p className="mt-1.5 font-hand text-[1.5rem] leading-snug text-blush sm:text-[1.7rem]">
                      {photo.caption}
                    </p>
                  ) : null}
                  {photo.description ? (
                    <p className="mt-3 text-[13.5px] leading-[1.7] text-white/65">{photo.description}</p>
                  ) : null}
                </figcaption>
              </motion.figure>
            </AnimatePresence>

            {total > 1 ? (
              <>
                <button
                  type="button"
                  onClick={() => onChange((safeIndex - 1 + total) % total)}
                  aria-label="Previous photo"
                  className="fixed left-2 top-1/2 z-10 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/25 text-white/80 backdrop-blur-sm transition-colors hover:border-white/40 hover:text-white sm:left-5 sm:h-11 sm:w-11"
                >
                  <ChevronLeft size={20} strokeWidth={1.5} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onChange((safeIndex + 1) % total)}
                  aria-label="Next photo"
                  className="fixed right-2 top-1/2 z-10 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/25 text-white/80 backdrop-blur-sm transition-colors hover:border-white/40 hover:text-white sm:right-5 sm:h-11 sm:w-11"
                >
                  <ChevronRight size={20} strokeWidth={1.5} aria-hidden="true" />
                </button>
              </>
            ) : null}
          </div>

          <div className="h-5 flex-none sm:h-7" aria-hidden="true" />
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  )
}
