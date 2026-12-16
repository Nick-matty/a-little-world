import {
  DEFAULT_CONTENT,
  HARD_DAYS_HEADING,
  SUGGESTED_HARD_DAYS,
  SUGGESTED_HARD_DAYS_CLOSING,
  SUGGESTED_LETTER,
  SUGGESTED_MESSAGES,
} from '../constants/defaults'
import type { GiftContent, MemoryPhoto } from '../types/gift'
import { normalizeAccent } from './utils'

function cleanPhotos(value: unknown): MemoryPhoto[] {
  if (!Array.isArray(value)) return []
  return value
    .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object')
    .map((item) => ({
      id: typeof item.id === 'string' && item.id ? item.id : `photo-${Math.random().toString(36).slice(2, 10)}`,
      src: typeof item.src === 'string' ? item.src : '',
      title: typeof item.title === 'string' ? item.title : '',
      date: typeof item.date === 'string' ? item.date : '',
      caption: typeof item.caption === 'string' ? item.caption : '',
      description: typeof item.description === 'string' ? item.description : '',
    }))
    .filter((photo) => photo.src.trim().length > 0)
}

function stringArray(value: unknown, fallback: string[]): string[] {
  if (!Array.isArray(value)) return [...fallback]
  return value.filter((item): item is string => typeof item === 'string')
}

/**
 * Fills in missing structure without overwriting fields the sender cleared.
 * Used when loading drafts and saved gifts into the studio.
 */
export function withDefaults(raw: Partial<GiftContent> | null | undefined): GiftContent {
  const input = raw ?? {}
  const base = DEFAULT_CONTENT

  return {
    version: 1,
    recipientName: typeof input.recipientName === 'string' ? input.recipientName : '',
    senderName: typeof input.senderName === 'string' ? input.senderName : '',
    opening: {
      title: typeof input.opening?.title === 'string' ? input.opening.title : base.opening.title,
      subtitle: typeof input.opening?.subtitle === 'string' ? input.opening.subtitle : base.opening.subtitle,
      buttonLabel: typeof input.opening?.buttonLabel === 'string' ? input.opening.buttonLabel : base.opening.buttonLabel,
    },
    messages: stringArray(input.messages, base.messages),
    hardDays: {
      paragraphs: stringArray(input.hardDays?.paragraphs, base.hardDays.paragraphs),
      closing: typeof input.hardDays?.closing === 'string' ? input.hardDays.closing : base.hardDays.closing,
    },
    memories: {
      intro: typeof input.memories?.intro === 'string' ? input.memories.intro : base.memories.intro,
      emptyTitle: typeof input.memories?.emptyTitle === 'string' ? input.memories.emptyTitle : base.memories.emptyTitle,
      emptyText: typeof input.memories?.emptyText === 'string' ? input.memories.emptyText : base.memories.emptyText,
      photos: input.memories && 'photos' in input.memories ? cleanPhotos(input.memories.photos) : [],
    },
    letter: {
      instruction: typeof input.letter?.instruction === 'string' ? input.letter.instruction : base.letter.instruction,
      salutation: typeof input.letter?.salutation === 'string' ? input.letter.salutation : base.letter.salutation,
      paragraphs: stringArray(input.letter?.paragraphs, base.letter.paragraphs),
      closing: typeof input.letter?.closing === 'string' ? input.letter.closing : base.letter.closing,
      signature: typeof input.letter?.signature === 'string' ? input.letter.signature : '',
    },
    theme: {
      accent: normalizeAccent(input.theme?.accent),
    },
    music:
      input.music && typeof input.music.src === 'string' && input.music.src.trim()
        ? { src: input.music.src, title: typeof input.music.title === 'string' ? input.music.title : '' }
        : null,
    passwordProtected: Boolean(input.passwordProtected),
  }
}

/**
 * Makes content safe to show to a recipient. Empty required fields fall back
 * to the suggested wording so a preview never shows broken chapters.
 */
export function forDisplay(raw: unknown): GiftContent {
  const content = withDefaults((raw ?? {}) as Partial<GiftContent>)

  content.opening.title = content.opening.title.trim() ? content.opening.title : DEFAULT_CONTENT.opening.title
  content.opening.subtitle = content.opening.subtitle.trim()
    ? content.opening.subtitle
    : DEFAULT_CONTENT.opening.subtitle
  content.opening.buttonLabel = content.opening.buttonLabel.trim()
    ? content.opening.buttonLabel
    : DEFAULT_CONTENT.opening.buttonLabel

  const messages = content.messages.map((message) => message.trim()).filter(Boolean)
  content.messages = messages.length > 0 ? messages : [...SUGGESTED_MESSAGES]

  const hardParagraphs = content.hardDays.paragraphs.map((p) => p.trim()).filter(Boolean)
  content.hardDays.paragraphs = hardParagraphs.length > 0 ? hardParagraphs : [...SUGGESTED_HARD_DAYS]
  content.hardDays.closing = content.hardDays.closing.trim()
    ? content.hardDays.closing
    : SUGGESTED_HARD_DAYS_CLOSING

  const letterParagraphs = content.letter.paragraphs.map((p) => p.trim()).filter(Boolean)
  content.letter.paragraphs = letterParagraphs.length > 0 ? letterParagraphs : [...SUGGESTED_LETTER]
  content.letter.salutation = content.letter.salutation.trim() ? content.letter.salutation : 'My dearest,'
  content.letter.instruction = content.letter.instruction.trim()
    ? content.letter.instruction
    : "There's something inside for you."
  content.letter.closing = content.letter.closing.trim() ? content.letter.closing : 'With all my love,'

  content.memories.emptyTitle = content.memories.emptyTitle.trim()
    ? content.memories.emptyTitle
    : DEFAULT_CONTENT.memories.emptyTitle
  content.memories.emptyText = content.memories.emptyText.trim()
    ? content.memories.emptyText
    : DEFAULT_CONTENT.memories.emptyText

  content.theme.accent = normalizeAccent(content.theme.accent)

  return content
}

/** Keeps the required chapter heading fixed, even for older saved content. */
export { HARD_DAYS_HEADING }
