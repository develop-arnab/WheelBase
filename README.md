# Compass Pointe Rentals

The fleet page for Compass Pointe Rentals (DWPT LLC): two Jeep Wrangler Rubicons, an INEOS
Grenadier and a Land Rover Defender 130, on Nantucket.
Laid out after the client's reference (exoticsbylegacy.com/fleet), in a light theme, with no
animation. React 19, TypeScript, Vite and plain CSS.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173  (add -- --host to open it on your phone)
npm run build      # type-checks, then builds to dist/
```

## Words on the page

All copy is in `src/content/site.json`. The client edits it in the content manager at `/admin/`
(Decap CMS); each save commits to GitHub and Amplify republishes. Setup: `docs/CMS.md`.

## Booking

The client has moved off Wheelbase to a new booking engine. It may be a widget on the
Reserve buttons; the client is confirming with the vendor. For a booking page, put it in
`.env.local` as `VITE_BOOKING_URL` (see `.env.example`) or in `src/config/site.ts`.
"Book now" opens it; each "Reserve now" opens it with `?vehicle=<id>` added, or a vehicle's own
`bookingUrl` from `src/content/site.json`. Until it is set, both lead to the contact details.

## Photos

The client's own photos (received Dec 10 2026), resized to web WebP in `public/photos/<vehicle-id>/`
(cover first) and `public/photos/site/` (title band, add-ons, closing band). The photo paths are
in `src/content/site.json`, so the client can swap and add photos in the content manager. To redo
the resizing from the originals: `python3 tools/photos.py "<folder>/Photos for Website"` (Pillow).

Tap a card's photo to open that vehicle's gallery.

## Booking (Valara)

The booking company (Valara) sent, for each vehicle, a `<script>` and a `data-valara-url`
address (Dec 14 2026). They are in each vehicle's "Booking code" field in `src/content/site.json`
(editable in the content manager). `src/components/Reserve.tsx` builds the "Reserve now" link
from them and adds that vehicle's script beside it, as Valara expects. If the script cannot run,
the link goes to the contact section (Valara's own address shows "Product Not Found" when opened directly). "Book now" scrolls to the fleet.

- The scripts only work on **compasspointerentals.com** and **dwptllc.com**. On the Amplify
  address or localhost the pop-up will not appear; "Reserve now" just scrolls to the contact section.
- The button colours in the script (`button_color`, `button_text_color`) are replaced by the
  site's gold `#c9a86a` and navy `#0e194f` (`bookingColors` in `site.json`). The `sig` part of the
  address is untouched. If Valara rejects the changed colours, set `bookingColors` back to
  `#2999a1` / `#FFFFFF` (their default) or ask them to sign new colours.
- A vehicle with no booking code uses its `bookingUrl`, then `VITE_BOOKING_URL`, then the contact
  details.

## Where things are

```
src/content/site.json       every word on the page, including the vehicles (edited via /admin/)
src/config/site.ts          navigation and the booking link
src/data/fleet.ts           vehicle types and makes
public/admin/               the content manager (Decap CMS) and its config
public/photos/              the client's photos (resized)
src/components/Fleet.tsx    title band, perks, filters and the vehicle cards
src/components/Dialogs.tsx  photo gallery pop-up
src/components/Reserve.tsx  the Reserve now link and the Valara script
src/components/Sections.tsx Add-ons, How it works, the closing band
src/components/Header.tsx   header and phone menu
src/components/Footer.tsx   footer (contact details appear once filled in)
src/styles/tokens.css       colours, fonts, sizes
tools/photos.py             resizes the client's originals into public/photos/
```
