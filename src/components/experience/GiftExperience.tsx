import { AnimatePresence, motion, useReducedMotion, type Variants } from 'framer-motion'
import { useEffect, useState, type CSSProperties } from 'react'
import { useMusicPlayer } from '../../hooks/useMusicPlayer'
import type { GiftRecord } from '../../types/gift'
import { Cover } from './Cover'
import { ExperienceHeader } from './ExperienceHeader'
import { ChapterMenu } from './ChapterMenu'
import { WishYouKnew } from './chapters/WishYouKnew'
import { HardDays } from './chapters/HardDays'
import { MemoriesChapter } from './chapters/MemoriesChapter'
import { LetterChapter } from './chapters/LetterChapter'
import { RememberCards } from './chapters/RememberCards'

interface GiftExperienceProps {
  gift: GiftRecord
  /** Shown only in preview mode so the sender can return to the studio. */
  onExitPreview?: () => void
}

const pageVariants: Variants = {
  enter: { opacity: 0, y: 12 },
  center: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } },
  exit: { opacity: 0, y: -8, transition: { duration: 0.24, ease: 'easeIn' } },
}

export function GiftExperience({ gift, onExitPreview }: GiftExperienceProps) {
  const reduceMotion = useReducedMotion()
  const content = gift.content

  const [opened, setOpened] = useState(false)
  const [chapter, setChapter] = useState(0)
  const [menuOpen, setMenuOpen] = useState(false)
  const [runId, setRunId] = useState(0)

  const musicSrc = content.music?.src
  const player = useMusicPlayer(musicSrc)
  const music =
    musicSrc && !player.hasError
      ? { playing: player.isPlaying, onToggle: () => void player.toggle(), title: content.music?.title }
      : null

  const isCards = opened && chapter === 4

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
  }, [chapter, opened, runId])

  const goToChapter = (nextIndex: number) => {
    setMenuOpen(false)
    if (nextIndex === chapter) {
      setRunId((value) => value + 1)
    } else {
      setChapter(nextIndex)
    }
  }

  const goToCover = () => {
    player.stop()
    setMenuOpen(false)
    setOpened(false)
    setChapter(0)
    setRunId((value) => value + 1)
  }

  const openExperience = () => {
    setOpened(true)
    setChapter(0)
  }

  return (
    <div
      className="min-h-[100svh] w-full max-w-[100vw] overflow-x-hidden bg-ivory text-ink"
      style={{ '--accent': content.theme.accent } as CSSProperties}
    >
      {musicSrc ? (
        <audio
          ref={player.audioRef}
          src={musicSrc}
          loop
          preload="none"
          onPlay={player.onPlay}
          onPause={player.onPause}
          onError={player.onError}
        />
      ) : null}

      <AnimatePresence mode="wait">
        {!opened ? (
          <Cover key={`cover-${runId}`} content={content} onOpen={openExperience} music={music} onExitPreview={onExitPreview} />
        ) : (
          <motion.div
            key={`journey-${runId}`}
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0.15 : 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            {!isCards ? (
              <ExperienceHeader
                recipientName={content.recipientName}
                chapterIndex={chapter}
                onOpenMenu={() => setMenuOpen(true)}
                onReplay={goToCover}
                music={music}
                onExitPreview={onExitPreview}
              />
            ) : null}

            <div className={!isCards ? 'pt-16' : undefined}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={`chapter-${chapter}-${runId}`}
                  variants={pageVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                >
                  {chapter === 0 ? (
                    <WishYouKnew messages={content.messages} onContinue={() => goToChapter(1)} />
                  ) : null}

                  {chapter === 1 ? (
                    <HardDays
                      paragraphs={content.hardDays.paragraphs}
                      closing={content.hardDays.closing}
                      onBack={() => goToChapter(0)}
                      onContinue={() => goToChapter(2)}
                    />
                  ) : null}

                  {chapter === 2 ? (
                    <MemoriesChapter
                      memories={content.memories}
                      onBack={() => goToChapter(1)}
                      onContinue={() => goToChapter(3)}
                    />
                  ) : null}

                  {chapter === 3 ? (
                    <LetterChapter
                      letter={content.letter}
                      recipientName={content.recipientName}
                      senderName={content.senderName}
                      onBack={() => goToChapter(2)}
                      onContinue={() => goToChapter(4)}
                    />
                  ) : null}

                  {chapter === 4 ? (
                    <RememberCards
                      onOpenMenu={() => setMenuOpen(true)}
                      onReplay={goToCover}
                      onBackToChapters={() => goToChapter(3)}
                      music={music}
                      onExitPreview={onExitPreview}
                    />
                  ) : null}
                </motion.div>
              </AnimatePresence>
            </div>

            <ChapterMenu
              open={menuOpen}
              onClose={() => setMenuOpen(false)}
              currentChapter={chapter + 1}
              onGoCover={goToCover}
              onGoChapter={goToChapter}
              onReplay={goToCover}
              music={music}
              onExitPreview={onExitPreview}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
