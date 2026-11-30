import type { BaseId } from './places'

/*
  The fleet.

  WHAT IS REAL (from the client's current site): new 2025 and 2026 Jeep
  Wrangler Rubicons with premium leather, low miles and a power sky roof,
  in Boston, on Cape Cod, Nantucket and Martha's Vineyard.

  WHAT IS A STAND-IN until the client sends their fleet list: which colours
  they have, the hardtop option, how many Jeeps sit at each pick-up point,
  and the pictures (studio renders of our 3D model until their photos
  arrive). Nothing here shows a price: Wheelbase quotes the real one.

  To go live, each vehicle needs its Wheelbase rental ID in `wheelbaseId`.
*/

export type PaintId = 'red' | 'white' | 'blue' | 'green' | 'grey' | 'navy'
export type Roof = 'sky' | 'hardtop'

/** Paint names are placeholders: replace with the client's colours. */
export const paints: Record<PaintId, { name: string; hex: string }> = {
  red: { name: 'Red', hex: '#b3322c' },
  white: { name: 'White', hex: '#eceee9' },
  blue: { name: 'Blue', hex: '#3f6fb0' },
  green: { name: 'Green', hex: '#5e7a4a' },
  grey: { name: 'Grey', hex: '#8a949c' },
  navy: { name: 'Navy', hex: '#1d3557' },
}

export const roofs: Record<Roof, { name: string }> = {
  sky: { name: 'Power sky roof' },
  hardtop: { name: 'Hardtop' },
}

export type Vehicle = {
  id: string
  year: 2025 | 2026
  base: BaseId
  paint: PaintId
  roof: Roof
  /** This vehicle's rental ID in Wheelbase. When set, Reserve opens this exact Jeep's checkout. */
  wheelbaseId?: string
  /** The client's own photos, as names in src/data/images.json (see tools/images.py). When empty, renders of the matching paint and roof are used. */
  photos?: string[]
}

/** The family every vehicle belongs to, as the client describes it. */
export const FAMILY = 'Jeep Wrangler Rubicon'
/** The 3D model behind the stand-in renders is the 2-door. Confirm with the client. */
export const MODEL = 'Wrangler Rubicon'

/** Badges shown on every card. Seats and transmission are unconfirmed: check with the client. */
export const SPECS = {
  drive: '4x4',
  transmission: 'Automatic',
  seats: 4,
} as const

/** What a vehicle is called on the page, e.g. "Red Rubicon, power sky roof". */
export const titleOf = (v: Vehicle) => `${paints[v.paint].name} ${MODEL}`

/** Image names for a vehicle: the client's photos when supplied, otherwise renders of its paint and roof. */
export function photosOf(v: Vehicle): string[] {
  if (v.photos?.length) return v.photos
  const at = (angle: string) => `fleet/${v.paint}-${v.roof}-${angle}`
  // side and front renders exist for the sky-roof versions only
  return v.roof === 'sky' ? [at('card'), at('side'), at('front')] : [at('card')]
}

/** The model years in the fleet, as "2025–2026" (or a single year). */
export function yearSpan() {
  const ys = fleet.map((v) => v.year)
  const lo = Math.min(...ys)
  const hi = Math.max(...ys)
  return lo === hi ? `${lo}` : `${lo}–${hi}`
}

/* Stand-in fleet: one Jeep per paint and roof spread across the four pick-up points. */
export const fleet: Vehicle[] = [
  { id: 'nantucket-red', year: 2026, base: 'nantucket', paint: 'red', roof: 'sky' },
  { id: 'nantucket-white', year: 2026, base: 'nantucket', paint: 'white', roof: 'hardtop' },
  { id: 'nantucket-navy', year: 2025, base: 'nantucket', paint: 'navy', roof: 'sky' },
  { id: 'vineyard-blue', year: 2026, base: 'marthas-vineyard', paint: 'blue', roof: 'sky' },
  { id: 'vineyard-red', year: 2026, base: 'marthas-vineyard', paint: 'red', roof: 'hardtop' },
  { id: 'vineyard-green', year: 2025, base: 'marthas-vineyard', paint: 'green', roof: 'sky' },
  { id: 'cape-grey', year: 2026, base: 'cape-cod', paint: 'grey', roof: 'hardtop' },
  { id: 'cape-navy', year: 2026, base: 'cape-cod', paint: 'navy', roof: 'sky' },
  { id: 'cape-white', year: 2025, base: 'cape-cod', paint: 'white', roof: 'sky' },
  { id: 'boston-navy', year: 2026, base: 'boston', paint: 'navy', roof: 'hardtop' },
  { id: 'boston-red', year: 2025, base: 'boston', paint: 'red', roof: 'sky' },
]

export const vehicleById = (id: string | null) => fleet.find((v) => v.id === id) ?? null
export const fleetAt = (base: BaseId) => fleet.filter((v) => v.base === base)
