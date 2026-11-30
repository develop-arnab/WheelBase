import { useLayoutEffect, useRef } from 'react'
import { Picture } from './Picture'

/*
  The Jeep that drives into the hero.

  It is three pictures cut from one side-on render (tools: see
  assets/images/hero/): the body, and the two near wheels. That lets it
  really drive:
  - the car rolls in from beyond the right edge and brakes to a stop;
  - each wheel turns by exactly the distance travelled divided by its radius,
    on the same easing as the car, so the tyres roll instead of sliding;
  - the body rides on its suspension: a little bounce while moving, the nose
    dips under braking and rebounds when it stops;
  - sand kicks up behind the rear wheel while it moves and settles around
    both wheels when it stops.

  `start` flips true once the pictures have loaded (or the hero gives up
  waiting). With reduced motion it is simply parked.
*/

/* Where the wheels sit in the 1200 × 750 render, as fractions of its width and height */
const WHEEL_R = 0.08 // radius, as a fraction of the render's width
const FRONT = { x: 0.2621, y: 0.6447 }
const REAR = { x: 0.7367, y: 0.644 }
const GROUND_Y = 0.772 // where the tyres meet the ground

const DELAY = 250
const DRIVE_MS = 1750
/* quick at first, then a long, even brake */
const DRIVE_EASE = 'cubic-bezier(0.2, 0.55, 0.25, 1)'

type Props = { start: boolean; onLoad: () => void }

export function HeroCar({ start, onLoad }: Props) {
  const car = useRef<HTMLDivElement>(null)
  const body = useRef<HTMLDivElement>(null)
  const front = useRef<HTMLDivElement>(null)
  const rear = useRef<HTMLDivElement>(null)

  // three pictures; tell the hero once all are in
  const loaded = useRef(0)
  const one = () => {
    loaded.current += 1
    if (loaded.current === 3) onLoad()
  }

  // layout effect: the car must be placed off screen before the first frame it is visible
  // (runs once, when `start` turns true; its cleanup stops the drive if the hero goes away)
  useLayoutEffect(() => {
    if (!start) return
    const el = car.current
    if (!el || !body.current || !front.current || !rear.current) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !el.animate) return
    return drive(el, body.current, [front.current, rear.current])
  }, [start])

  return (
    <div className="car" ref={car}>
      <div className="car__body" ref={body}>
        <Picture name="hero/jeep-body" alt="A red Jeep Wrangler Rubicon, side on" sizes="(min-width: 1100px) 52vw, (min-width: 768px) 80vw, 100vw" priority onLoad={one} />
      </div>
      <div className="car__wheel car__wheel--front" ref={front}>
        <Picture name="hero/jeep-wheel-front" alt="" sizes="(min-width: 1100px) 9vw, 17vw" priority onLoad={one} />
      </div>
      <div className="car__wheel car__wheel--rear" ref={rear}>
        <Picture name="hero/jeep-wheel-rear" alt="" sizes="(min-width: 1100px) 9vw, 17vw" priority onLoad={one} />
      </div>
    </div>
  )
}

