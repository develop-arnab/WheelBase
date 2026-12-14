/*
  Site settings. All the words on the page live in src/content/site.json,
  which the client edits through the content manager at /admin (see
  docs/CMS.md). This file only adds what is not copy: navigation and the
  booking link.
*/
import type { IconName } from '../components/Icon'
import content from '../content/site.json'

type Item = { icon: IconName; title: string; body: string }

export const copy = content as unknown as Omit<typeof content, 'perks' | 'addons'> & {
  perks: Item[]
  addons: Omit<typeof content.addons, 'items'> & { items: Item[] }
}

export const site = {
  nav: [
    { label: 'Fleet', href: '#fleet' },
    { label: 'Add-ons', href: '#addons' },
    { label: 'How it works', href: '#how' },
    { label: 'Contact', href: '#contact' },
  ],
  /*
    The booking engine. NEEDED FROM THE CLIENT: they have moved from Wheelbase
    and are confirming the new system with the vendor (it may be a widget on
    the Reserve buttons). Put its booking page here (or set VITE_BOOKING_URL).
    "Book now" opens it; each "Reserve now" opens it with ?vehicle=<id> added,
    unless that vehicle has its own bookingUrl in site.json. Until it is set,
    both lead to the contact details.
  */
  booking: {
    url: (import.meta.env.VITE_BOOKING_URL as string | undefined) || '',
    vehicleParam: 'vehicle',
    /** open the booking engine in a new tab */
    newTab: false,
  },
} as const

/*
  Per-vehicle booking code. The booking company (Valara) sends, for each
  vehicle, a <script> and a data-valara-url address. The editor pastes both
  into the vehicle's "Booking code" field. Only the two Valara addresses are
  taken out of what is pasted; the page builds the link and the script tag
  itself, so nothing else in the pasted text can run. The script only works
  on the client's own domains (compasspointerentals.com, dwptllc.com).

  The script's button colours are replaced with the site's (business.bookingColors
  in site.json); the signature part of the address is left exactly as sent.
*/
export type BookingCode = { script: string; url: string }

export function bookingCode(code?: string): BookingCode | null {
  if (!code) return null
  const text = code.replace(/&amp;/g, '&')
  const script = text.match(/https:\/\/api\.valara\.io\/[^"'\s<>]+/)?.[0]
  const url = text.match(/https:\/\/app\.valara\.io\/[^"'\s<>]+/)?.[0]
  if (!script || !url) return null
  const { buttonColor, buttonTextColor } = copy.bookingColors
  const hex = (c: string) => encodeURIComponent(c.startsWith('#') ? c : `#${c}`)
  const recolored = script
    .replace(/([?&]button_color=)[^&]*/, `$1${hex(buttonColor)}`)
    .replace(/([?&]button_text_color=)[^&]*/, `$1${hex(buttonTextColor)}`)
  return { script: recolored, url }
}

const anyBookingCode = () => copy.vehicles.some((v) => bookingCode(v.bookingCode))

/** Where "Reserve now" goes for one vehicle (when it has no booking code). */
export function bookingHref(vehicle?: { id: string; bookingUrl?: string }) {
  if (vehicle?.bookingUrl) return vehicle.bookingUrl
  if (!site.booking.url) return anyBookingCode() ? '#fleet' : '#contact'
  if (!vehicle) return site.booking.url
  const u = new URL(site.booking.url, window.location.href)
  u.searchParams.set(site.booking.vehicleParam, vehicle.id)
  return u.toString()
}

export const bookingTarget = () => (site.booking.newTab && site.booking.url ? { target: '_blank', rel: 'noopener' } : {})

export const tel = (p: string) => `tel:${p.replace(/[^+\d]/g, '')}`
