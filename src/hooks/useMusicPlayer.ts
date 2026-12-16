import { useCallback, useEffect, useRef, useState } from 'react'
import { toast } from '../components/ui/Toast'

const PLAY_ERROR = "This song couldn't play. Check the audio link and try again."

/** One audio element for the whole experience. Playback only starts on a tap. */
export function useMusicPlayer(src: string | undefined) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [hasError, setHasError] = useState(false)

  useEffect(() => {
    setIsPlaying(false)
    setHasError(false)
    const audio = audioRef.current
    if (audio) audio.pause()
  }, [src])

  const toggle = useCallback(async () => {
    const audio = audioRef.current
    if (!audio || !src) return
    if (!audio.paused) {
      audio.pause()
      return
    }
    try {
      await audio.play()
    } catch {
      if (!audio.error) {
        setHasError(true)
        setIsPlaying(false)
        toast(PLAY_ERROR, 'error')
      }
    }
  }, [src])

  const stop = useCallback(() => {
    const audio = audioRef.current
    if (audio) {
      audio.pause()
      try {
        audio.currentTime = 0
      } catch {
        // Some browsers block seeking before metadata is loaded. Pausing is enough.
      }
    }
    setIsPlaying(false)
  }, [])

  const onError = useCallback(() => {
    setHasError(true)
    setIsPlaying(false)
    toast(PLAY_ERROR, 'error')
  }, [])

  return {
    audioRef,
    isPlaying,
    hasError,
    toggle,
    stop,
    onError,
    onPlay: () => setIsPlaying(true),
    onPause: () => setIsPlaying(false),
  }
}
