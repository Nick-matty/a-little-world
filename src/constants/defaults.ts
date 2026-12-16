import type { GiftContent } from '../types/gift'

export const HARD_DAYS_HEADING = 'Even on the difficult days...'

export const ACCENT_PRESETS = [
  { name: 'Burgundy', value: '#5c1b27' },
  { name: 'Rosewood', value: '#8a4650' },
  { name: 'Mauve', value: '#765063' },
  { name: 'Cocoa', value: '#6a4636' },
  { name: 'Ink', value: '#262220' },
] as const

export const DEFAULT_ACCENT = ACCENT_PRESETS[0].value

export const OPENING_TITLE = 'I made something for you.'
export const OPENING_SUBTITLE = 'A little something to remind you how special you are.'
export const OPENING_BUTTON = 'Open your surprise'

export const SUGGESTED_MESSAGES = [
  "I don't think you realize how much lighter my days feel when you're in them. It's not anything big. It's just... you. Your name on my screen. Your voice. The way you say things.",
  'I notice the small things you do. The way you listen, the way you check in, the way you remember details I mentioned once. I don\'t always say it, but I notice. And I\'m grateful for all of it.',
  "Some of my favorite memories with you aren't special occasions at all. They're ordinary. Sitting in the car. Talking about nothing. Laughing at something only we understand. Somehow those moments became the ones I want more of.",
  "I'm still learning how to do this well. How to listen without getting defensive. How to say what I feel instead of making you guess. Thank you for being patient with me while I figure it out.",
  "I want to keep collecting memories with you. New places, new jokes, new versions of us. I don't need every day to be exciting. I just want more days that are ours.",
  "I'm really glad it's you. Out of everyone I could have met, I got to know you. I don't take that lightly. Having you in my life is one of my favorite things about my life.",
]

export const SUGGESTED_HARD_DAYS = [
  "I don't think love is supposed to look perfect all the time. We're two different people, and sometimes we'll get it wrong. We'll misunderstand each other, say the wrong thing, or let a small thing turn into a bigger one.",
  "But I want you to know that a bad day doesn't change how I feel about you. A disagreement doesn't erase the appreciation I have for you. Being upset with each other for a moment doesn't cancel out everything that's good between us.",
  "I'm not asking us to never argue. I'm asking us to keep choosing each other while we work it out. To listen properly. To be honest instead of quiet. To say sorry when we mean it, and to give each other room to be human.",
  "We won't always get it right straight away, and I won't promise that we will. What I can promise is that I'll try to understand you, respect what you feel, and keep learning how to love you better. We can grow through the hard days, not just the easy ones.",
]

export const SUGGESTED_HARD_DAYS_CLOSING =
  "You're worth the effort. On the good days, and especially on the hard ones."

export const SUGGESTED_LETTER = [
  "I'm not great at saying all of this out loud, so I made you this instead. I wanted you to have something you could come back to whenever you need it.",
  "Thank you for being you. For your patience, your softness, and the way you make ordinary days feel a little better. I hope you know how much you're appreciated, even on the days I forget to show it.",
  "I'm looking forward to everything we haven't lived yet. The plans we've made, the ones we haven't thought of yet, and all the quiet, ordinary moments in between.",
]

export const DEFAULT_CONTENT: GiftContent = {
  version: 1,
  recipientName: 'Grace',
  senderName: 'Nick',
  opening: {
    title: OPENING_TITLE,
    subtitle: OPENING_SUBTITLE,
    buttonLabel: OPENING_BUTTON,
  },
  messages: SUGGESTED_MESSAGES,
  hardDays: {
    paragraphs: SUGGESTED_HARD_DAYS,
    closing: SUGGESTED_HARD_DAYS_CLOSING,
  },
  memories: {
    intro: 'A few pages from our story so far.',
    emptyTitle: 'Our pages are still blank.',
    emptyText: 'No photographs here yet — only room for the ones still to come.',
    photos: [],
  },
  letter: {
    instruction: "There's something inside for you.",
    salutation: 'My dearest Grace,',
    paragraphs: SUGGESTED_LETTER,
    closing: 'With all my love,',
    signature: 'Nick',
  },
  theme: { accent: DEFAULT_ACCENT },
  music: null,
  passwordProtected: false,
}

export const CHAPTERS = [
  { id: 'cover', number: '01', title: 'A little surprise', note: 'Where it all begins' },
  { id: 'wish', number: '02', title: 'Things I wish you knew', note: 'Six things I mean' },
  { id: 'hard', number: '03', title: 'Even on the difficult days', note: 'Through the good and the bad' },
  { id: 'memories', number: '04', title: 'Our little memories', note: 'Pages from our story' },
  { id: 'letter', number: '05', title: 'Something I wrote for you', note: 'A letter to keep' },
  { id: 'words', number: '06', title: 'The words I want you to remember', note: 'Seven cards, one promise' },
] as const
