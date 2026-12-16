import { motion } from 'framer-motion'
import { Pause, Play } from 'lucide-react'
import { cn } from '../../lib/utils'

export interface MusicControl {
  playing: boolean
  onToggle: () => void
  title?: string
}

function Equalizer({ playing }: { playing: boolean }) {
  const heights = [7, 11, 8]
  return (
    <span className="flex h-3 items-end gap-[2px]" aria-hidden="true">
      {heights.map((height, index) => (
        <motion.span
          key={index}
          className="w-[1.5px] origin-bottom rounded-full bg-current"
          style={{ height }}
          animate={playing ? { scaleY: [0.35, 1, 0.55, 0.9, 0.4] } : { scaleY: 0.35 }}
          transition={
            playing
              ? { duration: 1.15 + index * 0.18, repeat: Infinity, ease: 'easeInOut', delay: index * 0.08 }
              : { duration: 0.25 }
          }
        />
      ))}
    </span>
  )
}

interface MusicToggleProps extends MusicControl {
  variant?: 'pill' | 'icon'
  className?: string
}

/** Manual music control. It never starts playback by itself. */
export function MusicToggle({ playing, onToggle, title, variant = 'pill', className }: MusicToggleProps) {
  const accessibleLabel = playing ? 'Pause music' : title ? `Play ${title}` : 'Play music'

  if (variant === 'icon') {
    return (
      <button
        type="button"
        onClick={onToggle}
        aria-label={accessibleLabel}
        aria-pressed={playing}
        title={accessibleLabel}
        className={cn(
          'inline-flex h-10 w-10 flex-none items-center justify-center rounded-full text-black/55 transition-colors hover:bg-black/[0.05] hover:text-black',
          className,
        )}
      >
        {playing ? (
          <Pause size={13} fill="currentColor" strokeWidth={1.5} aria-hidden="true" />
        ) : (
          <Play size={15} fill="currentColor" strokeWidth={1.5} className="translate-x-[1px]" aria-hidden="true" />
        )}
      </button>
    )
  }

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={accessibleLabel}
      aria-pressed={playing}
      title={accessibleLabel}
      className={cn(
        'inline-flex h-10 flex-none items-center gap-2 rounded-full border border-ink/12 px-3.5 text-ink/65 transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]',
        className,
      )}
    >
      {playing ? (
        <Pause size={12} fill="currentColor" strokeWidth={1.5} aria-hidden="true" />
      ) : (
        <Play size={13} fill="currentColor" strokeWidth={1.5} className="translate-x-[1px]" aria-hidden="true" />
      )}
      <Equalizer playing={playing} />
      <span className="hidden text-[10px] font-medium uppercase tracking-[0.18em] md:inline">
        {playing ? 'Pause' : 'Our song'}
      </span>
    </button>
  )
}
