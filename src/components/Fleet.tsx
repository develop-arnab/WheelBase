import { useState, type CSSProperties } from 'react'
import { copy } from '../config/site'
import { fleet, type Vehicle } from '../data/fleet'
import { Icon } from './Icon'
import { GalleryDialog } from './Dialogs'
import { Reserve } from './Reserve'
import './Fleet.css'

/*
  The fleet, laid out as in the client's reference: a big title, filters
  with counts, then one card per vehicle with its photo, a short line about
  it, three specs and Reserve now.
*/

export function Fleet() {
  const makes = [...new Set(fleet.map((v) => v.make).filter(Boolean))]
  const [make, setMake] = useState<string | null>(null)
  const list = make ? fleet.filter((v) => v.make === make) : fleet
  const [gallery, setGallery] = useState<Vehicle | null>(null)
  const [filtered, setFiltered] = useState(false)
  const pick = (m: string | null) => {
    setMake(m)
    setFiltered(true)
  }

  return (
    <section className="fleet" id="fleet" aria-labelledby="fleet-title">
      {/* title band: the reference's plain title, set over a pale beach photo */}
      <header className="fleet__head" data-edit="sections/top" data-edit-label="Top of the page">
        <img className="fleet__bg" src={copy.images.banner} alt="" width={1280} height={960} fetchPriority="high" />
        <div className="fleet__headtext wrap">
          <h1 className="fleet__title" id="fleet-title">
            {copy.fleetIntro.title}
          </h1>
          <p className="fleet__lede">{copy.fleetIntro.lede}</p>
        </div>
      </header>

      <ul className="perks wrap" aria-label="Why rent with us" data-edit="sections/top" data-edit-label="Highlights">
        {copy.perks.map((p) => (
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
          <Pill on={!make} count={fleet.length} onClick={() => pick(null)}>
            All vehicles
          </Pill>
          {makes.map((m) => (
            <Pill key={m} on={make === m} count={fleet.filter((v) => v.make === m).length} onClick={() => pick(m)}>
              {m}
            </Pill>
          ))}
        </div>
        <p className="fleet__count" aria-live="polite">
          Showing <strong>{list.length}</strong> {list.length === 1 ? 'vehicle' : 'vehicles'}
        </p>
      </div>

      <ul className="fleet__grid wrap" key={make ?? 'all'} data-filtered={filtered || undefined}>
        {list.map((v, i) => (
          <Card key={v.id} v={v} priority={i < 2} index={i} onGallery={setGallery} />
        ))}
      </ul>
      <GalleryDialog vehicle={gallery} onClose={() => setGallery(null)} />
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

function Card({ v, priority, index, onGallery }: { v: Vehicle; priority: boolean; index: number; onGallery: (v: Vehicle) => void }) {
  return (
    <li className="vcard" data-edit={`vehicles/${v.id}`} data-edit-label={v.name} style={{ "--i": index } as CSSProperties}>
      <div className="vcard__media">
        <button type="button" className="vcard__photo" onClick={() => onGallery(v)} aria-label={`View ${v.gallery.length} photos of ${v.name}`}>
          <img
            src={v.image || undefined}
            alt=""
            width={1280}
            height={960}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            fetchPriority={priority ? 'high' : 'auto'}
          />
          <span className="vcard__count">
            <Icon name="camera" size={15} />
            {v.gallery.length} {v.gallery.length === 1 ? 'photo' : 'photos'}
          </span>
        </button>
        <span className="vcard__make">{v.make}</span>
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
          <li>
            <Icon name="seat" size={16} />
            {v.seats}
          </li>
          <li>
            <Icon name="axle" size={16} />
            {v.drive}
          </li>
          <li>
            <Icon name="gearbox" size={16} />
            {v.transmission}
          </li>
        </ul>
        <Reserve v={v} />
      </div>
    </li>
  )
}
