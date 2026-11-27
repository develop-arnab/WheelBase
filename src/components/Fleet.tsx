import { useMemo, useState, type CSSProperties, type ReactNode } from 'react'
import { FAMILY, fleet, MODEL, photosOf, roofs, SPECS, yearSpan, type Roof, type Vehicle } from '../data/fleet'
import { baseById, bases } from '../data/places'
import { useBooking } from '../lib/booking'
import { formatRange } from '../lib/dates'
import { useInView } from '../lib/reveal'
import { Icon, type IconName } from './Icon'
import './Fleet.css'

export const usd = (n: number) => `$${n.toLocaleString('en-US')}`

/** The badges every card and the reserve panel show, read from the data. */
export function specsOf(v: Vehicle): { icon: IconName; label: string }[] {
  return [
    { icon: 'axle', label: SPECS.drive },
    { icon: 'gauge', label: SPECS.transmission },
    { icon: 'people', label: `${SPECS.seats} seats` },
    { icon: 'roof', label: roofs[v.roof].name },
  ]
}

const ROOFS = Object.keys(roofs) as Roof[]

export function Fleet() {
  const { search, setSearch, reserve } = useBooking()
  const [roof, setRoof] = useState<Roof | null>(null)
  const [ref, seen] = useInView<HTMLElement>()

  const list = useMemo(() => fleet.filter((v) => (!search.location || v.base === search.location) && (!roof || v.roof === roof)), [search.location, roof])
  const filtered = Boolean(search.location || roof)
  const dates = search.from && search.to ? formatRange(search.from, search.to) : null
  const where = search.location ? baseById(search.location).name : null

  return (
    <section className="sect sect--paper fleet" id="fleet" ref={ref} data-shown={seen || undefined} aria-labelledby="fleet-title">
      <div className="wrap">
        <header className="shead shead--split">
          <h2 className="shead__title" id="fleet-title" data-reveal>
            Choose your Jeep
          </h2>
          <p className="shead__lede" data-reveal style={{ '--d': '0.08s' } as CSSProperties}>
            {fleet.length} {yearSpan()} {FAMILY}s across {bases.length} pick-up points. Every one is fitted with premium leather and has low miles.
          </p>
        </header>

        <div className="filters" data-reveal style={{ '--d': '0.12s' } as CSSProperties}>
          <div className="pills" role="group" aria-label="Pick-up location">
            <Pill on={!search.location} onClick={() => setSearch({ location: null })} count={fleet.length}>
              All locations
            </Pill>
            {bases.map((b) => (
              <Pill key={b.id} on={search.location === b.id} onClick={() => setSearch({ location: b.id })} count={fleet.filter((v) => v.base === b.id).length}>
                {b.short}
              </Pill>
            ))}
          </div>
          <div className="pills pills--quiet" role="group" aria-label="Roof">
            <Pill on={!roof} onClick={() => setRoof(null)}>
              Any roof
            </Pill>
            {ROOFS.map((r) => (
              <Pill key={r} on={roof === r} onClick={() => setRoof(r)}>
                {roofs[r].name}
              </Pill>
            ))}
          </div>
        </div>

        <p className="fleet__status" aria-live="polite">
          <span>
            {list.length} {list.length === 1 ? 'Jeep' : 'Jeeps'}
            {where ? ` in ${where}` : ''}
            {dates ? `, for ${dates}` : ''}
          </span>
          {filtered && (
            <button
              type="button"
              className="fleet__clear"
              onClick={() => {
                setSearch({ location: null })
                setRoof(null)
              }}
            >
              Clear filters
            </button>
          )}
        </p>

        {list.length ? (
          <ul className="fleet__grid" key={`${search.location}|${roof}`}>
            {list.map((v, i) => (
              <Card key={v.id} v={v} i={i} onReserve={() => reserve(v.id)} />
            ))}
          </ul>
        ) : (
          <div className="fleet__empty">
            <p className="h3">No Jeeps match those filters.</p>
            <button type="button" className="btn btn--ghost" onClick={() => setRoof(null)}>
              Show every roof
            </button>
          </div>
        )}
      </div>
    </section>
  )
}

function Pill({ on, onClick, count, children }: { on: boolean; onClick: () => void; count?: number; children: ReactNode }) {
  return (
    <button type="button" className="pill" aria-pressed={on} onClick={onClick}>
      {children}
      {count !== undefined && <span className="pill__count">{count}</span>}
    </button>
  )
}

function Card({ v, i, onReserve }: { v: Vehicle; i: number; onReserve: () => void }) {
  const base = baseById(v.base)
  return (
    <li className="vcard" style={{ '--d': `${0.1 + (i % 3) * 0.09 + Math.floor(Math.min(i, 8) / 3) * 0.12}s` } as CSSProperties}>
      <button type="button" className="vcard__media" onClick={onReserve} aria-label={`Reserve ${v.name}`} tabIndex={-1}>
        <img src={photosOf(v)[0]} alt="" width={1200} height={750} loading="lazy" decoding="async" />
        <span className="vcard__where">
          <Icon name="pin" size={14} />
          {base.short}
        </span>
      </button>
      <div className="vcard__body">
        <div className="vcard__head">
          <div>
            <h3 className="vcard__name">{v.name}</h3>
            <p className="vcard__model">
              {v.year} {MODEL}
            </p>
          </div>
          <p className="vcard__rate">
            <strong>{usd(v.dayRate)}</strong>
            <span>/ day</span>
          </p>
        </div>
        <ul className="vcard__specs" aria-label="Specifications">
          {specsOf(v).map((s) => (
            <li key={s.label}>
              <Icon name={s.icon} size={15} />
              {s.label}
            </li>
          ))}
        </ul>
        <div className="vcard__foot">
          <p className="vcard__line chart-voice">{v.line}</p>
          <button type="button" className="btn btn--book vcard__reserve" onClick={onReserve} aria-label={`Reserve ${v.name}`}>
            Reserve
            <Icon name="arrowRight" size={17} />
          </button>
        </div>
      </div>
    </li>
  )
}
