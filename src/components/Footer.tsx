import { site } from '../config/site'
import { bases } from '../data/places'
import { useBooking } from '../lib/booking'
import { Logo } from './Header'
import './Footer.css'

export function Footer() {
  const { setSearch } = useBooking()
  const { phone, email } = site.contact
  return (
    <footer className="footer" id="site-footer">
      <div className="wrap footer__grid">
        <div className="footer__brand">
          <Logo variant="badge-island" />
          <p>Jeep Wrangler Rubicon rentals for {site.region}.</p>
        </div>
        <nav aria-label="Pick-up points">
          <h2 className="footer__h">Pick-up points</h2>
          <ul>
            {bases.map((b) => (
              <li key={b.id}>
                <a
                  href="#fleet"
                  onClick={() => setSearch({ location: b.id })}
                >
                  {b.name}
                </a>
                <span>{b.where}</span>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Footer">
          <h2 className="footer__h">Explore</h2>
          <ul>
            {site.nav.map((n) => (
              <li key={n.href}>
                <a href={n.href}>{n.label}</a>
              </li>
            ))}
            {phone && (
              <li>
                <a href={`tel:${phone.replace(/[^+\d]/g, '')}`}>{phone}</a>
              </li>
            )}
            {email && (
              <li>
                <a href={`mailto:${email}`}>{email}</a>
              </li>
            )}
          </ul>
        </nav>
      </div>
      <div className="wrap footer__base">
        <p>
          © {new Date().getFullYear()} {site.legalName}. {site.name}.
        </p>
        <a href="#top">Back to top</a>
      </div>
    </footer>
  )
}
