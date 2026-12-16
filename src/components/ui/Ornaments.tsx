import { cn } from '../../lib/utils'

export function Sprig({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 88"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('h-12 w-9', className)}
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M32 85C31.2 63 32.8 40 32 6"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <path
        d="M32 69C22.5 67.5 15.5 60.5 13.5 50.5C24 51.5 30.2 58 32 69Z"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <path
        d="M32 56C41.5 54.5 48.5 47.5 50.5 37.5C40 38.5 33.8 45 32 56Z"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <path
        d="M32 43C24 41.5 18.8 35.8 17.5 27.5C25.5 28.5 30.5 34 32 43Z"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <path
        d="M32 30C39.5 28.5 44.5 23.5 46 16C39 17 34.2 21.8 32 30Z"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <path
        d="M32 17C29.2 12 29.8 7 32 2.5C34.6 7 35 12 32 17Z"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const SEAL_SIZES = {
  sm: 34,
  md: 48,
  lg: 66,
  xl: 84,
} as const

export function WaxSeal({
  size = 'md',
  mark = '&',
  className,
}: {
  size?: keyof typeof SEAL_SIZES
  mark?: string
  className?: string
}) {
  const pixels = SEAL_SIZES[size]
  return (
    <span
      aria-hidden="true"
      className={cn('relative inline-flex flex-none items-center justify-center text-[#fff8f0]', className)}
      style={{
        width: pixels,
        height: pixels,
        backgroundColor: 'var(--accent, #5c1b27)',
        borderRadius: '48% 52% 50% 50% / 51% 49% 52% 48%',
        boxShadow: '0 8px 18px -8px rgba(45, 20, 16, 0.55), inset 0 0 0 1px rgba(255, 248, 240, 0.12)',
      }}
    >
      <span
        className="absolute rounded-full border border-[#fff8f0]/25"
        style={{ inset: Math.max(3, Math.round(pixels * 0.11)) }}
      />
      <span
        className="relative font-serif italic leading-none"
        style={{ fontSize: Math.round(pixels * 0.52), paddingBottom: Math.round(pixels * 0.04) }}
      >
        {mark}
      </span>
    </span>
  )
}

export function PageLoader({ label = 'Opening your little world…' }: { label?: string }) {
  return (
    <div className="flex min-h-[100svh] flex-col items-center justify-center bg-ivory px-6 text-center">
      <Sprig className="h-14 w-10 animate-pulse text-burgundy/55" />
      <p className="mt-5 font-serif text-2xl italic text-ink/65">{label}</p>
    </div>
  )
}
