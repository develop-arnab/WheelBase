# Compass Pointe Rentals

The landing page for Compass Pointe Rentals (DWPT LLC): Jeep Wrangler Rubicon rentals in Boston,
Cape Cod, Nantucket and Martha's Vineyard. React 19, TypeScript, Vite and plain CSS. Booking
is handed to Wheelbase.

The design direction and the phases are in [`docs/PLAN.md`](docs/PLAN.md).

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-checks, then builds to dist/
```

## Turn on live booking

Copy `.env.example` to `.env.local` and set `VITE_WHEELBASE_DEALER_ID`. Reserve then opens the
live Wheelbase store inside the reserve panel, themed with the site's colours
(`src/config/site.ts`). Add each vehicle's Wheelbase rental ID as `wheelbaseId` in
`src/data/fleet.ts` and Reserve opens that exact Jeep instead.

## Pictures

Source pictures go in `assets/images/` (any folder structure). Then:

```bash
python3 tools/images.py       # needs Pillow 11.2+: pip install --upgrade pillow
```

It writes resized AVIF and WebP copies to `public/img/` and lists each picture, with a small
blurred preview, in `src/data/images.json`. Pages use them by name through `<Picture>`
(`src/components/Picture.tsx`), e.g. `<Picture name="fleet/red-sky-card" … />`. Phone photos
are turned upright and their location data is removed.

The pictures there now are studio renders of a 3D model, standing in until the client's photos
arrive.

## Where things are

```
src/
  styles/tokens.css        colours, type scale, spacing, radii, motion (start here)
  styles/base.css          resets, type roles, grid, buttons
  styles/sections.css      the shared section and heading system
  components/Hero.tsx      first screen
  components/HeroCar.tsx   the Jeep that drives in (body and wheels from assets/images/hero/)
  components/Fleet.tsx     the fleet grid and its filters
  components/Reserve.tsx   the reserve panel and the Wheelbase handoff
  components/Rubicon.tsx   Inside the Rubicon
  components/Info.tsx      how it works, FAQ, closing band
  components/MobileBar.tsx phones: the Reserve bar at the bottom of the screen
  components/Picture.tsx   every image on the site
  config/site.ts           brand, navigation, contact details, Wheelbase settings
  data/fleet.ts            the fleet (stand-in until the client's list arrives)
  data/places.ts           the four pick-up points
  lib/booking.tsx          search and reservation state, Wheelbase URLs
  lib/wheelbase.ts         loads the Wheelbase widget script
assets/images/             source pictures
public/img/                generated pictures (don't edit by hand)
tools/images.py            the picture pipeline
```
