import { Link } from 'react-router-dom'
import { Sprig, WaxSeal } from './Ornaments'

interface QuietScreenProps {
  eyebrow: string
  title: string
  body: string
  actionLabel?: string
  actionTo?: string
  onAction?: () => void
  secondaryLabel?: string
  onSecondary?: () => void
}

export function QuietScreen({
  eyebrow,
  title,
  body,
  actionLabel = 'Make your own little world',
  actionTo = '/',
  onAction,
  secondaryLabel,
  onSecondary,
}: QuietScreenProps) {
  return (
    <main className="flex min-h-[100svh] flex-col items-center justify-center bg-ivory px-6 py-16 text-center">
      <WaxSeal size="md" />
      <p className="eyebrow mt-8 text-ink/45">{eyebrow}</p>
      <h1 className="mt-4 max-w-2xl font-serif text-[clamp(2.6rem,7vw,4.8rem)] font-medium leading-[0.98] tracking-[-0.02em] text-ink">
        {title}
      </h1>
      <p className="mt-5 max-w-md text-[15px] leading-relaxed text-ink/60">{body}</p>
      <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
        {onAction ? (
          <button type="button" className="btn btn-primary" onClick={onAction}>
            {actionLabel}
          </button>
        ) : (
          <Link to={actionTo} className="btn btn-primary">
            {actionLabel}
          </Link>
        )}
        {secondaryLabel && onSecondary ? (
          <button type="button" className="btn btn-secondary" onClick={onSecondary}>
            {secondaryLabel}
          </button>
        ) : null}
      </div>
      <Sprig className="mt-12 h-10 w-8 text-ink/20" />
    </main>
  )
}
