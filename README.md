# Compass Pointe Rentals

The fleet page for Compass Pointe Rentals (DWPT LLC): two Jeep Wrangler Rubicons, an INEOS
Grenadier and a Land Rover Defender 130, on Nantucket.
Laid out after the client's reference (exoticsbylegacy.com/fleet), in a light theme, with no
animation. React 19, TypeScript, Vite and plain CSS.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173  (add -- --host to open it on your phone)
npm run admin      # the site plus the website manager at http://localhost:5173/admin/
npm run build      # type-checks, then builds to dist/
```

## Words on the page

All copy is in `src/content/`, one small file per vehicle and per section. The client edits it in
the website manager at `/admin/` (Decap CMS); each publish commits to GitHub and Amplify republishes. Setup: `docs/CMS.md`.

## Booking

The client has moved off Wheelbase to a new booking engine. It may be a widget on the
Reserve buttons; the client is confirming with the vendor. For a booking page, put it in
`.env.local` as `VITE_BOOKING_URL` (see `.env.example`) or in `src/config/site.ts`.
"Book now" opens it; each "Reserve now" opens it with `?vehicle=<id>` added, or a vehicle's own
`bookingUrl` from `src/content/vehicles/`. Until it is set, both lead to the contact details.

## Photos

The client's own photos (received Dec 10 2026), resized to web WebP in `public/photos/<vehicle-id>/`
(cover first) and `public/photos/site/` (title band, add-ons, closing band). The photo paths are
in `src/content/vehicles/`, so the client can swap and add photos in the content manager. To redo
the resizing from the originals: `python3 tools/photos.py "<folder>/Photos for Website"` (Pillow).

Tap a card's photo to open that vehicle's gallery.

## Booking (Valara)

Valara sent, for each vehicle, a `<script>` and a `data-valara-url` address (Dec 14 2026). They
are in each vehicle's "Booking code" field in `src/content/vehicles/` (editable in the content
manager).

We do **not** load Valara's script (read on Dec 15 2026): it starts on the page's
`DOMContentLoaded` event, which has passed before React draws the buttons, so it would never run;
and each copy binds every booking button with its own signature, so four copies would open four
windows. `src/components/Reserve.tsx` does what the script does instead: "Reserve now" opens
`data-valara-url?sig=<that vehicle's sig>&color=&text_color=&ref=<page>` in a window over the
page (90% of the screen on computers, full screen on phones), answers Valara's
`valara:parent_hello` / `valara:parent_ack` handshake, and closes on Valara's `close-iframe`
message, a click outside, Esc or the close button.

- Valara checks the site's address inside its window, so bookings only work on
  **compasspointerentals.com** and **dwptllc.com**. On the Amplify address the window opens but
  Valara will refuse it.
- The colors in `src/content/settings/booking.json` colour the buttons inside Valara's window (sent as `color` and
  `text_color`). Ours: gold `#c9a86a`, navy `#0e194f`. Valara's default: `#2999a1` / `#FFFFFF`.
- If Valara changes its script, compare it with Reserve.tsx (the script's address is in each
  booking code).
- A vehicle with no booking code uses its `bookingUrl`, then `VITE_BOOKING_URL`, then the contact
  details. "Book now" scrolls to the fleet.

## Where things are

```
src/content/vehicles/       one file per vehicle (edited via /admin/)
src/content/sections/       top of the page, add-ons, how it works, bottom banner
src/content/settings/       business details, booking buttons
src/content/index.ts        gathers those files for the page
src/preview.ts              the live preview inside /admin/ (visitors never load it)
src/config/site.ts          navigation and the booking link
src/data/fleet.ts           vehicle type
public/admin/               the website manager: config.yml (forms), admin.js (menu, home, preview), admin.css (look)
public/photos/              the client's photos (resized)
src/components/Fleet.tsx    title band, perks, filters and the vehicle cards
src/components/Dialogs.tsx  photo gallery pop-up
src/components/Reserve.tsx  Reserve now and the Valara booking window
src/components/Sections.tsx Add-ons, How it works, the closing band
src/components/Header.tsx   header and phone menu
src/components/Footer.tsx   footer (contact details appear once filled in)
src/styles/tokens.css       colours, fonts, sizes
tools/photos.py             resizes the client's originals into public/photos/
tools/optimize-uploads.mjs  runs before each build: web-sized copies of photos uploaded in /admin/
```
