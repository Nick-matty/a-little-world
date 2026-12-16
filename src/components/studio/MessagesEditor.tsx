import { Plus, Trash2 } from 'lucide-react'
import { CharCount, EditorIntro } from './Field'
import type { EditorProps } from './types'

const MAX_MESSAGES = 8
const MIN_MESSAGES = 3
const MAX_LENGTH = 520

export function MessagesEditor({ content, update }: EditorProps) {
  const addMessage = () => {
    update((draft) => {
      if (draft.messages.length < MAX_MESSAGES) draft.messages.push('')
    })
  }

  const removeMessage = (index: number) => {
    update((draft) => {
      if (draft.messages.length > MIN_MESSAGES) draft.messages.splice(index, 1)
    })
  }

  return (
    <div>
      <EditorIntro
        title="Things I wish you knew"
        text="These show up one at a time in chapter two. Write like you talk. Short is fine."
      />

      <div className="mt-7 space-y-4">
        {content.messages.map((message, index) => (
          <div key={index} className="rounded-[4px] border border-ink/10 bg-paper p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <label htmlFor={`message-${index}`} className="field-label mb-0">
                Message {String(index + 1).padStart(2, '0')}
              </label>
              <button
                type="button"
                onClick={() => removeMessage(index)}
                disabled={content.messages.length <= MIN_MESSAGES}
                aria-label={`Remove message ${index + 1}`}
                title={
                  content.messages.length <= MIN_MESSAGES
                    ? `Keep at least ${MIN_MESSAGES} messages`
                    : 'Remove this message'
                }
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink/35 transition-colors hover:bg-ink/[0.05] hover:text-[#8a2635] disabled:pointer-events-none disabled:opacity-25"
              >
                <Trash2 size={14} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>
            <textarea
              id={`message-${index}`}
              className="field mt-3 min-h-[104px] resize-y"
              value={message}
              onChange={(event) =>
                update((draft) => {
                  draft.messages[index] = event.target.value
                })
              }
              placeholder="Write it the way you'd say it."
              rows={3}
              maxLength={MAX_LENGTH}
            />
            <div className="mt-1.5 flex justify-end">
              <CharCount value={message.length} max={MAX_LENGTH} />
            </div>
          </div>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        {content.messages.length < MAX_MESSAGES ? (
          <button type="button" onClick={addMessage} className="btn btn-secondary btn-sm">
            <Plus size={14} strokeWidth={1.6} aria-hidden="true" />
            Add another message
          </button>
        ) : (
          <span className="text-xs text-ink/40">You have added the maximum of {MAX_MESSAGES} messages.</span>
        )}
        <span className="text-xs text-ink/40">
          {content.messages.length} of {MAX_MESSAGES} messages
        </span>
      </div>

      <p className="field-hint">
        Tap-to-reveal is built in. Each message is shown on its own page with a small progress mark underneath.
      </p>
    </div>
  )
}
