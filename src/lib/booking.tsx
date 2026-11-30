import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { wheelbase } from '../config/site'
import { vehicleById, type Vehicle } from '../data/fleet'
import type { BaseId } from '../data/places'

/*
  Booking state for the landing page.

  The hero search sets a location and dates; the fleet grid filters by them;
  every Reserve button opens the reserve panel with its vehicle pre-selected.
  The open vehicle is mirrored in the address bar (?vehicle=<id>), so a link
  to one Jeep opens straight onto it.
*/

export type Search = { location: BaseId | null; from: string | null; to: string | null }

type Booking = {
  search: Search
  setSearch: (s: Partial<Search>) => void
  /** the vehicle in the reserve panel, or null when it is closed */
  reserving: Vehicle | null
  reserve: (vehicleId: string) => void
  close: () => void
}

const Ctx = createContext<Booking | null>(null)

const readVehicle = () => (typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('vehicle'))

function writeVehicle(id: string | null) {
  const url = new URL(window.location.href)
  if (id) url.searchParams.set('vehicle', id)
  else url.searchParams.delete('vehicle')
  window.history.replaceState(null, '', url)
}

export function BookingProvider({ children }: { children: ReactNode }) {
  const [search, set] = useState<Search>({ location: null, from: null, to: null })
  const [reservingId, setReservingId] = useState<string | null>(() => (vehicleById(readVehicle()) ? readVehicle() : null))

  const setSearch = useCallback((s: Partial<Search>) => set((o) => ({ ...o, ...s })), [])
  const reserve = useCallback((id: string) => {
    setReservingId(id)
    writeVehicle(id)
  }, [])
  const close = useCallback(() => {
    setReservingId(null)
    writeVehicle(null)
  }, [])

  // back/forward between ?vehicle= links
  useEffect(() => {
    const on = () => setReservingId(vehicleById(readVehicle()) ? readVehicle() : null)
    window.addEventListener('popstate', on)
    return () => window.removeEventListener('popstate', on)
  }, [])

  const value = useMemo(() => ({ search, setSearch, reserving: vehicleById(reservingId), reserve, close }), [search, setSearch, reservingId, reserve, close])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useBooking() {
  const b = useContext(Ctx)
  if (!b) throw new Error('useBooking outside BookingProvider')
  return b
}

/** What a reservation hands to the booking system. */
export type Reservation = {
  vehicle_id: string
  /** Wheelbase rental ID, when the client has supplied it */
  rental_id: string | null
  location: BaseId
  pickup_date: string
  return_date: string
}

export const reservationFor = (v: Vehicle, from: string, to: string): Reservation => ({
  vehicle_id: v.id,
  rental_id: v.wheelbaseId ?? null,
  location: v.base,
  pickup_date: from,
  return_date: to,
})

/** Query string Wheelbase reads on load: dates for its date picker, plus our own vehicle reference. */
export function reservationQuery(r: Reservation) {
  const q = new URLSearchParams()
  q.set('wb_from', r.pickup_date)
  q.set('wb_to', r.return_date)
  q.set('vehicle', r.vehicle_id)
  if (r.rental_id) q.set('rental_id', r.rental_id)
  return q
}

/*
  Wheelbase's hosted store, for handoff 'redirect'. It takes only the
  documented parameters: dealer, store type (it defaults to RVs, so "auto"
  is required for cars), theme and the wb_from / wb_to dates. It can't open
  one particular vehicle; the embedded <listing-details> can.
*/
export function hostedCheckoutUrl(r: Reservation) {
  const t = wheelbase.theme
  const q = new URLSearchParams({
    dealer_id: wheelbase.dealerId,
    store_type: wheelbase.storeType,
    locale: wheelbase.locale,
    primary_color: t.primaryColor,
    secondary_color: t.secondaryColor,
    text_color: t.textColor,
    text_secondary_color: t.textSecondaryColor,
    surface_color: t.surfaceColor,
    card_color: t.cardColor,
    border_color: t.borderColor,
    wb_from: r.pickup_date,
    wb_to: r.return_date,
  })
  return `${wheelbase.hostedUrl}?${q}`
}

/** Tells anything listening (analytics, tag manager) that a reservation started. */
export function announce(r: Reservation) {
  window.dispatchEvent(new CustomEvent('pjr:reserve', { detail: r }))
  const w = window as unknown as { dataLayer?: unknown[] }
  w.dataLayer?.push({ event: 'reserve_start', ...r })
}
