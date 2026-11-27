import { useEffect, useState } from 'react'
import { site } from '../config/site'
import { Icon } from './Icon'
import './Header.css'

const BRAND = `${(import.meta.env.BASE_URL as string | undefined) ?? '/'}brand/`

/* The client's logo: the horizontal lockup in the header, the badge with Nantucket in the footer. */
export function Logo({ variant = 'horizontal' }: { variant?: 'horizontal' | 'badge-island' }) {
  const size = variant === 'horizontal' ? { width: 912, height: 370 } : { width: 614, height: 511 }
  return <img className={`logo logo--${variant}`} src={`${BRAND}compass-pointe-${variant}-blue.svg`} alt={site.name} {...size} />
}

export const toFleet = () => document.getElementById('fleet')?.scrollIntoView({ behavior: 'smooth', block: 'start' })

/*
  Sticky header. Clear over the hero's sky, solid once the page scrolls.
  Phone and email appear as soon as the client's details are in site.ts.
*/
export function Header() {
  const [menu, setMenu] = useState(false)
  const [solid, setSolid] = useState(false)
  const { phone, email } = site.contact

  useEffect(() => {
    const on = () => setSolid(window.scrollY > 12)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  useEffect(() => {
    document.documentElement.style.overflow = menu ? 'hidden' : ''
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(false)
    document.addEventListener('keydown', onKey)
    return () => {
      document.documentElement.style.overflow = ''
      document.removeEventListener('keydown', onKey)
    }
  }, [menu])

  const book = () => {
    setMenu(false)
    toFleet()
  }

  return (
    <header className="header" data-solid={solid || menu || undefined} data-menu={menu || undefined}>
      <div className="header__bar wrap">
        <a className="header__home" href="#top" aria-label={`${site.name}, home`} onClick={() => setMenu(false)}>
          <Logo />
        </a>
        <nav className="header__nav" id="main-nav" aria-label="Main">
          {site.nav.map((n) => (
            <a key={n.href} href={n.href} onClick={() => setMenu(false)}>
              {n.label}
            </a>
          ))}
          {(phone || email) && (
            <div className="header__contact">
              {phone && (
                <a href={`tel:${phone.replace(/[^+\d]/g, '')}`}>
                  <Icon name="phone" size={17} />
                  {phone}
                </a>
              )}
              {email && (
                <a href={`mailto:${email}`}>
                  <Icon name="mail" size={17} />
                  {email}
                </a>
              )}
            </div>
          )}
          <button type="button" className="btn btn--book btn--lg header__menubook" onClick={book}>
            Book now
          </button>
        </nav>
        {phone && (
          <a className="header__call" href={`tel:${phone.replace(/[^+\d]/g, '')}`} aria-label={`Call ${phone}`}>
            <Icon name="phone" size={18} />
          </a>
        )}
        <button type="button" className="btn btn--book header__book" onClick={book}>
          Book now
        </button>
        <button className="header__burger" aria-label={menu ? 'Close menu' : 'Open menu'} aria-expanded={menu} aria-controls="main-nav" onClick={() => setMenu((m) => !m)}>
          <span />
          <span />
        </button>
      </div>
    </header>
  )
}
