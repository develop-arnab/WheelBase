import { useEffect, useId, useRef, useState, type CSSProperties, type RefObject } from 'react'
import { site } from '../config/site'
import { faqs } from '../data/faq'
import { bases } from '../data/places'
import { useInView } from '../lib/reveal'
import { toFleet } from './Header'
import { Icon, type IconName } from './Icon'
import './Info.css'

/*
  How it works: three steps on a rail. The rail fills as the section scrolls
  past and each step lights up when the fill reaches it.
*/
export function HowItWorks() {
  const [ref, seen] = useInView<HTMLElement>()
  const track = useRef<HTMLOListElement>(null)
  const p = useScrollProgress(track)
  const steps: { icon: IconName; title: string; body: string; meta: string }[] = [
    {
      icon: 'front',
      title: 'Choose your Jeep',
      body: 'Filter by where you’re staying. Every Jeep shows its pick-up point up front.',
      meta: `${bases.length} pick-up points`,
    },
    {
      icon: 'calendar',
      title: 'Reserve your dates',
      body: 'Pick your dates and confirm through our secure checkout. Your confirmation and pick-up details arrive by email.',
      meta: 'Secure checkout, confirmation by email',
    },
    {
      icon: 'key',
      title: 'Pick up and go',
      body: 'Collect your Jeep at its pick-up point, slide the roof back and head for the beach.',
      meta: bases.map((b) => b.short).join(', '),
    },
  ]
  return (
    <section className="sect sect--sand how" id="how" ref={ref} data-shown={seen || undefined} aria-labelledby="how-title">
      <div className="wrap">
        <header className="how__head">
          <h2 className="how__title" id="how-title">
            Three steps to the beach
          </h2>
          <div className="how__aside">
            <p>Choose it, book it, drive it. Here’s how a rental works, from the first click to the first stretch of sand.</p>
            <button type="button" className="btn btn--ink" onClick={toFleet}>
              Find your Jeep
              <Icon name="arrowRight" size={18} />
            </button>
          </div>
        </header>
        <ol className="how__track" ref={track} style={{ '--prog': p } as CSSProperties}>
          <li className="how__rail" aria-hidden="true">
            <span />
          </li>
          {steps.map((s, i) => {
            const active = p >= (i + 0.35) / steps.length - 0.1
            return (
              <li key={s.title} className="hstep" data-active={active || undefined}>
                <span className="hstep__node" aria-hidden="true">
                  <Icon name={s.icon} size={22} />
                </span>
                <article className="hstep__card">
                  <span className="hstep__num" aria-hidden="true">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <h3 className="hstep__title">{s.title}</h3>
                  <p className="hstep__body">{s.body}</p>
                  <p className="hstep__meta">
                    <Icon name="check" size={15} />
                    {s.meta}
                  </p>
                </article>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}

/* 0 when the element's top reaches 85% down the screen, 1 when it is well into view */
function useScrollProgress(ref: RefObject<HTMLElement | null>) {
  const [p, setP] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setP(1)
      return
    }
    let raf = 0
    const update = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight
      const span = Math.min(vh * 0.6, r.height + vh * 0.25)
      const next = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / span))
      setP((o) => (Math.abs(o - next) > 0.004 ? Math.round(next * 1000) / 1000 : o))
    }
    const on = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => {
      window.removeEventListener('scroll', on)
      window.removeEventListener('resize', on)
      cancelAnimationFrame(raf)
    }
  }, [ref])
  return p
}

export function Faq() {
  const [ref, seen] = useInView<HTMLElement>()
  const [open, setOpen] = useState<number | null>(0)
  const id = useId()
  const items = faqs()
  return (
    <section className="sect sect--paper faq" id="faq" ref={ref} data-shown={seen || undefined} aria-labelledby="faq-title">
      <div className="wrap faq__grid">
        <header className="shead faq__head">
          <h2 className="shead__title" id="faq-title">
            Good to know
          </h2>
          <p className="shead__lede">
            The questions guests ask most before they book.
          </p>
        </header>
        <div className="faq__list">
          {items.map((f, i) => {
            const on = open === i
            return (
              <div key={f.q} className="faq__item" data-open={on || undefined}>
                <h3>
                  <button type="button" className="faq__q" aria-expanded={on} aria-controls={`${id}-${i}`} onClick={() => setOpen(on ? null : i)}>
                    {f.q}
                    <span className="faq__sign" aria-hidden="true">
                      <Icon name="plus" size={18} />
                    </span>
                  </button>
                </h3>
                <div className="faq__a" id={`${id}-${i}`} role="region" aria-label={f.q} inert={!on || undefined}>
                  <div>
                    <p>{f.a}</p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/* Closing band, and the contact details once the client has supplied them. */
export function Closing() {
  const { phone, email } = site.contact
  return (
    <section className="closing" id="contact" aria-labelledby="closing-title">
      <div className="wrap closing__inner">
        <div>
          <h2 className="closing__title" id="closing-title">
            {site.tagline}
          </h2>
          <p className="closing__lede">
            {site.services}. Tell us your dates and where you’re staying.
          </p>
        </div>
        <div className="closing__actions">
          <button type="button" className="btn btn--book btn--lg" onClick={toFleet}>
            Reserve a Jeep
          </button>
          {(phone || email) && (
            <div className="closing__contact">
              {phone && (
                <a href={`tel:${phone.replace(/[^+\d]/g, '')}`}>
                  <Icon name="phone" size={18} />
                  {phone}
                </a>
              )}
              {email && (
                <a href={`mailto:${email}`}>
                  <Icon name="mail" size={18} />
                  {email}
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