/** Runs the drive. Returns a function that stops it and leaves the car parked. */
function drive(el: HTMLElement, body: HTMLElement, wheels: HTMLElement[]) {
  const w = el.offsetWidth
  const box = el.getBoundingClientRect()
  // start with the whole car beyond the right edge of the screen
  const dist = Math.max(w * 0.6, window.innerWidth - box.left + w * 0.04)
  const radius = WHEEL_R * w
  const turn = (dist / radius) * (180 / Math.PI) // degrees; moving left turns the wheels anticlockwise
  const timing: KeyframeAnimationOptions = { duration: DRIVE_MS, delay: DELAY, easing: DRIVE_EASE, fill: 'backwards' }

  const anims: Animation[] = []
  const timers: number[] = []

  anims.push(el.animate([{ transform: `translateX(${dist}px)` }, { transform: 'translateX(0)' }], timing))
  for (const wheel of wheels) {
    anims.push(
      wheel.animate(
        [
          { transform: `rotate(${turn}deg)`, filter: 'blur(1.4px)' },
          { filter: 'blur(0.5px)', offset: 0.5 },
          { transform: 'rotate(0deg)', filter: 'blur(0px)' },
        ],
        timing,
      ),
    )
  }

  // suspension: a small bounce while moving, fading as it slows
  const amp = Math.max(1.2, w * 0.004)
  anims.push(
    body.animate(
      [
        { transform: 'translateY(0)' },
        { transform: `translateY(${-amp}px)`, offset: 0.18 },
        { transform: `translateY(${amp * 0.7}px)`, offset: 0.36 },
        { transform: `translateY(${-amp * 0.45}px)`, offset: 0.56 },
        { transform: `translateY(${amp * 0.2}px)`, offset: 0.78 },
        { transform: 'translateY(0)' },
      ],
      { duration: DRIVE_MS * 0.55, delay: DELAY, easing: 'linear' },
    ),
  )
  // braking: the nose dips while it slows, then the body rebounds once stopped
  const dip = Math.max(1.5, w * 0.006)
  anims.push(
    body.animate(
      [
        { transform: 'none' },
        { transform: `translateY(${dip}px) rotate(-1.1deg)`, offset: 0.55 },
        { transform: `translateY(${-dip * 0.3}px) rotate(0.35deg)`, offset: 0.8 },
        { transform: 'none' },
      ],
      { duration: DRIVE_MS * 0.45 + 650, delay: DELAY + DRIVE_MS * 0.55, easing: 'ease-in-out' },
    ),
  )

  // sand: puffs behind the rear wheel while it moves, fewer as it slows; a last settle at both wheels
  const puff = (at: { x: number }, size: number, drift: number, rise: number, life: number, strength: number) => {
    const p = document.createElement('span')
    p.className = 'car__dust'
    p.style.left = `${at.x * 100 + WHEEL_R * 60}%`
    p.style.top = `${GROUND_Y * 100}%`
    p.style.width = p.style.height = `${size}px`
    el.appendChild(p)
    const a = p.animate(
      [
        { transform: 'translate(-50%, -60%) scale(0.25)', opacity: 0 },
        { opacity: strength, offset: 0.18 },
        { transform: `translate(calc(-50% + ${drift}px), calc(-60% - ${rise}px)) scale(1.5)`, opacity: 0 },
      ],
      { duration: life, easing: 'cubic-bezier(0.2, 0.7, 0.3, 1)' },
    )
    a.onfinish = () => p.remove()
    anims.push(a)
  }
  const steps = 14
  for (let i = 0; i < steps; i++) {
    const t = i / steps // share of the drive
    const speed = 1 - t // the car is quickest at the start
    timers.push(
      window.setTimeout(
        () => {
          puff(REAR, w * (0.13 + 0.09 * speed), w * 0.16 * speed + w * 0.03, w * 0.04, 900 + 500 * speed, 0.55 * speed + 0.35)
          if (i % 2 === 0) puff(FRONT, w * (0.08 + 0.05 * speed), w * 0.12 * speed + w * 0.02, w * 0.025, 800, 0.35 * speed + 0.2)
        },
        DELAY + DRIVE_MS * 0.75 * t,
      ),
    )
  }
  timers.push(
    window.setTimeout(() => {
      // the dust catches up with the stopped car: a soft cloud drifting forward
      puff(REAR, w * 0.16, -w * 0.06, w * 0.02, 1300, 0.45)
      puff(FRONT, w * 0.14, -w * 0.07, w * 0.02, 1300, 0.4)
    }, DELAY + DRIVE_MS * 0.82),
  )

  return () => {
    timers.forEach((t) => window.clearTimeout(t))
    anims.forEach((a) => a.cancel())
    el.querySelectorAll('.car__dust').forEach((p) => p.remove())
  }
}
