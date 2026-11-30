import { toFleet } from './Header'
import { Picture } from './Picture'
import './Hero.css'

/*
  First screen. "Cape & Islands" set as large as the screen allows, with a
  Rubicon parked in front of the lower line, then one sentence on what this
  is and one action.

  Phase 1: the layout, static. Phase 2 adds the arrival: the words rise, the
  Jeep drives in from the right and settles, and on scroll the words move
  faster than the Jeep. The Jeep image faces left so it can drive in that way.
*/
export function Hero() {
  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="hero__grid wrap">
        <h1 className="hero__word" id="hero-title">
          <span className="hero__line">Cape &amp;</span> <span className="hero__line">Islands</span>
          <span className="visually-hidden"> Jeep rentals</span>
        </h1>
        <div className="hero__jeep">
          <Picture
            name="fleet/red-sky-card"
            alt="A red Jeep Wrangler Rubicon with its sky roof closed"
            sizes="(min-width: 1100px) 52vw, (min-width: 768px) 80vw, 100vw"
            priority
          />
        </div>
        <div className="hero__foot">
          <p className="hero__lede">
            Brand-new Jeep Wrangler Rubicons with premium leather, low miles and a power sky roof. Pick yours up in Boston, on Cape Cod, Nantucket or Martha’s Vineyard.
          </p>
          <div className="hero__ctas">
            <button type="button" className="btn btn--book btn--lg" onClick={toFleet}>
              Reserve a Jeep
            </button>
            <a className="btn btn--ghost btn--lg" href="#how">
              How booking works
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
