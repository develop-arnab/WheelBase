/*
  Vehicle photos (the list itself is photos.json, shared with
  tools/fetch-photos.mjs).

  Stand-ins until the client's own photos arrive: free-to-use stock pictures
  under the Unsplash and Pexels licences (free for commercial use, no
  permission needed). Sources: assets/images/CREDITS.md.

  Each photo is served from the project once it has been downloaded and
  processed (`node tools/fetch-photos.mjs`, then `python3 tools/images.py`);
  until then it loads straight from the photo site's image server, at the
  width each screen needs.

  To use the client's photos: put them in assets/images/fleet/, run
  tools/images.py, and point `local` in photos.json at their names.
*/
import list from './photos.json'

export type PhotoId = keyof typeof list

export type Photo = {
  /** name in src/data/images.json once the file is in the project */
  local: string
  /** the photo site's image server, at a given width in pixels */
  remote: (w: number) => string
  /** the original's aspect ratio (width / height), so the layout never jumps */
  ratio: number
  alt: string
  /** CSS object-position: where to keep the car when the photo is cropped to the card */
  focus?: string
  /** enlarge a photo whose car is small in the frame (1 = as shot), around `focus` */
  zoom?: number
}

export const remoteUrl = (source: string, key: string, w: number) =>
  source === 'pexels'
    ? `https://images.pexels.com/photos/${key}/pexels-photo-${key}.jpeg?auto=compress&cs=tinysrgb&w=${w}`
    : `https://images.unsplash.com/photo-${key}?w=${w}&q=72&auto=format&fit=crop`

export const photos = Object.fromEntries(
  Object.entries(list).map(([id, p]) => [id, { ...p, remote: (w: number) => remoteUrl(p.source, p.key, w) }]),
) as unknown as Record<PhotoId, Photo>
