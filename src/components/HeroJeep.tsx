import { useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { FAMILY, fleet, paints, photosOf, type Vehicle } from '../data/fleet'
import type { JeepRenderer } from '../stage/JeepRenderer'
import { Icon } from './Icon'

/*
  The hero showcase: one Jeep for each paint in the fleet drives in from the
  right, stops in the hero's Jeep spot to be seen, then drives off to the
  left; after a short pause the next colour arrives.

  The 3D canvas is a full-width band across the hero, sitting behind the
  copy, so a car can cross the whole screen while the buttons and search bar
  stay clickable (the band takes no pointer events). The figure in the grid
  keeps the Jeep's spot in the layout: the band is framed from its position,
  and it holds the still image shown if WebGL or the model isn't available.
*/

declare global {
  interface Window {
    /** the standalone preview inlines the model here */
    __PJR_MODEL__?: string
  }
}

const BASE_URL = (import.meta.env.BASE_URL as string | undefined) ?? '/'
const MODEL_URL = () => window.__PJR_MODEL__ ?? `${BASE_URL}models/jeep.glb`

/* a left-facing three-quarter view: the nose points left and a little toward us */
const YAW = 1.3
const PITCH = 0.075
const TAN = Math.tan((26 * Math.PI) / 180 / 2)
/* where each car appears and disappears, in metres along its heading from the spot */
const ENTER_AT = -12
const EXIT_AT = 14
const ARRIVE_S = 2.9
const HOLD_MS = 2600
const LEAVE_S = 2.3
const GAP_MS = 650
/* the still image takes over if the model hasn't arrived by now */
const FALLBACK_MS = 4500

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4)
const easeInCubic = (t: number) => t * t * t

/** an element's layout position inside an ancestor, ignoring transforms (so scroll depth doesn't move the framing) */
function offsetWithin(el: HTMLElement, root: HTMLElement) {
  let top = 0
  let left = 0
  let n: HTMLElement | null = el
  while (n && n !== root) {
    top += n.offsetTop
    left += n.offsetLeft
    n = n.offsetParent as HTMLElement | null
  }
  return { top, left }
}

/** one Jeep for each paint, in fleet order */
export const lineup = (): Vehicle[] => {
  const seen = new Set<string>()
  return fleet.filter((v) => !seen.has(v.paint) && (seen.add(v.paint), true))
}

type Props = {
  hero: RefObject<HTMLElement | null>
  stage: RefObject<HTMLCanvasElement | null>
  /** told which Jeep is parked in the spot, so "Reserve now" books that one */
  onActive: (v: Vehicle) => void
  onReserve: (v: Vehicle) => void
}

export function HeroStage({ hero, stage, onActive, onReserve }: Props) {
  const figure = useRef<HTMLElement>(null)
  const cars = useMemo(lineup, [])
  const [parked, setParked] = useState<Vehicle | null>(null)
  const [fallback, setFallback] = useState(false)

  useEffect(() => {
    let alive = true
    let r: JeepRenderer | null = null
    let ro: ResizeObserver | null = null
    const fallbackTimer = window.setTimeout(() => alive && setFallback(true), FALLBACK_MS)

    // frame the band around the figure: same centre, the car about as big as the still
    const frame = () => {
      const S = hero.current
      const F = figure.current
      const C = stage.current
      if (!S || !F || !C || !r) return
      const at = offsetWithin(F, S)
      const figH = F.offsetHeight
      const figTop = at.top
      const bandTop = figTop - figH * 0.62
      const bandH = figH * 1.85
      C.style.top = `${bandTop}px`
      C.style.height = `${bandH}px`
      // a little smaller on phones, so the whole car fits the width when parked
      const carPx = figH * (S.offsetWidth < 720 ? 0.52 : 0.6)
      const dist = (1.85 * bandH) / (2 * TAN * carPx)
      const yNdc = 1 - 2 * ((figTop + figH * 0.43 - bandTop) / bandH)
      const shift = ((at.left + F.offsetWidth / 2) / S.offsetWidth) * 2 - 1
      r.frameStage({ yaw: YAW, pitch: PITCH, dist, ty: 0.92 - yNdc * dist * TAN, shift })
    }

    const show = (v: Vehicle) => {
      r?.setPaint(paints[v.paint].hex, false)
      r?.setRoof(v.roof, false, false)
    }

    const run = async () => {
      try {
        const { JeepRenderer } = await import('../stage/JeepRenderer')
        if (!alive || !stage.current) return
        r = new JeepRenderer(stage.current)
        r.setAccessories([], false)
        show(cars[0])
        r.placeCar(ENTER_AT)
        frame()
        ro = new ResizeObserver(frame)
        if (hero.current) ro.observe(hero.current)
        await r.load(MODEL_URL())
        if (!alive) return
        window.clearTimeout(fallbackTimer)
        setFallback(false)
        stage.current.dataset.live = ''

        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          r.placeCar(0)
          setParked(cars[0])
          onActive(cars[0])
          return
        }
        for (let i = 0; alive; i = (i + 1) % cars.length) {
          const v = cars[i]
          show(v)
          await r.driveBetween(ENTER_AT, 0, ARRIVE_S, easeOutQuart)
          if (!alive) return
          setParked(v)
          onActive(v)
          await sleep(HOLD_MS)
          if (!alive) return
          setParked(null)
          await r.driveBetween(0, EXIT_AT, LEAVE_S, easeInCubic)
          await sleep(GAP_MS)
        }
      } catch {
        // no WebGL2 or no model: the still image and its caption stay
        if (!alive) return
        window.clearTimeout(fallbackTimer)
        setFallback(true)
        setParked(cars[0])
      }
    }
    void run()

    return () => {
      alive = false
      window.clearTimeout(fallbackTimer)
      ro?.disconnect()
      r?.dispose()
    }
    // the lineup and refs are fixed for the life of the hero
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const caption = parked ?? (fallback ? cars[0] : null)
  // keep the last caption's words while it fades out
  const last = useRef<Vehicle | null>(null)
  if (caption) last.current = caption
  const words = caption ?? last.current

  return (
    <figure className="lhero__jeep" ref={figure} data-fallback={fallback || undefined}>
      <div className="hjeep">
        <img className="hjeep__poster" src={photosOf(cars[0])[0]} alt={fallback ? `${cars[0].name}, a ${cars[0].year} ${FAMILY}` : ''} width={1200} height={750} />
      </div>
      <figcaption className="hjeep__cap" data-on={caption ? true : undefined} inert={!caption || undefined}>
        {words && (
          <>
            <span className="hjeep__name">{words.name}</span>
            <span className="hjeep__paint chart-voice">{paints[words.paint].name}</span>
            <button type="button" className="hjeep__go" onClick={() => onReserve(words)} aria-label={`Reserve ${words.name}`}>
              Reserve
              <Icon name="arrowRight" size={15} />
            </button>
          </>
        )}
      </figcaption>
    </figure>
  )
}
