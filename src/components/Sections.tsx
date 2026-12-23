import { bookingHref, bookingTarget, copy, tel } from '../config/site'
import { Icon } from './Icon'
import './Sections.css'

/*
  The sections below the fleet: what the reference page does not have.
  No entrance animations (the client asked for none); all words from
  src/content/sections/.
*/

/*
  Add-ons: marketing only. Customers choose them in the booking engine, so
  there is nothing to select here (as the client asked).
*/
export function AddOns() {
  const a = copy.addons
  return (
    <section className="sect sect--soft" id="addons" data-edit="sections/addons" data-edit-label="Add-ons" aria-labelledby="addons-title">
      <div className="wrap addons">
        <div className="addons__photo">
          <img src={copy.images.addons} alt={copy.images.addonsAlt} width={1280} height={960} loading="lazy" decoding="async" />
        </div>
        <div className="addons__text">
          <h2 className="sect__title addons__title" id="addons-title">
            {a.title}
          </h2>
          <p className="sect__lede addons__lede">{a.lede}</p>
          <ul className="addons__list">
            {a.items.map((item) => (
              <li key={item.title} className="addon">
                <span className="addon__icon" aria-hidden="true">
                  <Icon name={item.icon} size={22} />
                </span>
                <div>
                  <h3 className="addon__title">{item.title}</h3>
                  <p className="addon__body">{item.body}</p>
                </div>
              </li>
            ))}
          </ul>
          {a.note && <p className="addons__note">{a.note}</p>}
        </div>
      </div>
    </section>
  )
}

/* How it works: a real sequence, so the steps are numbered */
export function HowItWorks() {
  const h = copy.how
  return (
    <section className="sect" id="how" data-edit="sections/how" data-edit-label="How it works" aria-labelledby="how-title">
      <div className="wrap">
        <header className="sect__head">
          <h2 className="sect__title" id="how-title">
            {h.title}
          </h2>
          <p className="sect__lede">{h.lede}</p>
        </header>
        <ol className="steps">
          {h.steps.map((s, i) => (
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

/* Closing band: one last way into the booking engine, over a photo of the harbour */
export function BookBand() {
  const { phone, email } = copy.business
  return (
    <section className="band" data-edit="sections/closing" data-edit-label="Bottom banner" aria-labelledby="band-title">
      <img className="band__bg" src={copy.images.closing} alt="" width={1280} height={960} loading="lazy" decoding="async" />
      <div className="band__inner wrap">
        <h2 className="band__title" id="band-title">
          {copy.closing.title}
        </h2>
        <p className="band__lede">{copy.closing.lede}</p>
        <div className="band__actions">
          <a className="btn btn--gold btn--lg" href={bookingHref()} {...bookingTarget()}>
            {copy.buttons.book}
            <Icon name="arrowRight" size={16} />
          </a>
          {phone && (
            <a className="btn btn--light btn--lg" href={tel(phone)}>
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
