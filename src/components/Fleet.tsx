import { useMemo, useState, type ReactNode } from 'react'
import { FAMILY, fleet, photosOf, roofs, SPECS, titleOf, yearSpan, type Roof, type Vehicle } from '../data/fleet'
import { baseById, bases } from '../data/places'
import { useBooking } from '../lib/booking'
import { Icon, type IconName } from './Icon'
import { Picture } from './Picture'
import './Fleet.css'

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

  const list = useMemo(() => fleet.filter((v) => (!search.location || v.base === search.location) && (!roof || v.roof === roof)), [search.location, roof])
  const filtered = Boolean(search.location || roof)
  const where = search.location ? baseById(search.location).name : null

  return (
    <section className="sect sect--paper fleet" id="fleet" aria-labelledby="fleet-title">
      <div className="wrap">
        <header className="shead shead--split">
          <h2 className="shead__title" id="fleet-title">
            Choose your Jeep
          </h2>
          <p className="shead__lede">
            Every one is a {yearSpan()} {FAMILY} with premium leather and low miles, waiting at one of {bases.length} pick-up points.
          </p>
        </header>

        <div className="filters">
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
            {list.map((v) => (
              <Card key={v.id} v={v} onReserve={() => reserve(v.id)} />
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

function Card({ v, onReserve }: { v: Vehicle; onReserve: () => void }) {
  const base = baseById(v.base)
  const title = titleOf(v)
  return (
    <li className="vcard">
      <button type="button" className="vcard__media" onClick={onReserve} aria-label={`Reserve the ${title}`} tabIndex={-1}>
        <Picture name={photosOf(v)[0]} alt="" sizes="(min-width: 1100px) 30vw, (min-width: 700px) 45vw, 100vw" />
        <span className="vcard__where">
          <Icon name="pin" size={14} />
          {base.short}
        </span>
      </button>
      <div className="vcard__body">
        <div className="vcard__head">
          <h3 className="vcard__name">{title}</h3>
          <p className="vcard__model">
            {v.year}, {roofs[v.roof].name.toLowerCase()}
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
          <button type="button" className="btn btn--book vcard__reserve" onClick={onReserve} aria-label={`Reserve the ${title}`}>
            Reserve
            <Icon name="arrowRight" size={17} />
          </button>
        </div>
      </div>
    </li>
  )
}
