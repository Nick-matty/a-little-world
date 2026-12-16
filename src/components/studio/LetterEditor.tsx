import { Plus, Trash2 } from 'lucide-react'
import { CharCount, EditorIntro, Field } from './Field'
import type { EditorProps } from './types'

const MAX_PARAGRAPHS = 6
const MIN_PARAGRAPHS = 1
const MAX_PARAGRAPH_LENGTH = 900

export function LetterEditor({ content, update }: EditorProps) {
  const addParagraph = () => {
    update((draft) => {
      if (draft.letter.paragraphs.length < MAX_PARAGRAPHS) draft.letter.paragraphs.push('')
    })
  }

  const removeParagraph = (index: number) => {
    update((draft) => {
      if (draft.letter.paragraphs.length > MIN_PARAGRAPHS) draft.letter.paragraphs.splice(index, 1)
    })
  }

  return (
    <div>
      <EditorIntro
        title="Something I wrote for you"
        text="This becomes a letter inside an envelope. It can be short. It just has to sound like you."
      />

      <div className="mt-7 space-y-5">
        <Field
          label="Small instruction under the envelope"
          htmlFor="letter-instruction"
          hint="Shown while the envelope is closed."
        >
          <input
            id="letter-instruction"
            className="field font-hand text-xl"
            value={content.letter.instruction}
            onChange={(event) => update((draft) => void (draft.letter.instruction = event.target.value))}
            placeholder="There's something inside for you."
            maxLength={80}
          />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Salutation" htmlFor="letter-salutation" hint="Shown in handwriting at the top of the letter.">
            <input
              id="letter-salutation"
              className="field"
              value={content.letter.salutation}
              onChange={(event) => update((draft) => void (draft.letter.salutation = event.target.value))}
              placeholder="My dearest,"
              maxLength={60}
            />
          </Field>
          <Field label="Sign-off" htmlFor="letter-closing" hint="Shown just above your signature.">
            <input
              id="letter-closing"
              className="field"
              value={content.letter.closing}
              onChange={(event) => update((draft) => void (draft.letter.closing = event.target.value))}
              placeholder="With all my love,"
              maxLength={60}
            />
          </Field>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <p className="field-label mb-0">The letter</p>
            <span className="text-xs text-ink/40">
              {content.letter.paragraphs.length} of {MAX_PARAGRAPHS} paragraphs
            </span>
          </div>

          {content.letter.paragraphs.map((paragraph, index) => (
            <div key={index} className="rounded-[4px] border border-ink/10 bg-paper p-4 sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <label htmlFor={`letter-paragraph-${index}`} className="field-label mb-0">
                  Paragraph {String(index + 1).padStart(2, '0')}
                </label>
                <button
                  type="button"
                  onClick={() => removeParagraph(index)}
                  disabled={content.letter.paragraphs.length <= MIN_PARAGRAPHS}
                  aria-label={`Remove letter paragraph ${index + 1}`}
                  title={
                    content.letter.paragraphs.length <= MIN_PARAGRAPHS
                      ? 'Keep at least one paragraph'
                      : 'Remove this paragraph'
                  }
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink/35 transition-colors hover:bg-ink/[0.05] hover:text-[#8a2635] disabled:pointer-events-none disabled:opacity-25"
                >
                  <Trash2 size={14} strokeWidth={1.5} aria-hidden="true" />
                </button>
              </div>
              <textarea
                id={`letter-paragraph-${index}`}
                className="field mt-3 min-h-[130px] resize-y font-serif text-[1.05rem] leading-relaxed"
                value={paragraph}
                onChange={(event) =>
                  update((draft) => {
                    draft.letter.paragraphs[index] = event.target.value
                  })
                }
                placeholder="Say it the way you would in a letter you never expected anyone else to read."
                rows={4}
                maxLength={MAX_PARAGRAPH_LENGTH}
              />
              <div className="mt-1.5 flex justify-end">
                <CharCount value={paragraph.length} max={MAX_PARAGRAPH_LENGTH} />
              </div>
            </div>
          ))}

          {content.letter.paragraphs.length < MAX_PARAGRAPHS ? (
            <button type="button" onClick={addParagraph} className="btn btn-secondary btn-sm">
              <Plus size={14} strokeWidth={1.6} aria-hidden="true" />
              Add a paragraph
            </button>
          ) : (
            <p className="text-xs text-ink/40">You have added the maximum of {MAX_PARAGRAPHS} paragraphs.</p>
          )}
        </div>

        <Field
          label="Signature"
          htmlFor="letter-signature"
          optional
          hint="Shown in handwriting under the sign-off. Leave blank to use your name from the Opening step."
        >
          <input
            id="letter-signature"
            className="field max-w-sm"
            value={content.letter.signature}
            onChange={(event) => update((draft) => void (draft.letter.signature = event.target.value))}
            placeholder={content.senderName.trim() || 'Your name'}
            maxLength={40}
          />
        </Field>
      </div>
    </div>
  )
}
