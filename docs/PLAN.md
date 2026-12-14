# Compass Pointe Rentals: website plan

## The brief (client, Dec 2026)

"This isn't quite what we are looking for. In addition he apparently made a change to a new
booking engine instead of Wheelbase. These aren't just Jeeps. There are four vehicles total:
2 Wranglers (Jeep Wrangler Rubicons), an INEOS Grenadier and a Land Rover Defender 130. Will get
you photos but we want it to look like the example we sent you. No animation or anything."

Earlier: a landing page with pictures of the vehicles, quick marketing language about them and a
Reserve button into the booking engine; "like exoticsbylegacy.com/fleet, but white".

## Client feedback, Dec 4–5

- "This is much better!"
- Everything is on Nantucket only, not the other places. Done: all copy, the strip under the
  title, How it works, the closing band, the footer and the page title now say Nantucket; the
  Locations section is gone.
- They want to update the copy themselves. Done: all copy is in `src/content/site.json`, edited
  through the content manager at `/admin/` (docs/CMS.md). One step left: the login service.
- Add-ons (Starlink, child seats, beach equipment) as marketing only, ordered in the booking
  backend. Done: an Add-ons section with a beach photo, plus a mention in the strip and in
  How it works. No selection UI.
- The new backend may be a widget on the Reserve buttons; the client has an email out to the
  vendor.

## What the page is now

The reference's fleet page in a light theme, with more on it than the reference has:

- Header: the Compass Pointe logo, uppercase links (Fleet, Add-ons, How it works, Contact),
  the phone once supplied, gold Book now. Phones: logo, Book now, menu.
- Title band: OUR FLEET (Orbitron, as in the reference) and one line on what and where, over a
  pale beach photo washed with white.
- Strip overlapping the foot of the band: on Nantucket, delivery available, add-ons, daily /
  extended / seasonal rentals (all the client's own claims).
- Filters by make with counts, and "Showing N vehicles".
- One card per vehicle: 4:3 photo with a make badge, name, type line in gold, a one-sentence
  blurb, three highlights true of every vehicle of the model, three specs, full-width Reserve
  now. 4 columns on wide screens, 2 on tablets, 1 on phones.
- Add-ons: Starlink, child seats, beach equipment, beside a beach photo. Marketing only.
- How it works: three numbered steps.
- Closing band: "Ready for Nantucket?" and Book now, over a shingled cottage by the sea.
- Footer: the badge logo (with Nantucket), about line, contact, the fleet, the add-ons.
- No animation of any kind.

Colours: white page and cards, hairline borders, Compass navy (from the logo) for text, gold
`#C9A86A` for the buttons and active filter, darker gold for text on white; one navy band at the
end. Fonts: Orbitron for titles, Inter for the rest, as in the reference.

## Removed in this round

The animated hero (the Jeep driving in), Inside the Rubicon, How it works, FAQ, the closing band,
the phone Reserve bar, the Wheelbase reserve panel and date picker, and the 3D renders. All are in
git history.

## Needed from the client

- **The new booking engine**: its name and the booking page link (and whether it can open a
  given vehicle, e.g. `?vehicle=` or one link per vehicle).
- ~~Photos of the four vehicles~~ received Dec 10 and added (Dec 14).
- ~~Booking code~~ received Dec 14 (Valara, one per vehicle) and added. Still to do: test on compasspointerentals.com (it works only on that domain and dwptllc.com).
- Phone number and email for the header and footer.
- Wrangler details: 2-door (4 seats) or 4-door (5 seats), automatic or manual.
- Daily rates, if they want them on the cards as in the reference.

## Still to confirm

- The page states only what is true of every vehicle of each model (seats, 4x4, automatic), plus
  the client's own claims; check the Wrangler seat count and the Defender highlights
  (air suspension, Terrain Response) with the client.
- The Defender photos were shot in a park, not on Nantucket; fine for now.

## Next

1. Plug in the booking link as soon as the client names the engine.
2. ~~Swap in the client's photos.~~ Done. Valara booking code added.
3. Deploy to AWS Amplify from the GitHub repo for the client to review on a phone.
