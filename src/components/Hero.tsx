import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import { bases, type BaseId } from '../data/places'
import { useBooking } from '../lib/booking'
import { toFleet } from './Header'
import { Icon } from './Icon'
import { Picture } from './Picture'
import './Hero.css'

/*
  First screen. "Cape & Islands" set as large as the screen allows, with a
  Rubicon parked in front of the lower line, one sentence, the four pick-up
  points as shortcuts, and Reserve.

  The arrival, once per visit: the two lines rise, then the Jeep drives in
  from the right, brakes, dips on its suspension and settles while its
  shadow spreads under it; the sentence and buttons follow. It waits for the
  Jeep's picture (or 1.2 s at most) so the car never drives in empty.

  On scroll the words leave faster than the Jeep, which gives the screen depth.
  With reduced motion everything is simply in place.
*/
const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function Hero() {
  const { setSearch } = useBooking()
  const ref = useRef<HTMLElement>(null)
  const [arrive, setArrive] = useState<'wait' | 'go'>(() => (reduced() ? 'go' : 'wait'))
  const go = useCallback(() => setArrive('go'), [])
  useEffect(() => {
    if (arrive === 'go') return
    const t = window.setTimeout(go, 1200)
    return () => window.clearTimeout(t)
  }, [arrive, go])
  useDepth(ref)

  const pick = (id: BaseId) => {
    setSearch({ location: id })
    toFleet()
  }

  return (
    <section className="hero" id="top" aria-labelledby="hero-title" ref={ref} data-arrive={arrive}>
      <div className="hero__grid wrap">
        <h1 className="hero__word" id="hero-title">
          <span className="hero__line">Cape &amp;</span> <span className="hero__line">Islands</span>
          <span className="visually-hidden"> Jeep rentals</span>
        </h1>
        <div className="hero__jeep">
          <span className="hero__ground" aria-hidden="true" />
          <div className="hero__car">
            <Picture
              name="fleet/red-sky-card"
              alt="A red Jeep Wrangler Rubicon with its sky roof closed"
              sizes="(min-width: 1100px) 52vw, (min-width: 768px) 80vw, 100vw"
              priority
              onLoad={go}
            />
          </div>
        </div>
        <div className="hero__foot">
          <p className="hero__lede">Brand-new Jeep Wrangler Rubicons with premium leather, low miles and a power sky roof, ready when you step off the ferry.</p>
          <div className="hero__where">
            <span className="hero__where-label">Pick up in</span>
            <ul className="hero__places">
              {bases.map((b) => (
                <li key={b.id}>
                  <button type="button" className="hero__place" onClick={() => pick(b.id)}>
                    <Icon name="pin" size={15} />
                    {b.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div className="hero__ctas">
            <button type="button" className="btn btn--book btn--lg" onClick={toFleet}>
              Reserve a Jeep
            </button>
            <a className="btn btn--ghost btn--lg hero__how" href="#how">
              How booking works
              <Icon name="arrowRight" size={18} />
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

/*
  Scroll depth: --p runs from 0 (top) to 1 (hero scrolled away). CSS turns it
  into different speeds for the words and the Jeep. Nothing runs once the hero
  is off screen, or at all with reduced motion.
*/
function useDepth(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current
    if (!el || reduced()) return
    let raf = 0
    let last = -1
    const update = () => {
      raf = 0
      const h = el.offsetHeight || 1
      const p = Math.min(1, Math.max(0, window.scrollY / h))
      if (Math.abs(p - last) < 0.002 || (p === 1 && last === 1)) return
      last = p
      el.style.setProperty('--p', p.toFixed(3))
    }
    const on = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', on, { passive: true })
    return () => {
      window.removeEventListener('scroll', on)
      cancelAnimationFrame(raf)
    }
  }, [ref])
}
