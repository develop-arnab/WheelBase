import { useEffect, useRef, type ReactNode } from 'react'
import { bookingCode, bookingHref, bookingTarget, copy } from '../config/site'
import type { Vehicle } from '../data/fleet'
import { Icon } from './Icon'

/*
  "Reserve now" for one vehicle. With a booking code (Valara), the link
  carries data-valara-url and that vehicle's script is added right after it,
  where the booking company expects it; the script opens the booking window.
  If the script cannot run (wrong domain, blocked), the link still opens the
  booking page itself in a new tab. Without a code it goes to the booking
  link, or to the contact details.
*/
export function Reserve({ v, children }: { v: Vehicle; children?: ReactNode }) {
  const code = bookingCode(v.bookingCode)
  const box = useRef<HTMLSpanElement>(null)
  const label = `${copy.buttons.reserve}: ${v.name}`

  useEffect(() => {
    const el = box.current
    if (!el || !code) return
    const s = document.createElement('script')
    s.src = code.script
    s.async = true
    el.appendChild(s)
    return () => s.remove()
  }, [code?.script])

  const inner = (
    <>
      {children ?? copy.buttons.reserve}
      <Icon name="arrowRight" size={16} />
    </>
  )
  if (!code)
    return (
      <a className="btn btn--gold vcard__reserve" href={bookingHref(v)} {...bookingTarget()} aria-label={label}>
        {inner}
      </a>
    )
  return (
    <span ref={box} className="reserve">
      <a className="btn btn--gold vcard__reserve" href={code.url} data-valara-url={code.url} target="_blank" rel="noopener" aria-label={label}>
        {inner}
      </a>
    </span>
  )
}
