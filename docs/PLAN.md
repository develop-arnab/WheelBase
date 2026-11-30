# Compass Pointe Rentals: website plan

## The brief

From the client: "Really this should just be a landing page with pictures of our vehicles,
quick marketing language about the vehicles and then a reserve button. Once they click the
reserve button it will take them to the backend services we have (Wheelbase)." The reference
was exoticsbylegacy.com/fleet, "but white". Mobile matters most: the client reviews on a phone.

Our aim on top of that: a page that looks expensive and calm, with one memorable moment, and
gets people to Reserve in as few taps as possible.

## Design direction

**What it's about:** brand-new Rubicons for a summer on the Cape and the islands. Compass Pointe
navy, Nantucket red, sand, sea glass and ferry docks drive the look, not a generic
"exotic rentals" style.

**Palette** (`src/styles/tokens.css`)

| Name | Hex | Use |
|---|---|---|
| Salt | `#FFFFFF` | Page |
| Fog | `#F4F6F8` | Alternate bands, quiet fills |
| Compass navy | `#0E194F` | Headlines and text (from the logo) |
| Harbor slate | `#5B6B82` | Secondary text |
| Dune | `#E8DFCB` | The locations band only |
| Sea glass | `#CFE3E6` | Water on the pick-up map |
| Nantucket red | `#B8322A` | Reserve buttons only |

**Type:** one family, Archivo. Full width (125%) and weight 800 for display, normal width for
reading at 17px.

**The one big moment:** the hero. "Cape & Islands" as large as the screen allows, with a Rubicon
parked in front of the lower line. On load the words rise line by line, the Jeep drives in from
the right, settles with a small suspension dip and its shadow grows, in under 1.5 seconds and
only once. On scroll the words move faster than the Jeep. Everything else stays calm.

**Rules we hold to**
- Red means Reserve. Nothing else is red.
- No fade-up on every section, no count-up numbers, no decorative labels above headings.
- Motion answers an action (opening a vehicle, swapping a colour), except the hero arrival.
- Every effect has a still version for people who ask for reduced motion.
- Nothing on the page is invented: no prices, reviews or policies until the client gives them.

## Page structure (mobile first)

1. **Header:** logo, three links, red Reserve. Clear over the hero, white once you scroll.
2. **Hero:** the moment above.
3. **The fleet:** (phones: a swipeable row) photo cards (model, pick-up point, Reserve). Tapping a card opens a full-screen
   sheet: the photo morphs from the card into the sheet, a swipeable gallery, Reserve.
   If the fleet turns out to be one model in a few colours, this becomes a showroom instead:
   one big Jeep with colour swatches, the photo swapping with a wipe in the paint colour.
4. **Inside the Rubicon:** power sky roof, premium leather, brand-new and low miles, Rubicon 4x4.
   A photo gallery once the client's interior and roof-open photos arrive.
5. **Where to pick up:** a simple coastline drawing of the four places; the ferry route draws in
   once, pins open on tap.
6. **How booking works:** three steps (a real sequence, so numbered).
7. **FAQ**, closing band, footer.

## Phases

**1. Clean foundation. Done.**
- Removed the WebGL renderer, the 2 MB model, the beach scene, `lottie-web`, the old preview
  build and the Firebase config (we deploy on Amplify).
- Removed every invented name, day rate, tagline and booking from the fleet and the reserve
  panel. The reserve panel now says the price comes at checkout.
- New colour, type, spacing, radius and motion tokens; a 12/4-column grid.
- Image pipeline: `tools/images.py` writes AVIF and WebP at several widths with a blurred
  preview; `<Picture>` serves the right one. Phones now get a ~19 KB hero image instead of 84 KB.
- Static version of the new hero.
- Removed the per-section fade-ins and the count-up stats strip.
- Fixed the Wheelbase hosted-store link (it lacked `store_type=auto`, so it would have shown RVs,
  and passed parameters Wheelbase doesn't read).

**2. Header and hero, plus a phone pass. Done.**
- Hero arrival: the words rise, then the Jeep drives in front first from far away: it appears
  small and hazy on the horizon to the right and comes towards us along its own heading, in
  true perspective (size and position follow 1 / distance on a braking curve, so it creeps while
  far and rushes in as it nears), its shadow travelling with it. The two near wheels turn:
  each was fitted (ellipse fit on its rim), flattened into a circle (`assets/images/hero/`) and
  laid back over the render squashed into the same ellipse, so it spins in perspective, blurred
  while fast, slowing to a stop with the car. It brakes with a nose dip and
  rebound, dust lifts from the near wheels, then the sentence and buttons follow
  (`HeroCar.tsx`). The sea band's top edge is the horizon the car comes from. Scroll depth: the words leave faster than the Jeep. Reduced motion:
  everything simply in place.
- A pale sea band behind the Jeep so it stands somewhere; the four pick-up points as shortcuts
  that filter the fleet.
- Phones: full-screen menu (it was squashed into the header by the header's blur) with
  pick-up shortcuts; header Reserve moved to a bar at the bottom of the screen that appears once
  the hero is gone and steps aside wherever the page has its own Reserve in view; the fleet is a
  swipeable row with a pager instead of eleven stacked cards (page height 10,250 → 6,050 px);
  one-line specs; no clipped numerals in How it works; smaller footer badge; safe-area insets,
  no tap flash, no double-tap delay.
- New "Inside the Rubicon" section with four features, all from the client's own claims or true
  of every Rubicon.

**3. Fleet and vehicle sheet (about 2 days).** Card redesign, the card-to-sheet morph (View
Transitions API with a plain fallback), the gallery, swipe on phones. Showroom variant if the
fleet is one model.

**4. Supporting sections (1–2 days).** Inside the Rubicon, the pick-up map, How it works, FAQ,
closing band and footer.

**5. Reserve handoff (about 1 day).** A full-screen Wheelbase sheet in the brand colours:
`<listing-details>` per vehicle once rental IDs exist, else `<wheelbase-store store-type="auto">`.
Let Wheelbase own dates (its store reads `wb_from`/`wb_to`; `<listing-details>` takes no dates).
Until the dealer ID arrives, a clean "Request this Jeep" fallback.

**6. Polish and client preview (about 1 day).** Performance (hero image under ~200 KB, fast first
paint on a 4G phone), keyboard focus, contrast, iOS Safari, then an Amplify preview link.

## Needed from the client

- Vehicle photos: front three-quarter, side profile, interior, roof open, and at least one at
  the beach or a dock.
- The fleet list: how many Jeeps, which colours, 2-door or 4-door, which pick-up point each.
- Phone, email, and the FAQ policies (minimum age, deposit, insurance, cancellation, ferries,
  beach driving).
- Wheelbase dealer ID and each vehicle's rental ID.
- Whether "Premium Jeep Rentals" (the current site's name) is retired in favour of
  Compass Pointe Rentals.

## Wheelbase notes

- Widget docs: https://docs.wheelbasepro.com/docs
- There is no data API in the widget docs: listings, prices and availability live inside the
  widget. Either keep our own cards and maintain `fleet.ts` with each `wheelbaseId`, or render the
  fleet with `<wheelbase-rentals-list>` (always in sync, less control over the design).
- The hosted store (`widget.wheelbasepro.com/?dealer_id=…`) can't open one particular vehicle.
