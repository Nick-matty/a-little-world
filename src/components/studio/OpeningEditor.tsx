import { OPENING_BUTTON, OPENING_SUBTITLE, OPENING_TITLE } from '../../constants/defaults'
import { CharCount, EditorIntro, Field } from './Field'
import type { EditorProps } from './types'

export function OpeningEditor({ content, update }: EditorProps) {
  return (
    <div>
      <EditorIntro
        title="The first screen"
        text="This is the very first thing they will see. Keep it simple and warm."
      />

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        <Field label="Their name" htmlFor="recipient-name" hint="Used on the cover, the letter and the browser tab.">
          <input
            id="recipient-name"
            className="field"
            value={content.recipientName}
            onChange={(event) => update((draft) => void (draft.recipientName = event.target.value))}
            placeholder="e.g. Maya"
            autoComplete="off"
            maxLength={40}
          />
        </Field>
        <Field label="Your name" htmlFor="sender-name" hint="Signs the cover and the bottom of the letter.">
          <input
            id="sender-name"
            className="field"
            value={content.senderName}
            onChange={(event) => update((draft) => void (draft.senderName = event.target.value))}
            placeholder="e.g. Sam"
            autoComplete="off"
            maxLength={40}
          />
        </Field>
      </div>

      <div className="mt-7 space-y-5">
        <Field
          label="Opening heading"
          htmlFor="opening-title"
          hint="The big line on the first screen. The suggested line is split over two lines and ends in your accent colour."
        >
          <input
            id="opening-title"
            className="field font-serif text-xl"
            value={content.opening.title}
            onChange={(event) => update((draft) => void (draft.opening.title = event.target.value))}
            placeholder={OPENING_TITLE}
            maxLength={90}
          />
          <div className="mt-1 flex justify-end">
            <CharCount value={content.opening.title.length} max={90} />
          </div>
        </Field>

        <Field label="Opening note" htmlFor="opening-subtitle" hint="The smaller line under the heading.">
          <textarea
            id="opening-subtitle"
            className="field min-h-[84px] resize-y"
            value={content.opening.subtitle}
            onChange={(event) => update((draft) => void (draft.opening.subtitle = event.target.value))}
            placeholder={OPENING_SUBTITLE}
            rows={2}
            maxLength={220}
          />
          <div className="mt-1 flex justify-end">
            <CharCount value={content.opening.subtitle.length} max={220} />
          </div>
        </Field>

        <Field label="Button label" htmlFor="opening-button" className="max-w-sm">
          <input
            id="opening-button"
            className="field"
            value={content.opening.buttonLabel}
            onChange={(event) => update((draft) => void (draft.opening.buttonLabel = event.target.value))}
            placeholder={OPENING_BUTTON}
            maxLength={32}
          />
        </Field>
      </div>
    </div>
  )
}
