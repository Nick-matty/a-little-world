import { Loader2, Lock, Upload } from 'lucide-react'
import { useRef, useState } from 'react'
import { ACCENT_PRESETS } from '../../constants/defaults'
import { readAudioFile } from '../../lib/media'
import { cn } from '../../lib/utils'
import type { MusicContent } from '../../types/gift'
import { toast } from '../ui/Toast'
import { EditorIntro } from './Field'
import type { EditorProps } from './types'

interface StyleEditorProps extends EditorProps {
  password: string
  onPasswordChange: (value: string) => void
  /** True when an existing published gift already has a password. */
  isExistingProtected: boolean
  cloud: boolean
}

function isDataUrl(value: string | undefined): boolean {
  return Boolean(value && value.startsWith('data:'))
}

export function StyleEditor({
  content,
  update,
  password,
  onPasswordChange,
  isExistingProtected,
  cloud,
}: StyleEditorProps) {
  const audioInputRef = useRef<HTMLInputElement>(null)
  const [audioBusy, setAudioBusy] = useState(false)
  const music = content.music

  const patchMusic = (patch: Partial<MusicContent>) => {
    update((draft) => {
      const next: MusicContent = {
        src: draft.music?.src ?? '',
        title: draft.music?.title ?? '',
        ...patch,
      }
      draft.music = next.src.trim() || next.title.trim() ? next : null
    })
  }

  const removeMusic = () => {
    update((draft) => {
      draft.music = null
    })
  }

  const handleAudioFile = async (file: File | undefined) => {
    if (!file || audioBusy) return
    setAudioBusy(true)
    try {
      const src = await readAudioFile(file)
      const existingTitle = content.music?.title.trim() ?? ''
      const fallbackTitle = file.name
        .replace(/\.[^.]+$/, '')
        .replace(/[_-]+/g, ' ')
        .trim()
      patchMusic({ src, title: existingTitle || fallbackTitle || 'Our song' })
      toast('Audio added. It will still only play when your person presses play.', 'success')
    } catch (error) {
      toast(error instanceof Error ? error.message : "That audio file couldn't be added.", 'error')
    } finally {
      setAudioBusy(false)
      if (audioInputRef.current) audioInputRef.current.value = ''
    }
  }

  const toggleProtection = () => {
    update((draft) => {
      draft.passwordProtected = !draft.passwordProtected
    })
    if (content.passwordProtected) onPasswordChange('')
  }

  const uploadedAudio = isDataUrl(music?.src)
  const passwordOptional = isExistingProtected && content.passwordProtected

  return (
    <div>
      <EditorIntro
        title="The finishing touches"
        text="Choose the accent colour, add a song if you want one, and decide whether the link needs a password."
      />

      {/* Accent colour */}
      <section className="mt-8" aria-labelledby="accent-label">
        <p id="accent-label" className="field-label">
          Accent colour
        </p>
        <div role="radiogroup" aria-labelledby="accent-label" className="mt-2 flex flex-wrap gap-2.5">
          {ACCENT_PRESETS.map((preset) => {
            const active = content.theme.accent === preset.value
            return (
              <button
                key={preset.value}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() =>
                  update((draft) => {
                    draft.theme.accent = preset.value
                  })
                }
                className={cn(
                  'inline-flex items-center gap-2.5 rounded-full border py-2 pl-2 pr-4 text-xs transition-colors',
                  active
                    ? 'border-ink/55 bg-paper text-ink'
                    : 'border-ink/10 text-ink/55 hover:border-ink/25 hover:text-ink',
                )}
              >
                <span
                  aria-hidden="true"
                  className="h-6 w-6 rounded-full ring-1 ring-black/10"
                  style={{ backgroundColor: preset.value }}
                />
                {preset.name}
              </button>
            )
          })}
        </div>
        <p className="field-hint">
          It colours the buttons, small labels, the envelope lining and the wax seal. Everything else stays ivory and
          black.
        </p>
      </section>

      {/* Music */}
      <section className="mt-8 border-t border-ink/10 pt-8" aria-labelledby="music-label">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 id="music-label" className="font-serif text-[1.7rem] leading-tight text-ink">
              A song for the background
            </h3>
            <p className="mt-1 max-w-md text-[13px] leading-relaxed text-ink/50">
              Never plays by itself. Your person chooses when to press play, and can pause it at any time.
            </p>
          </div>
          {music?.src || music?.title ? (
            <button type="button" onClick={removeMusic} className="btn btn-ghost btn-sm flex-none">
              Remove
            </button>
          ) : null}
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="music-title" className="field-label">
              Song title <span className="tracking-normal text-ink/35">(optional)</span>
            </label>
            <input
              id="music-title"
              className="field"
              value={music?.title ?? ''}
              onChange={(event) => patchMusic({ title: event.target.value })}
              placeholder="e.g. the one from that drive"
              maxLength={60}
            />
          </div>
          <div>
            <label htmlFor="music-url" className="field-label">
              Or paste a music link
            </label>
            <input
              id="music-url"
              type="url"
              inputMode="url"
              className="field"
              value={uploadedAudio ? '' : (music?.src ?? '')}
              onChange={(event) => patchMusic({ src: event.target.value })}
              placeholder={uploadedAudio ? 'Using the uploaded audio file' : 'https://.../our-song.mp3'}
            />
          </div>
        </div>

        <input
          ref={audioInputRef}
          type="file"
          accept="audio/*,.mp3,.m4a,.aac,.ogg,.wav,.webm"
          className="sr-only"
          onChange={(event) => void handleAudioFile(event.target.files?.[0])}
        />

        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => audioInputRef.current?.click()}
            disabled={audioBusy}
            className="btn btn-secondary btn-sm"
          >
            {audioBusy ? (
              <Loader2 size={13} className="animate-spin" aria-hidden="true" />
            ) : (
              <Upload size={13} strokeWidth={1.6} aria-hidden="true" />
            )}
            {audioBusy ? 'Reading audio...' : 'Upload an audio file'}
          </button>
          {uploadedAudio ? (
            <span className="min-w-0 truncate text-xs text-ink/50">
              Using uploaded audio{music?.title ? `: ${music.title}` : ''}
            </span>
          ) : null}
        </div>

        <p className="field-hint">
          Audio files up to 6 MB. MP3, M4A, OGG or WAV. A direct link must point to an audio file, not a streaming
          page. Leave both fields empty for no music.
        </p>
        {!music?.src.trim() && music?.title.trim() ? (
          <p className="mt-1 text-xs text-[#8a2635]">Add a music link or upload an audio file, or the title will be ignored.</p>
        ) : null}
      </section>

      {/* Password */}
      <section className="mt-8 border-t border-ink/10 pt-8" aria-labelledby="privacy-label">
        <div className="flex items-start justify-between gap-5">
          <div>
            <h3 id="privacy-label" className="flex items-center gap-2 font-serif text-[1.7rem] leading-tight text-ink">
              <Lock size={18} strokeWidth={1.4} className="text-[var(--accent)]" aria-hidden="true" />
              Keep it private
            </h3>
            <p className="mt-1.5 max-w-md text-[13px] leading-relaxed text-ink/50">
              Ask for a password before the gift opens. The link stays the same. Nothing is shown until the password is
              checked.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={content.passwordProtected}
            aria-label="Password protection"
            onClick={toggleProtection}
            className={cn(
              'relative mt-1 inline-flex h-7 w-12 flex-none items-center rounded-full border transition-colors',
              content.passwordProtected ? 'border-[var(--accent)] bg-[var(--accent)]' : 'border-ink/15 bg-ink/[0.06]',
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                'inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform',
                content.passwordProtected ? 'translate-x-[22px]' : 'translate-x-[3px]',
              )}
            />
          </button>
        </div>

        {content.passwordProtected ? (
          <div className="mt-5 max-w-md">
            <label htmlFor="gift-password-setting" className="field-label">
              {passwordOptional ? 'New password (leave blank to keep the current one)' : 'Password'}
            </label>
            <input
              id="gift-password-setting"
              type="password"
              className="field"
              value={password}
              onChange={(event) => onPasswordChange(event.target.value)}
              placeholder={passwordOptional ? 'Current password stays the same' : 'At least 4 characters'}
              autoComplete="new-password"
              maxLength={72}
            />
            <p className="field-hint">
              {cloud
                ? 'When you save, the password is stored as a secure hash in Supabase. It is never put in the link or sent in the page. Send it to your person separately.'
                : 'Device-only mode: this lock is checked in this browser only, so it keeps the page private from someone using this device. Connect Supabase to protect the gift across devices.'}
            </p>
          </div>
        ) : (
          <p className="field-hint mt-3">Anyone with the link can open the gift.</p>
        )}
      </section>
    </div>
  )
}
