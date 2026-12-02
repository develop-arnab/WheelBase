import { bookingHref, bookingTarget, site } from '../config/site'
import { fleet } from '../data/fleet'
import { bases } from '../data/places'
import { Logo } from './Header'
import { Icon } from './Icon'
import './Footer.css'

/* Footer, as in the reference: the brand and contact, the fleet, the pick-up points. */
export function Footer() {
  const { phone, email } = site.contact
  const names = [...new Set(fleet.map((v) => v.name))]
  return (
    <footer className="footer" id="contact">
      <div className="wrap footer__grid">
        <div className="footer__brand">
          <Logo variant="badge-island" />
          <p>{site.about}</p>
          <ul className="footer__contact">
            {phone && (
              <li>
                <a href={`tel:${phone.replace(/[^+\d]/g, '')}`}>
                  <Icon name="phone" size={16} />
                  {phone}
                </a>
              </li>
            )}
            {email && (
              <li>
                <a href={`mailto:${email}`}>
                  <Icon name="mail" size={16} />
                  {email}
                </a>
              </li>
            )}
            <li>
              <span>
                <Icon name="pin" size={16} />
                {site.region}
              </span>
            </li>
          </ul>
          <a className="btn btn--gold" href={bookingHref()} {...bookingTarget()}>
            Book now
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
        <div>
          <h2 className="footer__h">Locations</h2>
          <ul>
            {bases.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        </div>
      </div>
      <div className="wrap footer__base">
        <p>
          © {new Date().getFullYear()} {site.legalName}. All rights reserved.
        </p>
        <p>Premium 4x4 rentals for Boston, Cape Cod and the Islands.</p>
      </div>
    </footer>
  )
}
