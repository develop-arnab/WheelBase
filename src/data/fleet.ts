/*
  The fleet: four vehicles (from the client, Dec 2026): two Jeep Wrangler
  Rubicons, an INEOS Grenadier and a Land Rover Defender 130.

  Photos are stock pictures standing in until the client's own arrive (see
  src/data/photos.ts). Specs are only those true of every vehicle of the
  model; items marked CONFIRM need the client to check them.
*/
import type { PhotoId } from './photos'

export type Make = 'jeep' | 'ineos' | 'land-rover'

export const makes: Record<Make, string> = {
  jeep: 'Jeep',
  ineos: 'INEOS',
  'land-rover': 'Land Rover',
}

export type Spec = { icon: 'seat' | 'axle' | 'gearbox'; label: string }

export type Vehicle = {
  id: string
  make: Make
  name: string
  /** one line under the name, in the accent colour */
  kind: string
  /** the short marketing line the client asked for */
  blurb: string
  specs: Spec[]
  /** three features true of every vehicle of this model */
  highlights: string[]
  photo: PhotoId
  /** link into the booking engine for this vehicle; falls back to site.booking.url */
  bookingUrl?: string
}

export const fleet: Vehicle[] = [
  {
    id: 'jeep-wrangler-rubicon-1',
    make: 'jeep',
    name: 'Jeep Wrangler Rubicon',
    kind: 'Open-air 4x4',
    blurb: 'The icon of open-air driving. Slide the roof back and take the long way to the beach.',
    specs: [
      { icon: 'seat', label: '5 seats' }, // CONFIRM: 4 for the 2-door, 5 for the 4-door
      { icon: 'axle', label: '4x4' },
      { icon: 'gearbox', label: 'Automatic' }, // CONFIRM
    ],
    highlights: ['Rock-Trac 4x4 with locking differentials', 'Removable roof panels and doors', 'Trail Rated off-road capability'],
    photo: 'jeep-white',
  },
  {
    id: 'jeep-wrangler-rubicon-2',
    make: 'jeep',
    name: 'Jeep Wrangler Rubicon',
    kind: 'Open-air 4x4',
    blurb: 'Trail-rated and made for summer: sand roads, harbour towns and sunsets with the top down.',
    specs: [
      { icon: 'seat', label: '5 seats' }, // CONFIRM
      { icon: 'axle', label: '4x4' },
      { icon: 'gearbox', label: 'Automatic' }, // CONFIRM
    ],
    highlights: ['Rock-Trac 4x4 with locking differentials', 'Removable roof panels and doors', 'Trail Rated off-road capability'],
    photo: 'jeep-orange',
  },
  {
    id: 'ineos-grenadier',
    make: 'ineos',
    name: 'INEOS Grenadier',
    kind: 'Purpose-built 4x4',
    blurb: 'Built from the ground up for going anywhere, with a BMW straight-six and a cabin made for adventure.',
    specs: [
      { icon: 'seat', label: '5 seats' },
      { icon: 'axle', label: '4x4' },
      { icon: 'gearbox', label: 'Automatic' },
    ],
    highlights: ['BMW 3.0-litre straight-six', 'Permanent four-wheel drive', 'Ladder-frame chassis built for rough tracks'],
    photo: 'grenadier-white',
  },
  {
    id: 'land-rover-defender-130',
    make: 'land-rover',
    name: 'Land Rover Defender 130',
    kind: 'Eight-seat luxury 4x4',
    blurb: 'Room for eight and all the beach gear, with Defender comfort and capability on any road.',
    specs: [
      { icon: 'seat', label: '8 seats' },
      { icon: 'axle', label: '4x4' },
      { icon: 'gearbox', label: 'Automatic' },
    ],
    highlights: ['Three rows, eight full-size seats', 'Terrain Response for sand, mud and snow', 'Electronic air suspension'],
    photo: 'defender-green',
  },
]
