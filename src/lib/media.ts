const MAX_IMAGE_BYTES = 25 * 1024 * 1024
const MAX_AUDIO_BYTES = 6 * 1024 * 1024
const MAX_IMAGE_EDGE = 1800
const AUDIO_EXTENSION = /\.(mp3|m4a|aac|ogg|oga|wav|webm)$/i

export function readFileAsDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result ?? ''))
    reader.onerror = () => reject(new Error('The file could not be read. Please try another one.'))
    reader.readAsDataURL(file)
  })
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error("That image couldn't be opened. Try a JPG, PNG or WebP file."))
    image.src = src
  })
}

/**
 * Resizes and compresses a photo in the browser before it is stored or uploaded.
 * This keeps mobile page loads quick without asking the sender to edit anything.
 */
export async function optimizeImage(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose an image file.')
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error('That photo is larger than 25 MB. Please choose a smaller one.')
  }

  const source = await readFileAsDataUrl(file)
  const image = await loadImage(source)

  const width = image.naturalWidth || image.width
  const height = image.naturalHeight || image.height
  if (!width || !height) {
    throw new Error("That image couldn't be read. Please try another one.")
  }

  const scale = Math.min(1, MAX_IMAGE_EDGE / Math.max(width, height))
  const targetWidth = Math.max(1, Math.round(width * scale))
  const targetHeight = Math.max(1, Math.round(height * scale))

  const canvas = document.createElement('canvas')
  canvas.width = targetWidth
  canvas.height = targetHeight

  const context = canvas.getContext('2d')
  if (!context) throw new Error('Your browser could not prepare that photo.')

  // A warm white base keeps transparent PNGs from turning black in the JPEG.
  context.fillStyle = '#fffdf8'
  context.fillRect(0, 0, targetWidth, targetHeight)
  context.imageSmoothingEnabled = true
  context.imageSmoothingQuality = 'high'
  context.drawImage(image, 0, 0, targetWidth, targetHeight)

  const result = canvas.toDataURL('image/jpeg', 0.86)
  if (!result || result === 'data:,') {
    throw new Error("That image couldn't be prepared. Please try another one.")
  }
  return result
}

export function isSupportedAudio(file: File): boolean {
  return file.type.startsWith('audio/') || AUDIO_EXTENSION.test(file.name)
}

export async function readAudioFile(file: File): Promise<string> {
  if (!isSupportedAudio(file)) {
    throw new Error('Please choose an MP3, M4A, OGG or WAV audio file.')
  }
  if (file.size > MAX_AUDIO_BYTES) {
    throw new Error('That audio file is larger than 6 MB. Try a shorter clip or paste a music link instead.')
  }
  return readFileAsDataUrl(file)
}

export function dataUrlToBlob(dataUrl: string): Blob {
  const match = /^data:([^;,]*)(;base64)?,(.*)$/s.exec(dataUrl)
  if (!match) throw new Error('The uploaded file is not in a valid format.')

  const mime = match[1]?.trim() || 'application/octet-stream'
  const isBase64 = Boolean(match[2])
  const payload = match[3] ?? ''

  if (!isBase64) {
    return new Blob([decodeURIComponent(payload)], { type: mime })
  }

  const binary = atob(payload)
  const bytes = new Uint8Array(binary.length)
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index)
  }
  return new Blob([bytes], { type: mime })
}
