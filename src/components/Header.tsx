import { useEffect, useState } from 'react'
import { bookingHref, bookingTarget, copy, site, tel } from '../config/site'
import { Icon } from './Icon'
import './Header.css'

const BRAND = `${(import.meta.env.BASE_URL as string | undefined) ?? '/'}brand/`

/* The client's logo: the horizontal lockup in the header, the badge with Nantucket in the footer. */
export function Logo({ variant = 'horizontal' }: { variant?: 'horizontal' | 'badge-island' }) {
  const size = variant === 'horizontal' ? { width: 912, height: 370 } : { width: 614, height: 511 }
  return <img className={`logo logo--${variant}`} src={`${BRAND}compass-pointe-${variant}-blue.svg`} alt={copy.business.name} {...size} />
}

/*
  Sticky header, as in the reference: logo, uppercase links, the phone number
  (once the client gives it) and Book now. Phones: logo, Book now and a menu.
*/
export function Header() {
  const [menu, setMenu] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState<string>(site.nav[0].href)
  const { phone } = copy.business

  useEffect(() => {
    document.documentElement.style.overflow = menu ? 'hidden' : ''
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(false)
    document.addEventListener('keydown', onKey)
    return () => {
      document.documentElement.style.overflow = ''
      document.removeEventListener('keydown', onKey)
    }
  }, [menu])

  /*
    The gold underline follows the section on screen: the last section whose top
    has scrolled past the header; at the very bottom of the page, the last link.
  */
  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const line = 140
      let current: string = site.nav[0].href
      for (const n of site.nav) {
        const el = document.querySelector(n.href)
        if (el && el.getBoundingClientRect().top <= line) current = n.href
      }
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
      if (atBottom) current = site.nav[site.nav.length - 1].href
      setActive(current)
      setScrolled(window.scrollY > 8)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <header className="header" data-edit="settings/business" data-edit-label="Phone and business details" data-menu={menu || undefined} data-scrolled={scrolled || undefined}>
      <div className="header__bar wrap">
        <a className="header__home" href="#top" aria-label={`${copy.business.name}, home`} onClick={() => setMenu(false)}>
          <Logo />
        </a>
        <nav className="header__nav" id="main-nav" aria-label="Main">
          {site.nav.map((n) => (
            <a
              key={n.href}
              href={n.href}
              aria-current={active === n.href ? 'page' : undefined}
              onClick={() => {
                setActive(n.href)
                setMenu(false)
              }}
            >
              {n.label}
            </a>
          ))}
        </nav>
        <div className="header__end">
          {phone && (
            <a className="header__phone" href={tel(phone)}>
              <Icon name="phone" size={16} />
              {phone}
            </a>
          )}
          <a className="btn btn--gold header__book" href={bookingHref()} {...bookingTarget()}>
            {copy.buttons.book}
          </a>
          <button className="header__burger" aria-label={menu ? 'Close menu' : 'Open menu'} aria-expanded={menu} aria-controls="main-nav" onClick={() => setMenu((m) => !m)}>
            <Icon name={menu ? 'x' : 'menu'} size={24} />
          </button>
        </div>
      </div>
    </header>
  )
}
