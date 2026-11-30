import { useState, type CSSProperties } from 'react'
import images from '../data/images.json'

/*
  One component for every picture on the site.

  Give it an image name from src/data/images.json (made by tools/images.py)
  and it serves AVIF, then WebP, at the width the layout needs, with a
  blurred preview in place until the file arrives. Width and height are
  always set, so nothing jumps as images load.

  `sizes` says how wide the image is drawn, e.g. "(min-width: 768px) 50vw, 100vw".
  `priority` is for the one image that matters for the first screen.
*/
type Entry = { w: number; h: number; widths: number[]; alpha: boolean; preview: string }
const manifest = images as Record<string, Entry>

const BASE = (import.meta.env.BASE_URL as string | undefined) ?? '/'
const url = (name: string, w: number, ext: 'avif' | 'webp') => `${BASE}img/${name}-${w}.${ext}`
const srcSet = (name: string, e: Entry, ext: 'avif' | 'webp') => e.widths.map((w) => `${url(name, w, ext)} ${w}w`).join(', ')

export const hasImage = (name: string) => name in manifest

type Props = {
  name: string
  alt: string
  sizes: string
  priority?: boolean
  className?: string
  style?: CSSProperties
  /** called once the file has loaded (or failed), e.g. to start an animation that needs it */
  onLoad?: () => void
}

export function Picture({ name, alt, sizes, priority, className, style, onLoad }: Props) {
  const e = manifest[name]
  const [loaded, setLoaded] = useState(false)
  if (!e) {
    if (import.meta.env.DEV) console.warn(`Picture: no image named "${name}". Add it under assets/images/ and run tools/images.py.`)
    return null
  }
  const largest = e.widths[e.widths.length - 1]
  return (
    <picture className={className}>
      <source type="image/avif" srcSet={srcSet(name, e, 'avif')} sizes={sizes} />
      <source type="image/webp" srcSet={srcSet(name, e, 'webp')} sizes={sizes} />
      <img
        src={url(name, largest, 'webp')}
        alt={alt}
        width={e.w}
        height={e.h}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : 'auto'}
        onLoad={() => {
          setLoaded(true)
          onLoad?.()
        }}
        onError={onLoad}
        data-loaded={loaded || undefined}
        style={{
          ...style,
          // the blurred preview sits behind the image until it has loaded
          backgroundImage: loaded ? undefined : `url("${e.preview}")`,
          backgroundSize: '100% 100%',
          backgroundRepeat: 'no-repeat',
        }}
      />
    </picture>
  )
}
