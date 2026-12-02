# Compass Pointe Rentals: website plan

## The brief (client, Dec 2026)

"This isn't quite what we are looking for. In addition he apparently made a change to a new
booking engine instead of Wheelbase. These aren't just Jeeps. There are four vehicles total:
2 Wranglers (Jeep Wrangler Rubicons), an INEOS Grenadier and a Land Rover Defender 130. Will get
you photos but we want it to look like the example we sent you. No animation or anything."

Earlier: a landing page with pictures of the vehicles, quick marketing language about them and a
Reserve button into the booking engine; "like exoticsbylegacy.com/fleet, but white".

## What the page is now

The reference's fleet page in a light theme, with more on it than the reference has:

- Header: the Compass Pointe logo, uppercase links (Fleet, Locations, How it works, Contact),
  the phone once supplied, gold Book now. Phones: logo, Book now, menu.
- Title band: OUR FLEET (Orbitron, as in the reference) and one line on what and where, over a
  pale beach photo washed with white.
- Perks bar overlapping the foot of the band: four pick-up points, delivery available, daily /
  extended / seasonal rentals, premium 4x4s only (all claims from the client's own site).
- Filters by make with counts, and "Showing N vehicles".
- One card per vehicle: 4:3 photo with a make badge, name, type line in gold, a one-sentence
  blurb, three highlights true of every vehicle of the model, three specs, full-width Reserve
  now. 4 columns on wide screens, 2 on tablets, 1 on phones.
- Locations: the four pick-up points.
- How it works: three numbered steps.
- Closing band: "Ready for the Cape and Islands?" and Book now, over a Cape cottage by the sea.
- Footer: the badge logo, about line, contact, the fleet, the locations.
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
- **Photos** of the four vehicles (they said they will send them).
- Phone number and email for the header and footer.
- Wrangler details: 2-door (4 seats) or 4-door (5 seats), automatic or manual.
- Daily rates, if they want them on the cards as in the reference.
- Which pick-up point each vehicle is at, if that differs.

## Stand-ins until then

- Stock photos (Unsplash and Pexels licences, free for commercial use). The Defender photo is a
  110; stock photos of the 130 are rare. The white Jeep photo shows a non-US number plate.
- The page states only what is true of every vehicle of each model (seats, 4x4, automatic), plus
  the client's own claims; the two Wrangler items above are marked CONFIRM in `src/data/fleet.ts`.

## Next

1. Plug in the booking link as soon as the client names the engine.
2. Swap in the client's photos.
3. Deploy to AWS Amplify from the GitHub repo for the client to review on a phone.
