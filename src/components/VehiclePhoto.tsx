import { hasImage, Picture } from './Picture'
import { photos, type PhotoId } from '../data/photos'

/*
  A vehicle photo: the project's own processed copy when it exists
  (tools/fetch-photos.mjs + tools/images.py), otherwise straight from the
  photo site at the width the layout needs.
*/
const WIDTHS = [400, 600, 800, 1200, 1600]

type Props = { id: PhotoId; sizes: string; priority?: boolean; className?: string }

export function VehiclePhoto({ id, sizes, priority, className }: Props) {
  const p = photos[id]
  const style = {
    objectPosition: p.focus,
    ...(p.zoom ? { transform: `scale(${p.zoom})`, transformOrigin: p.focus ?? '50% 50%' } : {}),
  }
  if (hasImage(p.local)) return <Picture name={p.local} alt={p.alt} sizes={sizes} priority={priority} className={className} style={style} />
  const h = Math.round(1600 / p.ratio)
  return (
    <picture className={className}>
      <img
        src={p.remote(1200)}
        srcSet={WIDTHS.map((w) => `${p.remote(w)} ${w}w`).join(', ')}
        sizes={sizes}
        alt={p.alt}
        width={1600}
        height={h}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
        style={style}
      />
    </picture>
  )
}
