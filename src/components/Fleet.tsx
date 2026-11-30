import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react'
import { FAMILY, fleet, photosOf, roofs, SPECS, titleOf, yearSpan, type Roof, type Vehicle } from '../data/fleet'
import { baseById, bases } from '../data/places'
import { useBooking } from '../lib/booking'
import { Icon, type IconName } from './Icon'
import { Picture } from './Picture'
import './Fleet.css'

/** The specs every card and the reserve panel show. The roof is in each card's subtitle. */
export function specsOf(): { icon: IconName; label: string }[] {
  return [
    { icon: 'axle', label: SPECS.drive },
    { icon: 'gauge', label: SPECS.transmission },
    { icon: 'people', label: `${SPECS.seats} seats` },
  ]
}

const ROOFS = Object.keys(roofs) as Roof[]

export function Fleet() {
  const { search, setSearch, reserve } = useBooking()
  const [roof, setRoof] = useState<Roof | null>(null)

  const list = useMemo(() => fleet.filter((v) => (!search.location || v.base === search.location) && (!roof || v.roof === roof)), [search.location, roof])
  const filtered = Boolean(search.location || roof)
  const track = useRef<HTMLUListElement>(null)
  const listKey = `${search.location}|${roof}`
  const at = useCarousel(track, list.length, listKey)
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
          <>
            <ul className="fleet__grid" key={listKey} ref={track}>
              {list.map((v) => (
                <Card key={v.id} v={v} onReserve={() => reserve(v.id)} />
              ))}
            </ul>
            {/* phones: where you are in the swipeable row */}
            {list.length > 1 && (
              <div className="fleet__pager" aria-hidden="true">
                <span className="fleet__track">
                  <span style={{ '--at': at, '--n': list.length } as CSSProperties} />
                </span>
                <span className="fleet__count">
                  {at + 1} of {list.length}
                </span>
              </div>
            )}
          </>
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
          {specsOf().map((s) => (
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

/*
  Phones show the fleet as a row you swipe (see Fleet.css). This reports
  which card is at the start of the row, for the pager under it.
*/
/** `listKey` changes whenever the filters swap the list for a new one */
function useCarousel(ref: RefObject<HTMLUListElement | null>, count: number, listKey: string) {
  const [at, setAt] = useState(0)
  useEffect(() => {
    setAt(0)
    const el = ref.current
    if (!el) return
    el.scrollLeft = 0
    let raf = 0
    const on = () => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        const first = el.firstElementChild as HTMLElement | null
        if (!first) return
        const step = first.offsetWidth + parseFloat(getComputedStyle(el).columnGap || '0')
        setAt(Math.min(count - 1, Math.max(0, Math.round(el.scrollLeft / step))))
      })
    }
    el.addEventListener('scroll', on, { passive: true })
    return () => {
      el.removeEventListener('scroll', on)
      cancelAnimationFrame(raf)
    }
  }, [ref, count, listKey])
  return at
}
