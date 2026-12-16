import { ArrowRight, Eye, EyeOff } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Sprig, WaxSeal } from '../ui/Ornaments'

interface PasswordGateProps {
  checking: boolean
  error: string | null
  onSubmit: (password: string) => void
}

export function PasswordGate({ checking, error, onSubmit }: PasswordGateProps) {
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!password.trim() || checking) return
    onSubmit(password)
  }

  return (
    <main className="relative flex min-h-[100svh] items-center justify-center overflow-hidden bg-ivory px-5 py-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[min(86svh,720px)] w-[min(90vw,480px)] -translate-x-1/2 -translate-y-1/2 rounded-t-full rounded-b-[2.5rem] border border-[#5c1b27]/10 bg-blush/25"
      />
      <div className="relative w-full max-w-[450px]">
        <div className="relative border border-ink/10 bg-cream px-6 py-10 text-center shadow-[0_36px_90px_-52px_rgba(48,25,20,0.5)] sm:px-10 sm:py-12">
          <div aria-hidden="true" className="pointer-events-none absolute inset-2.5 border border-[#5c1b27]/10" />
          <div className="relative">
            <WaxSeal size="lg" className="mx-auto" />
            <p className="eyebrow mt-7 text-ink/45">A private little world</p>
            <h1 className="mt-3 font-serif text-[clamp(2.4rem,7vw,3rem)] font-medium leading-[0.98] tracking-[-0.025em] text-ink">
              Just for <em className="font-normal italic text-[#5c1b27]">you.</em>
            </h1>
            <p className="mx-auto mt-4 max-w-[20rem] text-sm leading-relaxed text-ink/60">
              This one is locked with a password. Enter it to come in.
            </p>

            <form onSubmit={handleSubmit} className="mt-7 text-left" noValidate>
              <label htmlFor="gift-password" className="field-label">
                Password
              </label>
              <div className="relative">
                <input
                  id="gift-password"
                  name="password"
                  type={show ? 'text' : 'password'}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="field pr-12"
                  placeholder="Your password"
                  autoComplete="off"
                  autoFocus
                  disabled={checking}
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? 'gift-password-error' : undefined}
                />
                <button
                  type="button"
                  onClick={() => setShow((value) => !value)}
                  aria-label={show ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-ink/45 transition-colors hover:bg-ink/[0.05] hover:text-ink"
                >
                  {show ? (
                    <EyeOff size={16} strokeWidth={1.5} aria-hidden="true" />
                  ) : (
                    <Eye size={16} strokeWidth={1.5} aria-hidden="true" />
                  )}
                </button>
              </div>
              {error ? (
                <p id="gift-password-error" role="alert" className="mt-2.5 text-xs leading-relaxed text-[#8a2635]">
                  {error}
                </p>
              ) : null}
              <button type="submit" disabled={checking || !password.trim()} className="btn btn-primary group mt-5 w-full">
                <span>{checking ? 'Checking...' : 'Open'}</span>
                <ArrowRight
                  size={14}
                  strokeWidth={1.6}
                  className="transition-transform duration-300 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
            </form>

            <Sprig className="mx-auto mt-7 h-9 w-7 text-[#5c1b27]/35" />
            <p className="mt-3 font-serif text-sm italic text-ink/40">Made with love, and kept just for you.</p>
          </div>
        </div>
      </div>
    </main>
  )
}
