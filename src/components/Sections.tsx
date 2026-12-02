import { bookingHref, bookingTarget, site } from '../config/site'
import { bases } from '../data/places'
import { Icon } from './Icon'
import { VehiclePhoto } from './VehiclePhoto'
import './Sections.css'

/*
  The sections below the fleet: what the reference page does not have.
  All static (the client asked for no animation).
*/

/* Where you can pick up: the four places, each a quiet card */
export function Locations() {
  return (
    <section className="sect sect--soft" id="locations" aria-labelledby="loc-title">
      <div className="wrap">
        <header className="sect__head">
          <h2 className="sect__title" id="loc-title">
            Locations
          </h2>
          <p className="sect__lede">Pick up in four places across Boston, Cape Cod and the Islands, or ask about delivery to where you are staying.</p>
        </header>
        <ul className="places">
          {bases.map((b) => (
            <li key={b} className="place">
              <span className="place__icon" aria-hidden="true">
                <Icon name="pin" size={20} />
              </span>
              <h3 className="place__name">{b}</h3>
              <p className="place__note">Pick-up and delivery</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* How booking works: a real sequence, so the steps are numbered */
export function HowItWorks() {
  return (
    <section className="sect" id="how" aria-labelledby="how-title">
      <div className="wrap">
        <header className="sect__head">
          <h2 className="sect__title" id="how-title">
            How it works
          </h2>
          <p className="sect__lede">From choosing your 4x4 to the first stretch of sand, in three steps.</p>
        </header>
        <ol className="steps">
          {site.steps.map((s, i) => (
            <li key={s.title} className="step">
              <span className="step__num" aria-hidden="true">
                {i + 1}
              </span>
              <h3 className="step__title">{s.title}</h3>
              <p className="step__body">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

/* Closing band: one last way into the booking engine, over a Cape cottage by the sea */
export function BookBand() {
  const { phone, email } = site.contact
  return (
    <section className="band" aria-labelledby="band-title">
      <VehiclePhoto id="cta-cottage" className="band__bg" sizes="100vw" />
      <div className="band__inner wrap">
        <h2 className="band__title" id="band-title">
          Ready for the Cape and Islands?
        </h2>
        <p className="band__lede">Reserve your Jeep, Grenadier or Defender today.</p>
        <div className="band__actions">
          <a className="btn btn--gold btn--lg" href={bookingHref()} {...bookingTarget()}>
            Book now
            <Icon name="arrowRight" size={16} />
          </a>
          {phone && (
            <a className="btn btn--light btn--lg" href={`tel:${phone.replace(/[^+\d]/g, '')}`}>
              <Icon name="phone" size={16} />
              {phone}
            </a>
          )}
          {email && !phone && (
            <a className="btn btn--light btn--lg" href={`mailto:${email}`}>
              <Icon name="mail" size={16} />
              Email us
            </a>
          )}
        </div>
      </div>
    </section>
  )
}
