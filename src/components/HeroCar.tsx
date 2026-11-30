import { useLayoutEffect, useRef } from 'react'
import { Picture } from './Picture'

/*
  The Jeep that drives into the hero, front first, from far away.

  The picture is a three-quarter front view, so the car arrives along its own
  heading: it appears small on the horizon to the right, comes towards us and
  to the left, and brakes to a stop in its parking spot. The motion is real
  perspective, not a slide and a zoom:
  - its distance shrinks on a braking curve, and both its size and its place
    on screen follow 1 / distance, so it creeps while far away and rushes in
    as it nears, always on the line from the vanishing point;
  - far away it is faint and a little hazy; it sharpens as it comes close;
  - the body dips its nose under braking and rebounds once stopped;
  - dust lifts from the near wheels as it comes in and settles when it stops.

  `start` turns true once the picture has loaded (or the hero gives up
  waiting). With reduced motion it is simply parked.
*/

/* Geometry of the render (fractions of its width and height) */
const GROUND = { x: 0.6, y: 0.78 } // middle of where the car meets the ground
const FRONT_WHEEL = { x: 0.49, y: 0.79 } // near front tyre on the ground
const REAR_WHEEL = { x: 0.83, y: 0.66 } // near rear tyre on the ground
/* The vanishing point of the car's heading, from GROUND, in widths of the render.
   It lies on the horizon (the top of the sea band in Hero.css, 62% down the picture). */
const VANISH = { x: 0.43, y: -0.1 }

const DELAY = 250
const DRIVE_MS = 2300
const FAR = 6.5 // starting distance, in multiples of the parked distance
const STEPS = 30

/** progress of the approach: quick at first, then a long, even brake */
const brake = (t: number) => 1 - Math.pow(1 - t, 2.6)

type Props = { start: boolean; onLoad: () => void }

export function HeroCar({ start, onLoad }: Props) {
  const car = useRef<HTMLDivElement>(null)
  const body = useRef<HTMLDivElement>(null)

  // layout effect: the car must be placed far away before the first frame it is visible
  // (runs once, when `start` turns true; its cleanup stops the drive if the hero goes away)
  useLayoutEffect(() => {
    if (!start) return
    const el = car.current
    if (!el || !body.current) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !el.animate) return
    return drive(el, body.current)
  }, [start])

  return (
    <div className="car" ref={car}>
      {/* the shadow travels and scales with the car */}
      <span className="hero__ground" aria-hidden="true" />
      <div className="car__body" ref={body}>
        <Picture
          name="fleet/red-sky-card"
          alt="A red Jeep Wrangler Rubicon with its sky roof closed"
          sizes="(min-width: 1100px) 52vw, (min-width: 768px) 80vw, 100vw"
          priority
          onLoad={onLoad}
        />
      </div>
    </div>
  )
}

/** Runs the drive. Returns a function that stops it and leaves the car parked. */
function drive(el: HTMLElement, body: HTMLElement) {
  const w = el.offsetWidth
  const vx = VANISH.x * w
  const vy = VANISH.y * w
  const anims: Animation[] = []
  const timers: number[] = []

  // the approach, sampled: distance z falls from FAR to 1 on the braking curve;
  // scale is 1/z and the car sits that far along the line from the vanishing point
  const frames: Keyframe[] = []
  for (let i = 0; i <= STEPS; i++) {
    const t = i / STEPS
    const z = FAR + (1 - FAR) * brake(t)
    const s = 1 / z
    const k = 1 - s
    frames.push({
      offset: t,
      transform: `translate(${(k * vx).toFixed(2)}px, ${(k * vy).toFixed(2)}px) scale(${s.toFixed(4)})`,
      opacity: Math.min(1, (s - 1 / FAR) * 9),
      filter: z > 1.05 ? `blur(${Math.min(1.6, (z - 1) * 0.3).toFixed(2)}px) saturate(${(1 - Math.min(0.35, (z - 1) * 0.07)).toFixed(2)})` : 'none',
    })
  }
  el.style.transformOrigin = `${GROUND.x * 100}% ${GROUND.y * 100}%`
  anims.push(el.animate(frames, { duration: DRIVE_MS, delay: DELAY, easing: 'linear', fill: 'backwards' }))

  // braking: the nose dips while it slows, then the body rebounds once stopped
  const dip = Math.max(1.5, w * 0.007)
  anims.push(
    body.animate(
      [
        { transform: 'none' },
        { transform: `translateY(${dip}px) rotate(-1.2deg)`, offset: 0.5 },
        { transform: `translateY(${-dip * 0.3}px) rotate(0.4deg)`, offset: 0.78 },
        { transform: 'none' },
      ],
      { duration: 1100, delay: DELAY + DRIVE_MS * 0.62, easing: 'ease-in-out' },
    ),
  )

  // dust from the near wheels, once the car is close enough to see it, fading as it slows
  const puff = (at: { x: number; y: number }, size: number, drift: number, rise: number, life: number, strength: number) => {
    const p = document.createElement('span')
    p.className = 'car__dust'
    p.style.left = `${at.x * 100}%`
    p.style.top = `${at.y * 100}%`
    p.style.width = p.style.height = `${size}px`
    el.appendChild(p)
    const a = p.animate(
      [
        { transform: 'translate(-50%, -60%) scale(0.3)', opacity: 0 },
        { opacity: strength, offset: 0.2 },
        { transform: `translate(calc(-50% + ${drift}px), calc(-60% - ${rise}px)) scale(1.6)`, opacity: 0 },
      ],
      { duration: life, easing: 'cubic-bezier(0.2, 0.7, 0.3, 1)' },
    )
    a.onfinish = () => p.remove()
    anims.push(a)
  }
  const puffs = 12
  for (let i = 0; i < puffs; i++) {
    const t = 0.3 + (0.55 * i) / puffs // share of the drive: from when it is near enough to see
    const speed = 1 - brake(t)
    timers.push(
      window.setTimeout(() => {
        // the car is scaled down while far, so sizes are in its own (unscaled) pixels
        puff(FRONT_WHEEL, w * (0.12 + 0.12 * speed), w * 0.12 * speed + w * 0.03, w * 0.03, 900 + 500 * speed, 0.35 + 0.4 * speed)
        if (i % 2 === 0) puff(REAR_WHEEL, w * (0.1 + 0.08 * speed), w * 0.1 * speed + w * 0.02, w * 0.025, 850, 0.25 + 0.3 * speed)
      }, DELAY + DRIVE_MS * t),
    )
  }
  timers.push(
    window.setTimeout(() => {
      // the dust catches up with the stopped car
      puff(FRONT_WHEEL, w * 0.17, -w * 0.06, w * 0.02, 1300, 0.4)
      puff(REAR_WHEEL, w * 0.13, -w * 0.05, w * 0.02, 1300, 0.3)
    }, DELAY + DRIVE_MS * 0.85),
  )

  return () => {
    timers.forEach((t) => window.clearTimeout(t))
    anims.forEach((a) => a.cancel())
    el.querySelectorAll('.car__dust').forEach((p) => p.remove())
  }
}
