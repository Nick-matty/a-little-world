import type { StudioTab } from '../types/studio'
import type { GiftContent } from '../types/gift'

export interface ValidationIssue {
  tab: StudioTab
  message: string
}

/** Returns the first thing the sender needs to fix before publishing. */
export function validateForPublish(content: GiftContent, passwordTooShort: boolean): ValidationIssue | null {
  if (!content.recipientName.trim()) {
    return { tab: 'opening', message: "Add your person's name under Opening so the gift feels like theirs." }
  }
  if (!content.senderName.trim()) {
    return { tab: 'opening', message: 'Add your own name under Opening so they know who it is from.' }
  }
  if (!content.opening.title.trim()) {
    return { tab: 'opening', message: "The opening heading can't be empty." }
  }
  if (!content.opening.subtitle.trim()) {
    return { tab: 'opening', message: 'Add the small opening note under the heading.' }
  }
  if (!content.opening.buttonLabel.trim()) {
    return { tab: 'opening', message: 'Give the opening button a short label.' }
  }

  if (content.messages.length < 3) {
    return { tab: 'messages', message: 'Keep at least three messages under Things I wish you knew.' }
  }
  const emptyMessage = content.messages.findIndex((message) => !message.trim())
  if (emptyMessage >= 0) {
    return {
      tab: 'messages',
      message: `Message ${emptyMessage + 1} under Things I wish you knew is empty. Fill it in or remove it.`,
    }
  }

  if (content.hardDays.paragraphs.length < 2) {
    return { tab: 'hard', message: 'Keep at least two paragraphs under Even on the difficult days.' }
  }
  const emptyParagraph = content.hardDays.paragraphs.findIndex((paragraph) => !paragraph.trim())
  if (emptyParagraph >= 0) {
    return {
      tab: 'hard',
      message: `Paragraph ${emptyParagraph + 1} under Even on the difficult days is empty. Fill it in or remove it.`,
    }
  }
  if (!content.hardDays.closing.trim()) {
    return { tab: 'hard', message: 'Add the closing line for Even on the difficult days.' }
  }

  if (!content.letter.salutation.trim()) {
    return { tab: 'letter', message: 'Add a salutation at the start of the letter, like "My dearest,".' }
  }
  const letterParagraphs = content.letter.paragraphs.filter((paragraph) => paragraph.trim())
  if (letterParagraphs.length === 0) {
    return { tab: 'letter', message: 'Write at least one paragraph in the letter.' }
  }
  const emptyLetterParagraph = content.letter.paragraphs.findIndex((paragraph) => !paragraph.trim())
  if (emptyLetterParagraph >= 0) {
    return {
      tab: 'letter',
      message: `Paragraph ${emptyLetterParagraph + 1} in the letter is empty. Fill it in or remove it.`,
    }
  }
  if (!content.letter.closing.trim()) {
    return { tab: 'letter', message: 'Add a sign-off at the end of the letter, like "With all my love,".' }
  }

  if (passwordTooShort) {
    return { tab: 'style', message: 'Choose a password with at least 4 characters, or turn password protection off.' }
  }

  return null
}
