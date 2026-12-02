import { useState } from 'react'
import { bookingHref, bookingTarget, site } from '../config/site'
import { fleet, makes, type Make, type Vehicle } from '../data/fleet'
import { Icon } from './Icon'
import { VehiclePhoto } from './VehiclePhoto'
import './Fleet.css'

/*
  The fleet, laid out as in the client's reference: a big title, filters
  with counts, then one card per vehicle with its photo, a short line about
  it, three specs and Reserve now.
*/
const MAKES = (Object.keys(makes) as Make[]).filter((m) => fleet.some((v) => v.make === m))

export function Fleet() {
  const [make, setMake] = useState<Make | null>(null)
  const list = make ? fleet.filter((v) => v.make === make) : fleet

  return (
    <section className="fleet" id="fleet" aria-labelledby="fleet-title">
      {/* title band: the reference's plain title, set over a pale beach photo */}
      <header className="fleet__head">
        <VehiclePhoto id="banner-beach" className="fleet__bg" sizes="100vw" priority />
        <div className="fleet__headtext wrap">
          <h1 className="fleet__title" id="fleet-title">
            {site.title}
          </h1>
          <p className="fleet__lede">{site.lede}</p>
        </div>
      </header>

      <ul className="perks wrap" aria-label="Why rent with us">
        {site.perks.map((p) => (
          <li key={p.title} className="perk">
            <span className="perk__icon" aria-hidden="true">
              <Icon name={p.icon} size={20} />
            </span>
            <span>
              <strong>{p.title}</strong>
              {p.body}
            </span>
          </li>
        ))}
      </ul>

      <div className="fleet__bar wrap">
        <div className="pills" role="group" aria-label="Filter by make">
          <Pill on={!make} count={fleet.length} onClick={() => setMake(null)}>
            All vehicles
          </Pill>
          {MAKES.map((m) => (
            <Pill key={m} on={make === m} count={fleet.filter((v) => v.make === m).length} onClick={() => setMake(m)}>
              {makes[m]}
            </Pill>
          ))}
        </div>
        <p className="fleet__count" aria-live="polite">
          Showing <strong>{list.length}</strong> {list.length === 1 ? 'vehicle' : 'vehicles'}
        </p>
      </div>

      <ul className="fleet__grid wrap">
        {list.map((v, i) => (
          <Card key={v.id} v={v} priority={i < 2} />
        ))}
      </ul>
    </section>
  )
}

function Pill({ on, count, onClick, children }: { on: boolean; count: number; onClick: () => void; children: string }) {
  return (
    <button type="button" className="pill" aria-pressed={on} onClick={onClick}>
      {children}
      <span className="pill__count">{count}</span>
    </button>
  )
}

function Card({ v, priority }: { v: Vehicle; priority: boolean }) {
  return (
    <li className="vcard">
      <div className="vcard__media">
        <VehiclePhoto id={v.photo} className="vcard__photo" sizes="(min-width: 1200px) 300px, (min-width: 700px) 46vw, 92vw" priority={priority} />
        <span className="vcard__make">{makes[v.make]}</span>
      </div>
      <div className="vcard__body">
        <h2 className="vcard__name">{v.name}</h2>
        <p className="vcard__kind">{v.kind}</p>
        <p className="vcard__blurb">{v.blurb}</p>
        <ul className="vcard__highlights" aria-label="Highlights">
          {v.highlights.map((h) => (
            <li key={h}>
              <Icon name="check" size={15} />
              {h}
            </li>
          ))}
        </ul>
        <ul className="vcard__specs" aria-label="Specifications">
          {v.specs.map((s) => (
            <li key={s.icon}>
              <Icon name={s.icon} size={16} />
              {s.label}
            </li>
          ))}
        </ul>
        <a className="btn btn--gold vcard__reserve" href={bookingHref(v)} {...bookingTarget()} aria-label={`Reserve now: ${v.name}`}>
          Reserve now
          <Icon name="arrowRight" size={16} />
        </a>
      </div>
    </li>
  )
}
