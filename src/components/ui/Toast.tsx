import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '../../lib/utils'

type ToastTone = 'default' | 'error' | 'success'

interface ToastItem {
  id: number
  message: string
  tone: ToastTone
}

const listeners = new Set<(item: ToastItem) => void>()
let nextId = 0

export function toast(message: string, tone: ToastTone = 'default'): void {
  const item: ToastItem = { id: (nextId += 1), message, tone }
  listeners.forEach((listener) => listener(item))
}

export function Toaster() {
  const [items, setItems] = useState<ToastItem[]>([])

  useEffect(() => {
    const listener = (item: ToastItem) => {
      setItems([item])
      window.setTimeout(() => {
        setItems((previous) => previous.filter((entry) => entry.id !== item.id))
      }, 3800)
    }
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  }, [])

  if (typeof document === 'undefined') return null

  return createPortal(
    <div
      className="pointer-events-none fixed inset-x-0 top-5 z-[130] flex flex-col items-center gap-2 px-4"
      aria-live="polite"
      role="status"
    >
      <AnimatePresence initial={false}>
        {items.map((item) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              'pointer-events-auto max-w-md rounded-full px-5 py-3 text-center text-[13px] leading-snug shadow-[0_18px_50px_-20px_rgba(27,22,19,0.5)]',
              item.tone === 'error' ? 'bg-[#7a2632] text-[#fff8f2]' : 'bg-ink text-ivory',
            )}
          >
            {item.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>,
    document.body,
  )
}
