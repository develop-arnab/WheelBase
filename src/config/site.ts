/*
  One place for brand, navigation, contact details and the booking link.
*/
export const site = {
  name: 'Compass Pointe Rentals',
  legalName: 'DWPT LLC',
  region: 'Boston, Cape Cod, Nantucket and Martha’s Vineyard',
  title: 'Our fleet',
  lede: 'Four premium 4x4s, ready for Boston, Cape Cod, Nantucket and Martha’s Vineyard.',
  about:
    'Premium Jeep, INEOS and Land Rover rentals for Boston, Cape Cod and the Islands. Location-specific delivery, extended and seasonal rentals.',
  /* the strip under the title: only claims the client already makes on their own site */
  perks: [
    { icon: 'pin', title: 'Four pick-up points', body: 'Boston, Cape Cod, Martha’s Vineyard and Nantucket' },
    { icon: 'truck', title: 'Delivery available', body: 'Location-specific delivery on request' },
    { icon: 'calendar', title: 'Flexible lengths', body: 'Daily, extended and seasonal rentals' },
    { icon: 'shield', title: 'Premium 4x4s only', body: 'Jeep, INEOS and Land Rover' },
  ],
  /* How booking works */
  steps: [
    { title: 'Choose your vehicle', body: 'Pick the 4x4 that fits your trip, from an open-air Wrangler to the eight-seat Defender.' },
    { title: 'Reserve online', body: 'Choose your dates and pick-up point and confirm your booking online in a few minutes.' },
    { title: 'Pick up or have it delivered', body: 'Collect it at your pick-up point, or ask for delivery to where you are staying.' },
  ],
  nav: [
    { label: 'Fleet', href: '#fleet' },
    { label: 'Locations', href: '#locations' },
    { label: 'How it works', href: '#how' },
    { label: 'Contact', href: '#contact' },
  ],
  /* NEEDED FROM THE CLIENT. Each one appears on the page once it is filled in. */
  contact: {
    phone: '' as string,
    email: '' as string,
  },
  /*
    The booking engine. NEEDED FROM THE CLIENT: the client has moved from
    Wheelbase to a new booking engine. Put its booking page here (or set
    VITE_BOOKING_URL). "Book now" opens it; each "Reserve now" opens it with
    ?vehicle=<id> added, unless that vehicle has its own bookingUrl in
    src/data/fleet.ts. Until it is set, both lead to the contact details.
  */
  booking: {
    url: (import.meta.env.VITE_BOOKING_URL as string | undefined) || '',
    vehicleParam: 'vehicle',
    /** open the booking engine in a new tab */
    newTab: false,
  },
} as const

/** Where "Reserve now" goes for one vehicle. */
export function bookingHref(vehicle?: { id: string; bookingUrl?: string }) {
  if (vehicle?.bookingUrl) return vehicle.bookingUrl
  if (!site.booking.url) return '#contact'
  if (!vehicle) return site.booking.url
  const u = new URL(site.booking.url, window.location.href)
  u.searchParams.set(site.booking.vehicleParam, vehicle.id)
  return u.toString()
}

export const bookingTarget = () => (site.booking.newTab && site.booking.url ? { target: '_blank', rel: 'noopener' } : {})
