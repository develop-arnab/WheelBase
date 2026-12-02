# Compass Pointe Rentals

The fleet page for Compass Pointe Rentals (DWPT LLC): a Jeep Wrangler Rubicon pair, an INEOS
Grenadier and a Land Rover Defender 130, for Boston, Cape Cod, Nantucket and Martha's Vineyard.
Laid out after the client's reference (exoticsbylegacy.com/fleet), in a light theme, with no
animation. React 19, TypeScript, Vite and plain CSS.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173  (add -- --host to open it on your phone)
npm run build      # type-checks, then builds to dist/
```

## Booking

The client has moved off Wheelbase to a new booking engine. Put its booking page in
`.env.local` as `VITE_BOOKING_URL` (see `.env.example`) or in `src/config/site.ts`.
"Book now" opens it; each "Reserve now" opens it with `?vehicle=<id>` added, or a vehicle's own
`bookingUrl` from `src/data/fleet.ts`. Until it is set, both lead to the contact details.

## Photos

Stand-in stock photos (free for commercial use; sources in `assets/images/CREDITS.md`) until the
client's arrive. They load from Unsplash and Pexels until you download them:

```bash
node tools/fetch-photos.mjs   # saves them to assets/images/fleet/
python3 tools/images.py       # makes AVIF/WebP copies in public/img/ (needs Pillow 11.2+)
```

After that the site serves its own copies. For the client's photos: put them in
`assets/images/fleet/`, run `tools/images.py`, and point `local` in `src/data/photos.json` at
them. `focus` and `zoom` there frame each photo in its card.

## Where things are

```
src/config/site.ts          brand, nav, contact details, booking link
src/data/fleet.ts           the four vehicles: name, line, blurb, specs
src/data/photos.json        every photo (vehicles and backgrounds) and how it is framed
src/components/Fleet.tsx    title band, perks, filters and the vehicle cards
src/components/Sections.tsx Locations, How it works, the closing band
src/components/Header.tsx   header and phone menu
src/components/Footer.tsx   footer (contact details appear once filled in)
src/styles/tokens.css       colours, fonts, sizes
tools/fetch-photos.mjs      downloads the stock photos
tools/images.py             responsive copies of anything in assets/images/
```
