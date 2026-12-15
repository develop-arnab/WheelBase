import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { bookingCode, bookingFrameSrc, bookingHref, bookingTarget, copy } from '../config/site'
import type { Vehicle } from '../data/fleet'
import { Icon } from './Icon'
import './Reserve.css'

/*
  "Reserve now" for one vehicle. With a Valara booking code it opens Valara's
  booking window over the page (see the note in config/site.ts). Without one
  it goes to the booking link, or to the contact details.
*/
export function Reserve({ v, children }: { v: Vehicle; children?: ReactNode }) {
  const code = bookingCode(v.bookingCode)
  const [src, setSrc] = useState<string | null>(null)
  const close = useCallback(() => setSrc(null), [])
  const label = `${copy.buttons.reserve}: ${v.name}`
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
    <>
      <button type="button" className="btn btn--gold vcard__reserve" aria-label={label} onClick={() => setSrc(bookingFrameSrc(code))}>
        {inner}
      </button>
      {/* drawn at the end of the page, so the card's hover lift cannot trap it */}
      {src && createPortal(<BookingWindow src={src} title={`Reserve ${v.name}`} onClose={close} />, document.body)}
    </>
  )
}

/*
  The booking window: Valara's frame over a dimmed page, closed by a click on
  the dimmed area, Esc, the close button, or the "close-iframe" message the
  frame sends when a booking is finished. It also runs Valara's handshake:
  it says hello to the frame every 250 ms (for up to 5 s, and again after each
  load of the frame, e.g. back from a payment page) until the frame answers;
  the frame uses this to check which site it is on.
*/
function BookingWindow({ src, title, onClose }: { src: string; title: string; onClose: () => void }) {
  const frame = useRef<HTMLIFrameElement>(null)
  const closeBtn = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const origin = new URL(src).origin
    let acked = false
    let timer: number | undefined
    let stopper: number | undefined
    const stop = () => {
      window.clearInterval(timer)
      window.clearTimeout(stopper)
      timer = undefined
    }
    const hello = () => {
      if (acked) return
      try {
        frame.current?.contentWindow?.postMessage({ type: 'valara:parent_hello', v: 1 }, origin)
      } catch {
        /* the frame is not ready yet */
      }
    }
    const start = () => {
      acked = false
      stop()
      hello()
      timer = window.setInterval(hello, 250)
      stopper = window.setTimeout(stop, 5000)
    }
    const onMessage = (e: MessageEvent) => {
      if (e.data === 'close-iframe') return onClose()
      if (e.origin !== origin || e.source !== frame.current?.contentWindow) return
      const d = e.data
      if (d && typeof d === 'object' && d.type === 'valara:parent_ack' && d.v === 1) {
        acked = true
        stop()
      }
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    const f = frame.current
    window.addEventListener('message', onMessage)
    document.addEventListener('keydown', onKey)
    f?.addEventListener('load', start)
    start()
    const overflow = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    closeBtn.current?.focus()
    return () => {
      stop()
      window.removeEventListener('message', onMessage)
      document.removeEventListener('keydown', onKey)
      f?.removeEventListener('load', start)
      document.documentElement.style.overflow = overflow
    }
  }, [src, onClose])

  return (
    <div className="bookwin" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="bookwin__box">
        <button ref={closeBtn} type="button" className="bookwin__close" onClick={onClose} aria-label="Close booking">
          <Icon name="x" size={20} />
        </button>
        <iframe ref={frame} className="bookwin__frame" src={src} title={title} allow="payment" />
      </div>
    </div>
  )
}
