import { ChevronDown, ChevronUp, ImagePlus, Loader2, Trash2, Upload } from 'lucide-react'
import { useRef, useState, type DragEvent } from 'react'
import { optimizeImage } from '../../lib/media'
import { cn, uid } from '../../lib/utils'
import { EditorIntro, Field } from './Field'
import type { EditorProps } from './types'
import { toast } from '../ui/Toast'

const MAX_PHOTOS = 20

export function MemoriesEditor({ content, update }: EditorProps) {
  const [processing, setProcessing] = useState(false)
  const [dragActive, setDragActive] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const photos = content.memories.photos

  const handleFiles = async (fileList: FileList | File[]) => {
    if (processing) return
    const incoming = Array.from(fileList)
    if (incoming.length === 0) return

    const room = MAX_PHOTOS - photos.length
    if (room <= 0) {
      toast(`You can add up to ${MAX_PHOTOS} photos.`, 'error')
      return
    }

    const chosen = incoming.slice(0, room)
    if (incoming.length > room) {
      toast(`Only ${room} more photo${room === 1 ? '' : 's'} could be added (limit ${MAX_PHOTOS}).`, 'error')
    }

    setProcessing(true)
    let added = 0
    const failures: string[] = []

    for (const file of chosen) {
      try {
        const source = await optimizeImage(file)
        update((draft) => {
          draft.memories.photos.push({
            id: uid('photo'),
            src: source,
            title: '',
            date: '',
            caption: '',
            description: '',
          })
        })
        added += 1
      } catch (error) {
        failures.push(error instanceof Error ? error.message : "One photo couldn't be added.")
      }
    }

    setProcessing(false)
    if (inputRef.current) inputRef.current.value = ''
    if (added > 0) toast(`${added} photo${added === 1 ? '' : 's'} added.`, 'success')
    if (failures.length > 0) toast(failures[0], 'error')
  }

  const removePhoto = (id: string) => {
    update((draft) => {
      draft.memories.photos = draft.memories.photos.filter((photo) => photo.id !== id)
    })
  }

  const movePhoto = (index: number, direction: -1 | 1) => {
    update((draft) => {
      const target = index + direction
      if (target < 0 || target >= draft.memories.photos.length) return
      const [photo] = draft.memories.photos.splice(index, 1)
      draft.memories.photos.splice(target, 0, photo)
    })
  }

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setDragActive(false)
    if (event.dataTransfer.files.length > 0) void handleFiles(event.dataTransfer.files)
  }

  return (
    <div>
      <EditorIntro
        title="Our little memories"
        text="Add your own photographs and write what makes each one matter. If you add none, the gallery shows a quiet empty page instead."
      />

      <div className="mt-7">
        <Field
          label="A line above the photos"
          htmlFor="memories-intro"
          optional
          hint="Only shows when there is at least one photo."
        >
          <input
            id="memories-intro"
            className="field"
            value={content.memories.intro}
            onChange={(event) => update((draft) => void (draft.memories.intro = event.target.value))}
            placeholder="A few pages from our story so far."
            maxLength={160}
          />
        </Field>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="sr-only"
        onChange={(event) => {
          if (event.target.files && event.target.files.length > 0) void handleFiles(event.target.files)
        }}
      />

      <div
        onDragOver={(event) => {
          event.preventDefault()
          setDragActive(true)
        }}
        onDragLeave={(event) => {
          event.preventDefault()
          setDragActive(false)
        }}
        onDrop={handleDrop}
        className={cn(
          'mt-6 flex flex-col items-center rounded-[4px] border border-dashed px-5 py-8 text-center transition-colors',
          dragActive ? 'border-[var(--accent)] bg-blush/20' : 'border-ink/20 bg-paper',
        )}
      >
        <span
          aria-hidden="true"
          className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-blush/35 text-[var(--accent)]"
        >
          {processing ? (
            <Loader2 size={20} strokeWidth={1.5} className="animate-spin" />
          ) : (
            <ImagePlus size={20} strokeWidth={1.4} />
          )}
        </span>
        <p className="mt-4 font-serif text-[1.55rem] leading-tight text-ink">Add your photographs</p>
        <p className="mt-1.5 max-w-sm text-[13px] leading-relaxed text-ink/50">
          Tap to choose from your phone, or drag them here. Up to {MAX_PHOTOS} photos. Each one is resized for fast
          loading.
        </p>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={processing || photos.length >= MAX_PHOTOS}
          className="btn btn-secondary btn-sm mt-4"
        >
          {processing ? (
            <Loader2 size={13} className="animate-spin" aria-hidden="true" />
          ) : (
            <Upload size={13} strokeWidth={1.6} aria-hidden="true" />
          )}
          {processing ? 'Preparing photos...' : 'Choose photos'}
        </button>
        <p className="mt-3 text-[9.5px] font-medium uppercase tracking-[0.16em] text-ink/30">
          JPG · PNG · WebP · skip screenshots, use the real moments
        </p>
      </div>

      {photos.length === 0 ? (
        <div className="mt-7 rounded-[4px] border border-ink/10 bg-paper p-4 sm:p-5">
          <p className="eyebrow text-[9px] text-ink/35">If there are no photos yet</p>
          <p className="mt-1.5 text-[13px] leading-relaxed text-ink/50">
            The gallery shows this quiet note instead. You can change the wording or leave it as it is.
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Empty page title" htmlFor="memories-empty-title">
              <input
                id="memories-empty-title"
                className="field"
                value={content.memories.emptyTitle}
                onChange={(event) => update((draft) => void (draft.memories.emptyTitle = event.target.value))}
                placeholder="Our pages are still blank."
                maxLength={80}
              />
            </Field>
            <Field label="Empty page note" htmlFor="memories-empty-text">
              <input
                id="memories-empty-text"
                className="field"
                value={content.memories.emptyText}
                onChange={(event) => update((draft) => void (draft.memories.emptyText = event.target.value))}
                placeholder="No photographs here yet — only room for the ones still to come."
                maxLength={180}
              />
            </Field>
          </div>
        </div>
      ) : null}

      {photos.length > 0 ? (
        <div className="mt-8">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="font-serif text-[1.7rem] leading-none text-ink">Your pages</h3>
            <span className="text-xs text-ink/40">
              {photos.length} of {MAX_PHOTOS} photos
            </span>
          </div>

          <div className="mt-4 space-y-4">
            {photos.map((photo, index) => (
              <div key={photo.id} className="rounded-[4px] border border-ink/10 bg-paper p-4 sm:p-5">
                <div className="flex gap-4">
                  <div className="h-[112px] w-[88px] flex-none overflow-hidden rounded-[2px] bg-[#eadfd2] sm:h-[136px] sm:w-[108px]">
                    <img src={photo.src} alt="" className="h-full w-full object-cover" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="field-label mb-0">Page {String(index + 1).padStart(2, '0')}</p>
                      <div className="flex flex-none items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => movePhoto(index, -1)}
                          disabled={index === 0}
                          aria-label={`Move photo ${index + 1} earlier`}
                          title="Move earlier"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink/35 transition-colors hover:bg-ink/[0.05] hover:text-ink disabled:pointer-events-none disabled:opacity-25"
                        >
                          <ChevronUp size={15} strokeWidth={1.5} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => movePhoto(index, 1)}
                          disabled={index === photos.length - 1}
                          aria-label={`Move photo ${index + 1} later`}
                          title="Move later"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink/35 transition-colors hover:bg-ink/[0.05] hover:text-ink disabled:pointer-events-none disabled:opacity-25"
                        >
                          <ChevronDown size={15} strokeWidth={1.5} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removePhoto(photo.id)}
                          aria-label={`Remove photo ${index + 1}`}
                          title="Remove this photo"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink/35 transition-colors hover:bg-ink/[0.05] hover:text-[#8a2635]"
                        >
                          <Trash2 size={14} strokeWidth={1.5} aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
                      <div>
                        <label htmlFor={`photo-title-${photo.id}`} className="field-label text-[9px]">
                          Title
                        </label>
                        <input
                          id={`photo-title-${photo.id}`}
                          className="field py-2.5 text-sm"
                          value={photo.title}
                          onChange={(event) =>
                            update((draft) => {
                              const target = draft.memories.photos.find((item) => item.id === photo.id)
                              if (target) target.title = event.target.value
                            })
                          }
                          placeholder="The day we..."
                          maxLength={80}
                        />
                      </div>
                      <div>
                        <label htmlFor={`photo-date-${photo.id}`} className="field-label text-[9px]">
                          Date <span className="tracking-normal text-ink/35">(optional)</span>
                        </label>
                        <input
                          id={`photo-date-${photo.id}`}
                          type="month"
                          className="field py-2.5 text-sm"
                          value={photo.date}
                          onChange={(event) =>
                            update((draft) => {
                              const target = draft.memories.photos.find((item) => item.id === photo.id)
                              if (target) target.date = event.target.value
                            })
                          }
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 grid gap-3">
                  <div>
                    <label htmlFor={`photo-caption-${photo.id}`} className="field-label text-[9px]">
                      Caption <span className="tracking-normal text-ink/35">— shown in handwriting</span>
                    </label>
                    <input
                      id={`photo-caption-${photo.id}`}
                      className="field py-2.5 font-hand text-xl"
                      value={photo.caption}
                      onChange={(event) =>
                        update((draft) => {
                          const target = draft.memories.photos.find((item) => item.id === photo.id)
                          if (target) target.caption = event.target.value
                        })
                      }
                      placeholder="the way you'd write it on the back of a photo"
                      maxLength={120}
                    />
                  </div>
                  <div>
                    <label htmlFor={`photo-description-${photo.id}`} className="field-label text-[9px]">
                      A little more about it <span className="tracking-normal text-ink/35">(optional)</span>
                    </label>
                    <textarea
                      id={`photo-description-${photo.id}`}
                      className="field min-h-[72px] resize-y text-sm"
                      value={photo.description}
                      onChange={(event) =>
                        update((draft) => {
                          const target = draft.memories.photos.find((item) => item.id === photo.id)
                          if (target) target.description = event.target.value
                        })
                      }
                      placeholder="What makes this one matter?"
                      rows={2}
                      maxLength={420}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  )
}
