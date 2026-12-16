export type StudioTab = 'opening' | 'messages' | 'hard' | 'letter' | 'memories' | 'style'

export interface StudioTabMeta {
  id: StudioTab
  number: string
  label: string
  title: string
  intro: string
}

export const STUDIO_TABS: StudioTabMeta[] = [
  {
    id: 'opening',
    number: '01',
    label: 'Opening',
    title: 'The first screen',
    intro: 'This is the very first thing they will see. Keep it simple and warm.',
  },
  {
    id: 'messages',
    number: '02',
    label: 'Messages',
    title: 'Things I wish you knew',
    intro: 'These show up one at a time in chapter two. Write like you talk. Short is fine.',
  },
  {
    id: 'hard',
    number: '03',
    label: 'Hard days',
    title: 'Even on the difficult days',
    intro: 'The heading is fixed. Write the part underneath it: plain, honest, and without promises no one can keep.',
  },
  {
    id: 'letter',
    number: '04',
    label: 'The letter',
    title: 'Something I wrote for you',
    intro: 'This becomes a letter inside an envelope. It can be short. It just has to sound like you.',
  },
  {
    id: 'memories',
    number: '05',
    label: 'Memories',
    title: 'Our little memories',
    intro: 'Add your own photographs and write what makes each one matter. If you add none, the gallery shows a quiet empty page instead.',
  },
  {
    id: 'style',
    number: '06',
    label: 'Look & access',
    title: 'The finishing touches',
    intro: 'Choose the accent colour, add a song if you want one, and decide whether the link needs a password.',
  },
]
