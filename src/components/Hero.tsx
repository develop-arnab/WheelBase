import { site } from '../config/site'
import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react'
import { FAMILY, yearSpan, type Vehicle } from '../data/fleet'
import { bases, type BaseId } from '../data/places'
import { useBooking } from '../lib/booking'
import { DateRange } from './DateRange'
import { toFleet } from './Header'
import { HeroStage, lineup } from './HeroJeep'
import { Icon } from './Icon'
import { Scenery } from './Scenery'
import './Hero.css'

/*
  First screen: the beach, the headline, one Jeep, and a search bar that
  carries a location and dates down to the fleet and into the reserve panel.
*/
export function Hero() {
  const { reserve } = useBooking()
  // the Jeep parked in the hero right now; "Reserve now" books that one
  const [active, setActive] = useState<Vehicle>(() => lineup()[0])
  const ref = useRef<HTMLElement>(null)
  const stage = useRef<HTMLCanvasElement>(null)
  useParallax(ref)
  const words = site.headline.split(' ')

  return (
    <section className="lhero" id="top" aria-labelledby="hero-title" ref={ref}>
      <Scenery />
      <canvas className="lhero__stage" ref={stage} aria-hidden="true" />
      <div className="lhero__inner wrap">
        <div className="lhero__copy">
          <p className="lhero__kicker chart-voice">
            Luxury {yearSpan()} {FAMILY}s
          </p>
          <h1 className="lhero__title display" id="hero-title" aria-label={site.headline}>
            {words.map((w, i) => [
              <span className="lhero__word" key={i} aria-hidden="true">
                <span style={{ '--i': i } as CSSProperties}>{w}</span>
              </span>,
              i < words.length - 1 ? ' ' : null,
            ])}
          </h1>
          <p className="lhero__lede">{site.lede}</p>
          <div className="lhero__ctas">
            <button type="button" className="btn btn--book btn--lg" onClick={() => reserve(active.id)}>
              Reserve now
            </button>
            <button type="button" className="btn btn--glass btn--lg" onClick={toFleet}>
              Explore the fleet
              <Icon name="arrowRight" size={18} />
            </button>
          </div>
        </div>
        <HeroStage hero={ref} stage={stage} onActive={setActive} onReserve={(v) => reserve(v.id)} />
      </div>
      <div className="wrap lhero__searchwrap">
        <SearchBar />
      </div>
    </section>
  )
}

/*
  Depth on scroll: as the hero leaves, the sky drifts slower than the page,
  the copy lifts and fades, the Jeep holds back a little. One CSS variable
  (--p, 0 to 1) drives it all; nothing runs once the hero is off screen.
*/
function useParallax(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    let last = -1
    const update = () => {
      raf = 0
      const h = el.offsetHeight || 1
      const p = Math.min(1, Math.max(0, window.scrollY / h))
      if (Math.abs(p - last) < 0.001) return
      last = p
      el.style.setProperty('--p', p.toFixed(4))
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

export function SearchBar() {
  const { search, setSearch } = useBooking()
  const find = () => toFleet()
  return (
    <form
      className="search"
      aria-label="Find a Jeep"
      onSubmit={(e) => {
        e.preventDefault()
        find()
      }}
    >
      <label className="search__field search__where">
        <span className="search__label">Pick-up location</span>
        <span className="search__select">
          <Icon name="pin" size={18} />
          <select value={search.location ?? ''} onChange={(e) => setSearch({ location: (e.target.value || null) as BaseId | null })}>
            <option value="">Any location</option>
            {bases.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
          <Icon name="chevron" size={16} className="search__caret" />
        </span>
      </label>
      <div className="search__field search__when">
        <span className="search__label" id="search-dates">
          Dates
        </span>
        <DateRange from={search.from} to={search.to} onChange={(from, to) => setSearch({ from, to })} />
      </div>
      <button type="submit" className="btn btn--ink search__go">
        <Icon name="search" size={18} />
        Find a Jeep
      </button>
    </form>
  )
}
