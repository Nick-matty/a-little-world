import type { GiftContent } from '../../types/gift'

export interface EditorProps {
  content: GiftContent
  /** Applies a change to a cloned draft and schedules an autosave. */
  update: (mutator: (draft: GiftContent) => void) => void
}
