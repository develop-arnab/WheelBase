import { bookingHref, bookingTarget, copy, tel } from '../config/site'
import { fleet } from '../data/fleet'
import { Logo } from './Header'
import { Icon } from './Icon'
import './Footer.css'

/* Footer, as in the reference: the brand and contact, the fleet, the add-ons. */
export function Footer() {
  const b = copy.business
  const names = [...new Set(fleet.map((v) => v.name))]
  return (
    <footer className="footer" id="contact" data-edit="settings/business" data-edit-label="Business details">
      <div className="wrap footer__grid">
        <div className="footer__brand">
          <Logo variant="badge-island" />
          <p>{b.about}</p>
          <ul className="footer__contact">
            {b.phone && (
              <li>
                <a href={tel(b.phone)}>
                  <Icon name="phone" size={16} />
                  {b.phone}
                </a>
              </li>
            )}
            {b.email && (
              <li>
                <a href={`mailto:${b.email}`}>
                  <Icon name="mail" size={16} />
                  {b.email}
                </a>
              </li>
            )}
            <li>
              <span>
                <Icon name="pin" size={16} />
                {b.location}
              </span>
            </li>
          </ul>
          <a className="btn btn--gold" href={bookingHref()} {...bookingTarget()}>
            {copy.buttons.book}
          </a>
        </div>
        <nav aria-labelledby="footer-fleet">
          <h2 className="footer__h" id="footer-fleet">
            Our fleet
          </h2>
          <ul>
            {names.map((n) => (
              <li key={n}>
                <a href="#fleet">{n}</a>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-labelledby="footer-addons">
          <h2 className="footer__h" id="footer-addons">
            {copy.addons.title}
          </h2>
          <ul>
            {copy.addons.items.map((a) => (
              <li key={a.title}>
                <a href="#addons">{a.title}</a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="wrap footer__base">
        <p>
          © {new Date().getFullYear()} {b.legalName}. All rights reserved.
        </p>
        <p>{b.tagline}</p>
      </div>
    </footer>
  )
}
