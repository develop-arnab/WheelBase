import { useEffect, useId, useRef, useState } from 'react'
import { site, wheelbase } from '../config/site'
import { fleet, MODEL, photosOf } from '../data/fleet'
import { baseById, bases } from '../data/places'
import { announce, hostedCheckoutUrl, reservationFor, reservationQuery, useBooking, type Reservation } from '../lib/booking'
import { daysBetween, formatLong, formatRange } from '../lib/dates'
import { useWheelbase } from '../lib/wheelbase'
import { Calendar, type DateEnd } from './DateRange'
import { specsOf, usd } from './Fleet'
import { Icon } from './Icon'
import './Reserve.css'

/*
  The reserve panel. Every Reserve button opens it with its Jeep already
  chosen; dates carry over from the hero search. "Continue to checkout"
  hands the reservation (vehicle_id, Wheelbase rental_id, location, dates)
  to Wheelbase: embedded here, or by redirect, as set in site.ts.

  Until the client's Wheelbase dealer ID is set, the last step says plainly
  that online checkout isn't connected yet.
*/
type Stage = 'review' | 'opening' | 'checkout' | 'offline'

export function ReserveSheet() {
  const { reserving: v, close, search, setSearch, reserve } = useBooking()
  const [stage, setStage] = useState<Stage>('review')
  const [editing, setEditing] = useState<DateEnd>(search.from && !search.to ? 'to' : 'from')
  const [error, setError] = useState<string | null>(null)
  const [photo, setPhoto] = useState(0)
  const [attempt, setAttempt] = useState(0)
  const [sent, setSent] = useState<Reservation | null>(null)
  const box = useRef<HTMLDivElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const opener = useRef<HTMLElement | null>(null)
  const uid = useId()

  const live = Boolean(wheelbase.dealerId)
  const wb = useWheelbase(stage === 'checkout' && live, attempt)

  // a new vehicle starts at the review step, first photo
  useEffect(() => {
    setStage('review')
    setPhoto(0)
    setError(null)
  }, [v?.id])

  // open: remember what opened it, lock the page, focus the title; close: give focus back
  const open = Boolean(v)
  useEffect(() => {
    if (!open) return
    opener.current = document.activeElement as HTMLElement | null
    document.documentElement.style.overflow = 'hidden'
    requestAnimationFrame(() => title.current?.focus({ preventScroll: true }))
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      if (e.key === 'Tab' && box.current) trapTab(e, box.current)
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.documentElement.style.overflow = ''
      document.removeEventListener('keydown', onKey)
      opener.current?.focus?.({ preventScroll: true })
    }
  }, [open, close])

  if (!v) return null
  const base = baseById(v.base)
  const photos = photosOf(v)
  const { from, to } = search
  const days = from && to ? Math.max(1, daysBetween(from, to)) : 0

  const submit = () => {
    if (!from || !to) {
      setError(from ? 'Choose a return date.' : 'Choose your pick-up and return dates.')
      setEditing(from ? 'to' : 'from')
      requestAnimationFrame(() => box.current?.querySelector('[data-error]')?.scrollIntoView({ behavior: 'smooth', block: 'center' }))
      return
    }
    setError(null)
    const r = reservationFor(v, from, to)
    announce(r)
    setSent(r)
    if (!live) {
      setStage('offline')
      return
    }
    if (wheelbase.handoff === 'redirect') {
      setStage('opening')
      window.location.assign(hostedCheckoutUrl(r))
      return
    }
    // the embedded Wheelbase widget reads the dates from the address bar
    const url = new URL(window.location.href)
    reservationQuery(r).forEach((value, key) => url.searchParams.set(key, value))
    window.history.replaceState(null, '', url)
    setStage('checkout')
  }

  const wide = stage === 'checkout'

  return (
    <div className="rsv" data-wide={wide || undefined}>
      <div className="rsv__scrim" onClick={close} />
      <div className="rsv__panel" role="dialog" aria-modal="true" aria-labelledby={`${uid}-t`} ref={box}>
        <div className="rsv__top">
          {stage === 'checkout' || stage === 'offline' ? (
            <button type="button" className="rsv__back" onClick={() => setStage('review')}>
              <Icon name="arrowLeft" size={18} />
              {v.name}
            </button>
          ) : (
            <p className="rsv__kicker">Reserve</p>
          )}
          <button type="button" className="rsv__close" onClick={close} aria-label="Close">
            <Icon name="x" size={18} />
          </button>
        </div>

        {stage === 'review' || stage === 'opening' ? (
          <>
            <div className="rsv__scroll">
              <figure className="rsv__media">
                <img key={photos[photo]} src={photos[photo]} alt={`${v.name}, ${v.year} ${MODEL}`} width={1200} height={750} />
                <span className="rsv__where">
                  <Icon name="pin" size={14} />
                  {base.where}
                </span>
              </figure>
              {photos.length > 1 && (
                <div className="rsv__thumbs" role="group" aria-label="Photos">
                  {photos.map((p, i) => (
                    <button key={p} type="button" aria-pressed={i === photo} aria-label={`Photo ${i + 1} of ${photos.length}`} onClick={() => setPhoto(i)}>
                      <img src={p} alt="" width={120} height={75} />
                    </button>
                  ))}
                </div>
              )}

              <div className="rsv__head">
                <div>
                  <h2 className="rsv__name" id={`${uid}-t`} tabIndex={-1} ref={title}>
                    {v.name}
                  </h2>
                  <p className="rsv__model">
                    {v.year} {MODEL}
                  </p>
                </div>
                <p className="rsv__rate">
                  <strong>{usd(v.dayRate)}</strong>
                  <span>/ day</span>
                </p>
              </div>
              <ul className="rsv__specs">
                {specsOf(v).map((s) => (
                  <li key={s.label}>
                    <Icon name={s.icon} size={15} />
                    {s.label}
                  </li>
                ))}
              </ul>

              <label className="rsv__field">
                <span className="rsv__label">Jeep</span>
                <span className="rsv__select">
                  <select value={v.id} onChange={(e) => reserve(e.target.value)}>
                    {bases.map((b) => (
                      <optgroup key={b.id} label={b.name}>
                        {fleet
                          .filter((x) => x.base === b.id)
                          .map((x) => (
                            <option key={x.id} value={x.id}>
                              {x.name}, {x.year}, {usd(x.dayRate)} a day
                            </option>
                          ))}
                      </optgroup>
                    ))}
                  </select>
                  <Icon name="chevron" size={16} />
                </span>
              </label>

              <div className="rsv__field">
                <span className="rsv__label">Pick-up</span>
                <p className="rsv__value">
                  <Icon name="pin" size={17} />
                  {base.where}
                </p>
              </div>

              <div className="rsv__field" data-error={error ? true : undefined}>
                <span className="rsv__label" id={`${uid}-d`}>
                  Dates
                  {from && to && <span className="rsv__range">{formatRange(from, to)}</span>}
                </span>
                <div className="rsv__cal" role="group" aria-labelledby={`${uid}-d`}>
                  <Calendar
                    from={from}
                    to={to}
                    editing={editing}
                    onEditing={setEditing}
                    onChange={(f, t) => {
                      setSearch({ from: f, to: t })
                      setError(null)
                    }}
                  />
                </div>
                {error && (
                  <p className="rsv__error" role="alert">
                    {error}
                  </p>
                )}
              </div>
            </div>

            <div className="rsv__bar">
              <div className="rsv__sum" aria-live="polite">
                {days ? (
                  <>
                    <strong>{usd(days * v.dayRate)}</strong>
                    <span>
                      {days} {days === 1 ? 'day' : 'days'}, estimated. Final price at checkout.
                    </span>
                  </>
                ) : (
                  <>
                    <strong>{usd(v.dayRate)}</strong>
                    <span>a day. Choose dates to see your total.</span>
                  </>
                )}
              </div>
              <button type="button" className="btn btn--book btn--lg rsv__go" onClick={submit} disabled={stage === 'opening'}>
                {stage === 'opening' ? (
                  <>
                    <span className="rsv__spin" aria-hidden="true" />
                    Opening checkout
                  </>
                ) : (
                  <>
                    Continue to checkout
                    <Icon name="arrowRight" size={18} />
                  </>
                )}
              </button>
            </div>
          </>
        ) : stage === 'checkout' ? (
          <div className="rsv__scroll rsv__checkout">
            {wb === 'ready' ? (
              v.wheelbaseId ? (
                <listing-details dealer-id={wheelbase.dealerId} rental-id={v.wheelbaseId} locale={wheelbase.locale} {...themeAttrs()} />
              ) : (
                <wheelbase-store dealer-id={wheelbase.dealerId} locale={wheelbase.locale} store-type={wheelbase.storeType} hide-hero {...themeAttrs()} />
              )
            ) : wb === 'error' ? (
              <div className="rsv__state">
                <p className="h3">Checkout didn’t load.</p>
                <p>Check your connection, then try again.</p>
                <button type="button" className="btn btn--ink" onClick={() => setAttempt((n) => n + 1)}>
                  Try again
                </button>
              </div>
            ) : (
              <div className="rsv__state" aria-live="polite">
                <span className="rsv__spin rsv__spin--big" aria-hidden="true" />
                <p className="h3">Opening secure checkout</p>
                <p>
                  {v.name}, {from && to ? formatRange(from, to) : ''}
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="rsv__scroll">
            <div className="rsv__state rsv__state--done">
              <span className="rsv__tick" aria-hidden="true">
                <Icon name="check" size={26} />
              </span>
              <h2 className="rsv__name" id={`${uid}-t`} tabIndex={-1} ref={title}>
                {v.name} is ready to book
              </h2>
              {sent && (
                <dl className="rsv__summary">
                  <div>
                    <dt>Jeep</dt>
                    <dd>
                      {v.name}, {v.year} {MODEL}
                    </dd>
                  </div>
                  <div>
                    <dt>Pick-up</dt>
                    <dd>{base.where}</dd>
                  </div>
                  <div>
                    <dt>Dates</dt>
                    <dd>
                      {formatLong(sent.pickup_date)} to {formatLong(sent.return_date)}
                    </dd>
                  </div>
                </dl>
              )}
              <p>Online checkout is being connected to our booking system and opens here shortly.</p>
              {site.contact.email && sent && (
                <a className="btn btn--ink" href={`mailto:${site.contact.email}?subject=${encodeURIComponent(`Reservation request: ${v.name}`)}&body=${encodeURIComponent(requestText(sent, v.name))}`}>
                  <Icon name="mail" size={18} />
                  Email this request
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

const themeAttrs = () => ({
  'primary-color': wheelbase.theme.primaryColor,
  'secondary-color': wheelbase.theme.secondaryColor,
  'text-color': wheelbase.theme.textColor,
  'text-secondary-color': wheelbase.theme.textSecondaryColor,
  'surface-color': wheelbase.theme.surfaceColor,
  'card-color': wheelbase.theme.cardColor,
  'border-color': wheelbase.theme.borderColor,
})

const requestText = (r: Reservation, name: string) =>
  [`Vehicle: ${name} (${r.vehicle_id})`, `Pick-up: ${baseById(r.location).where}`, `Dates: ${formatLong(r.pickup_date)} to ${formatLong(r.return_date)}`].join('\n')

/** keep Tab inside the panel while it is open */
function trapTab(e: KeyboardEvent, root: HTMLElement) {
  const els = Array.from(root.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),select,input,[tabindex]:not([tabindex="-1"])')).filter((el) => el.offsetParent !== null)
  if (!els.length) return
  const first = els[0]
  const last = els[els.length - 1]
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault()
    last.focus()
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault()
    first.focus()
  }
}
