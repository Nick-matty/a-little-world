import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'

interface FieldProps {
  label: string
  htmlFor: string
  hint?: string
  optional?: boolean
  className?: string
  children: ReactNode
}

export function Field({ label, htmlFor, hint, optional, className, children }: FieldProps) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="field-label flex items-baseline justify-between gap-3">
        <span>{label}</span>
        {optional ? (
          <span className="text-[9px] tracking-[0.14em] text-ink/35">Optional</span>
        ) : null}
      </label>
      {children}
      {hint ? <p className="field-hint">{hint}</p> : null}
    </div>
  )
}

export function EditorIntro({ title, text }: { title: string; text: string }) {
  return (
    <div className="max-w-[44rem]">
      <h2 className="font-serif text-[clamp(2rem,3.4vw,2.7rem)] font-medium leading-[1.02] tracking-[-0.02em] text-ink">
        {title}
      </h2>
      <p className="mt-2.5 text-[14px] leading-[1.7] text-ink/55">{text}</p>
    </div>
  )
}

export function CharCount({ value, max, className }: { value: number; max: number; className?: string }) {
  return (
    <span className={cn('text-[10px] tabular-nums text-ink/35', className)}>
      {value}/{max}
    </span>
  )
}
