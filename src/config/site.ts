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
  Per-vehicle booking (Valara). For each vehicle Valara sent a <script> and a
  data-valara-url address; the editor pastes both into the vehicle's
  "Booking code" field.

  We do not load Valara's script. It waits for the page's DOMContentLoaded
  event, which has already passed by the time React draws the buttons, so it
  would never start; and each copy binds every data-valara-url button with its
  own signature, so four copies would open four windows. Instead the page does
  what that script does (read Dec 15 2026): on click it opens the booking
  address in a full-window frame with ?sig=<that vehicle's signature>&color=
  &text_color=&ref=<this page>, and answers Valara's handshake. Valara checks
  the site's address inside the frame, so it only works on
  compasspointerentals.com and dwptllc.com.

  color / text_color colour the buttons inside Valara's booking window
  (business.bookingColors in site.json; Valara's default is #2999a1 / #FFFFFF).
*/
export type BookingCode = { url: string; sig: string }

export function bookingCode(code?: string): BookingCode | null {
  if (!code) return null
  const text = code.replace(/&amp;/g, '&')
  const script = text.match(/https:\/\/api\.valara\.io\/[^"'\s<>]+/)?.[0]
  const url = text.match(/https:\/\/app\.valara\.io\/[^"'\s<>]+/)?.[0]
  if (!script || !url) return null
  const sig = new URL(script).searchParams.get('sig')
  return sig ? { url, sig } : null
}

/** The address of the booking window for one vehicle, as Valara's script builds it. */
export function bookingFrameSrc(code: BookingCode) {
  const u = new URL(code.url)
  u.searchParams.set('sig', code.sig)
  u.searchParams.set('color', copy.bookingColors.buttonColor)
  u.searchParams.set('text_color', copy.bookingColors.buttonTextColor)
  u.searchParams.set('ref', window.location.href)
  return u.toString()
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

/** A phone link; a 10-digit number gets +1 (US) so it dials from abroad too. */
export const tel = (p: string) => {
  const n = p.replace(/[^+\d]/g, '')
  return `tel:${/^\d{10}$/.test(n) ? `+1${n}` : n}`
}
