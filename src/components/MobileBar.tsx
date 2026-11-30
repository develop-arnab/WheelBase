import { useEffect, useState } from 'react'
import { useBooking } from '../lib/booking'
import { toFleet } from './Header'
import './MobileBar.css'

/*
  Phones only: Reserve stays within thumb reach once the hero has gone.

  It steps aside wherever the page already has its own Reserve buttons in
  view (the hero, the fleet, the closing band and footer), so there is never
  a second red button on screen. It also hides while the reserve panel is open.
*/
const WATCH = ['top', 'fleet', 'contact', 'site-footer']

export function MobileBar() {
  const { reserving } = useBooking()
  const [covered, setCovered] = useState(true)

  useEffect(() => {
    const els = WATCH.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => Boolean(el))
    if (!els.length || !('IntersectionObserver' in window)) return
    const inView = new Set<Element>()
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) inView.add(e.target)
          else inView.delete(e.target)
        }
        setCovered(inView.size > 0)
      },
      // a section counts once it fills a fifth of the screen; the hero until it is nearly gone
      { rootMargin: '0px 0px -20% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  const shown = !covered && !reserving
  return (
    <div className="mbar" data-shown={shown || undefined} aria-hidden={!shown || undefined} inert={!shown || undefined}>
      <button type="button" className="btn btn--book btn--lg mbar__go" onClick={toFleet}>
        Reserve a Jeep
      </button>
    </div>
  )
}
