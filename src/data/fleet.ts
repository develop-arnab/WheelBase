/*
  The fleet: four vehicles on Nantucket (from the client, Dec 2026): two Jeep
  Wrangler Rubicons, an INEOS Grenadier and a Land Rover Defender 130.

  The words and photos for each vehicle are in src/content/vehicles/, one file
  per vehicle (editable in the content manager, which can also add and remove
  them). Photos are the client's own, resized by
  tools/photos.py. The Wrangler seat count and the Defender highlights are
  unconfirmed: the client should check them.
*/
import { copy } from '../config/site'

export type Vehicle = {
  /** the file's name; used in booking links */
  id: string
  /** Jeep, INEOS, ...; each different one gets a filter */
  make: string
  name: string
  /** 1 is shown first */
  order: number
  /** one line under the name, in the accent colour */
  kind: string
  /** the short marketing line */
  blurb: string
  seats: string
  drive: string
  transmission: string
  /** three features true of every vehicle of this model */
  highlights: string[]
  /** cover photo for the card, then the photos in the gallery (paths under /photos) */
  image: string
  gallery: string[]
  /** the booking company's script and data-valara-url for this vehicle (pasted as sent) */
  bookingCode?: string
  /** link into the booking engine for this vehicle; empty means site.booking.url */
  bookingUrl?: string
}

export const fleet = copy.vehicles
