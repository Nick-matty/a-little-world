import { Plus, Trash2 } from 'lucide-react'
import { HARD_DAYS_HEADING } from '../../constants/defaults'
import { CharCount, EditorIntro, Field } from './Field'
import type { EditorProps } from './types'

const MAX_PARAGRAPHS = 6
const MIN_PARAGRAPHS = 2
const MAX_PARAGRAPH_LENGTH = 700

export function HardDaysEditor({ content, update }: EditorProps) {
  const addParagraph = () => {
    update((draft) => {
      if (draft.hardDays.paragraphs.length < MAX_PARAGRAPHS) draft.hardDays.paragraphs.push('')
    })
  }

  const removeParagraph = (index: number) => {
    update((draft) => {
      if (draft.hardDays.paragraphs.length > MIN_PARAGRAPHS) draft.hardDays.paragraphs.splice(index, 1)
    })
  }

  return (
    <div>
      <EditorIntro
        title="Even on the difficult days"
        text="The heading is fixed. Write the part underneath it: plain, honest, and without promises no one can keep."
      />

      <div className="mt-6 rounded-[4px] border border-ink/10 bg-paper px-5 py-4 sm:px-6">
        <p className="eyebrow text-[9px] text-ink/35">Fixed heading</p>
        <p className="mt-1.5 font-serif text-[1.7rem] italic leading-tight text-ink/75">{HARD_DAYS_HEADING}</p>
      </div>

      <div className="mt-7 space-y-4">
        {content.hardDays.paragraphs.map((paragraph, index) => (
          <div key={index} className="rounded-[4px] border border-ink/10 bg-paper p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <label htmlFor={`hard-paragraph-${index}`} className="field-label mb-0">
                Paragraph {String(index + 1).padStart(2, '0')}
              </label>
              <button
                type="button"
                onClick={() => removeParagraph(index)}
                disabled={content.hardDays.paragraphs.length <= MIN_PARAGRAPHS}
                aria-label={`Remove paragraph ${index + 1}`}
                title={
                  content.hardDays.paragraphs.length <= MIN_PARAGRAPHS
                    ? `Keep at least ${MIN_PARAGRAPHS} paragraphs`
                    : 'Remove this paragraph'
                }
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink/35 transition-colors hover:bg-ink/[0.05] hover:text-[#8a2635] disabled:pointer-events-none disabled:opacity-25"
              >
                <Trash2 size={14} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>
            <textarea
              id={`hard-paragraph-${index}`}
              className="field mt-3 min-h-[120px] resize-y"
              value={paragraph}
              onChange={(event) =>
                update((draft) => {
                  draft.hardDays.paragraphs[index] = event.target.value
                })
              }
              placeholder="Say what you really mean."
              rows={4}
              maxLength={MAX_PARAGRAPH_LENGTH}
            />
            <div className="mt-1.5 flex justify-end">
              <CharCount value={paragraph.length} max={MAX_PARAGRAPH_LENGTH} />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        {content.hardDays.paragraphs.length < MAX_PARAGRAPHS ? (
          <button type="button" onClick={addParagraph} className="btn btn-secondary btn-sm">
            <Plus size={14} strokeWidth={1.6} aria-hidden="true" />
            Add a paragraph
          </button>
        ) : (
          <span className="text-xs text-ink/40">You have added the maximum of {MAX_PARAGRAPHS} paragraphs.</span>
        )}
        <span className="text-xs text-ink/40">
          {content.hardDays.paragraphs.length} of {MAX_PARAGRAPHS} paragraphs
        </span>
      </div>

      <div className="mt-7">
        <Field
          label="Closing line"
          htmlFor="hard-closing"
          hint="Shown larger and in italics at the end of the chapter."
        >
          <textarea
            id="hard-closing"
            className="field min-h-[80px] resize-y font-serif text-lg"
            value={content.hardDays.closing}
            onChange={(event) => update((draft) => void (draft.hardDays.closing = event.target.value))}
            placeholder="You're worth the effort. On the good days, and especially on the hard ones."
            rows={2}
            maxLength={260}
          />
          <div className="mt-1 flex justify-end">
            <CharCount value={content.hardDays.closing.length} max={260} />
          </div>
        </Field>
      </div>

      <p className="field-hint mt-5">
        A disagreement does not erase how you feel. Say that in your own words, at whatever length feels natural.
      </p>
    </div>
  )
}
