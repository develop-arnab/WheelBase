/*
  Every word and photo on the page. Each vehicle and each section is one small
  JSON file here, so the content manager (/admin) can show one short form for
  each. This file only gathers them.
*/
import type { IconName } from '../components/Icon'
import type { Vehicle } from '../data/fleet'

export type Item = { icon: IconName; title: string; body: string }

type Top = { title: string; lede: string; photo: string; perks: Item[] }
type AddOns = { title: string; lede: string; photo: string; photoAlt: string; items: Item[]; note?: string }
type How = { title: string; lede: string; steps: { title: string; body: string }[] }
type Closing = { title: string; lede: string; photo: string }
type Business = { name: string; legalName: string; location: string; phone?: string; email?: string; about: string; tagline: string }
type Booking = { book: string; reserve: string; buttonColor: string; buttonTextColor: string }

const found = import.meta.glob('./*/*.json', { eager: true, import: 'default' })

/** 'vehicles/land-rover-defender-130' -> what is in that file */
const files: Record<string, unknown> = Object.fromEntries(Object.entries(found).map(([path, data]) => [path.slice(2, -5), data]))

/* where the photos are when the content comes from S3; empty: on this site */
let photoBase = ''
const placed = (value: unknown): unknown => {
  if (typeof value === 'string') return value.startsWith('/photos/') ? photoBase + value : value
  if (Array.isArray(value)) return value.map(placed)
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, placed(v)]))
  return value
}

function gather() {
  const get = <T,>(path: string) => placed(files[path]) as T
  const top = get<Top>('sections/top')
  const addons = get<AddOns>('sections/addons')
  const closing = get<Closing>('sections/closing')
  const booking = get<Booking>('settings/booking')
  const vehicles = Object.keys(files)
    .filter((path) => path.startsWith('vehicles/'))
    .map((path): Vehicle => {
      const v = get<Vehicle>(path)
      // a photo or list left empty in the editor is missing from the file
      const photos = (v.gallery ?? []).filter(Boolean)
      const image = v.image || photos[0] || ''
      return { ...v, name: v.name ?? '', id: path.slice('vehicles/'.length), highlights: v.highlights ?? [], image, gallery: photos.length ? photos : image ? [image] : [] }
    })
    .sort((a, b) => (a.order ?? 99) - (b.order ?? 99) || a.name.localeCompare(b.name))

  return {
    business: get<Business>('settings/business'),
    buttons: { book: booking.book, reserve: booking.reserve },
    bookingColors: { buttonColor: booking.buttonColor, buttonTextColor: booking.buttonTextColor },
    fleetIntro: { title: top.title, lede: top.lede },
    images: { banner: top.photo, addons: addons.photo, addonsAlt: addons.photoAlt, closing: closing.photo },
    perks: top.perks ?? [],
    vehicles,
    addons: { ...addons, items: addons.items ?? [] },
    how: { ...get<How>('sections/how'), steps: get<How>('sections/how').steps ?? [] },
    closing,
  }
}

export const copy = gather()

/** Preview in the content manager only: show unsaved content in place of one file's. */
export function setContent(path: string, data: unknown) {
  files[path] = data
  refresh()
}

function refresh() {
  const next = gather()
  copy.vehicles.splice(0, copy.vehicles.length, ...next.vehicles) // data/fleet.ts holds this same list
  Object.assign(copy, next, { vehicles: copy.vehicles })
}

/**
 * The published content in S3 (public/aws.json says where), read before the page
 * is drawn. Without it, or if it cannot be read, the copy built into the site shows.
 */
export async function loadContent() {
  try {
    const { contentUrl } = (await (await fetch('/aws.json', { cache: 'no-cache' })).json()) as { contentUrl?: string }
    if (!contentUrl) return
    const base = contentUrl.replace(/\/+$/, '')
    const response = await fetch(`${base}/content.json`, { cache: 'no-cache', signal: AbortSignal.timeout(5000) })
    if (!response.ok) throw new Error(`content.json: ${response.status}`)
    const live = (await response.json()) as Record<string, unknown>
    // a vehicle deleted in the editor must not come back from the built-in copy
    for (const path of Object.keys(files)) if (path.startsWith('vehicles/')) delete files[path]
    Object.assign(files, live)
    photoBase = base
    refresh()
  } catch (error) {
    console.warn('Showing the built-in content:', error)
  }
}
