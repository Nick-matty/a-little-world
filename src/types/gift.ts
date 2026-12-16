export interface MemoryPhoto {
  id: string
  src: string
  title: string
  date: string
  caption: string
  description: string
}

export interface OpeningContent {
  title: string
  subtitle: string
  buttonLabel: string
}

export interface HardDaysContent {
  paragraphs: string[]
  closing: string
}

export interface MemoriesContent {
  intro: string
  emptyTitle: string
  emptyText: string
  photos: MemoryPhoto[]
}

export interface LetterContent {
  instruction: string
  salutation: string
  paragraphs: string[]
  closing: string
  signature: string
}

export interface MusicContent {
  src: string
  title: string
}

export interface ThemeContent {
  accent: string
}

export interface GiftContent {
  version: 1
  recipientName: string
  senderName: string
  opening: OpeningContent
  messages: string[]
  hardDays: HardDaysContent
  memories: MemoriesContent
  letter: LetterContent
  theme: ThemeContent
  music: MusicContent | null
  passwordProtected: boolean
}

export interface GiftRecord {
  slug: string
  content: GiftContent
  passwordProtected: boolean
  updatedAt?: string
}

export type GetGiftResult =
  | { status: 'ok'; gift: GiftRecord }
  | { status: 'locked' }
  | { status: 'not_found' }

export interface EditGiftData {
  slug: string
  content: GiftContent
  passwordProtected: boolean
}

export interface PublishGiftInput {
  slug?: string
  content: GiftContent
  editToken?: string
  /** Used only when changePassword is true. null removes the password. */
  password?: string | null
  changePassword?: boolean
}

export interface PublishGiftResult {
  slug: string
  content: GiftContent
  editToken: string
  mode: 'cloud' | 'local'
  passwordProtected: boolean
}
