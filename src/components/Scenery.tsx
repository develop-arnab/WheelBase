import { useId } from 'react'
import './Scenery.css'

/* The beach scene behind the hero: sky, far headlands, sea, sand and dunes, drawn in SVG and CSS. Static. */

// deterministic scatter, so the grass is the same on every render
function rand(seed: number) {
  let t = seed
  return () => {
    t = (t * 16807) % 2147483647
    return (t - 1) / 2147483646
  }
}

const DUNE_W = 400
const DUNE_H = 140
/** height of the dune's crest at x, in viewBox units from the top */
function crest(x: number) {
  const a = 62 * Math.exp(-(((x - 70) / 95) ** 2))
  const b = 34 * Math.exp(-(((x - 210) / 80) ** 2))
  const c = 12 * Math.exp(-(((x - 320) / 60) ** 2))
  return DUNE_H - 8 - Math.max(a, b * 0.9 + a * 0.35, c + b * 0.3)
}

function dunePath() {
  const pts: string[] = []
  for (let x = 0; x <= DUNE_W; x += 8) pts.push(`${x} ${crest(x).toFixed(1)}`)
  return `M0 ${DUNE_H} L${pts.join(' L')} L${DUNE_W} ${DUNE_H} Z`
}

function grass(seed: number) {
  const r = rand(seed)
  const blades: { d: string; o: number; w: number }[] = []
  for (let i = 0; i < 46; i++) {
    const x = 6 + r() * 290
    const base = crest(x) + 2
    const n = 4 + Math.floor(r() * 5)
    const tall = 10 + r() * 16 * (base < 90 ? 1.2 : 0.8)
    for (let k = 0; k < n; k++) {
      const lean = (r() - 0.5) * 16 + 5
      const h = tall * (0.55 + r() * 0.5)
      const bx = x + (r() - 0.5) * 5
      blades.push({
        d: `M${bx.toFixed(1)} ${base.toFixed(1)} Q${(bx + lean * 0.3).toFixed(1)} ${(base - h * 0.6).toFixed(1)} ${(bx + lean).toFixed(1)} ${(base - h).toFixed(1)}`,
        o: 0.55 + r() * 0.45,
        w: 0.8 + r() * 0.7,
      })
    }
  }
  return blades
}

function fence() {
  const posts: { x: number; y: number; h: number }[] = []
  for (let x = 150; x <= 290; x += 6.5) posts.push({ x, y: crest(x) + 9, h: 13 })
  return posts
}

const DUNE = dunePath()
const GRASS_L = grass(7)
const GRASS_R = grass(31)
const FENCE = fence()

function Dune({ side, seed }: { side: 'left' | 'right'; seed: number }) {
  const blades = side === 'left' ? GRASS_L : GRASS_R
  const id = `dune-${side}`
  return (
    <svg className={`set__dune set__dune--${side}`} viewBox={`0 0 ${DUNE_W} ${DUNE_H}`} preserveAspectRatio="xMinYMax meet">
      <defs>
        <linearGradient id={`${id}-fill`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#efe4ca" />
          <stop offset="0.55" stopColor="#e6d8b8" />
          <stop offset="1" stopColor="#ecdfc3" />
        </linearGradient>
        <linearGradient id={`${id}-shade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c9b48a" stopOpacity="0.35" />
          <stop offset="1" stopColor="#c9b48a" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g transform={side === 'right' ? `translate(${DUNE_W} 0) scale(-1 1)` : undefined}>
        <path d={DUNE} fill={`url(#${id}-fill)`} />
        <path d={DUNE} fill={`url(#${id}-shade)`} transform="translate(14 6)" opacity="0.6" />
        {seed % 2 === 1 && (
          <g className="set__fence">
            <path d={`M${FENCE.map((p) => `${p.x} ${p.y - p.h * 0.75}`).join(' L')}`} />
            <path d={`M${FENCE.map((p) => `${p.x} ${p.y - p.h * 0.3}`).join(' L')}`} />
            {FENCE.map((p, i) => (
              <rect key={i} x={p.x - 0.9} y={p.y - p.h} width="1.8" height={p.h} rx="0.6" />
            ))}
          </g>
        )}
        <g className="set__grass">
          {blades.map((b, i) => (
            <path key={i} d={b.d} strokeOpacity={b.o} strokeWidth={b.w} />
          ))}
        </g>
      </g>
    </svg>
  )
}

/** a soft cumulus: overlapping puffs, lit from above, edges blurred */
function Cloud({ className }: { className: string }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg className={`set__cloud ${className}`} viewBox="0 0 220 90" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.6" stopColor="#f6f9fb" />
          <stop offset="1" stopColor="#d9e6ef" />
        </linearGradient>
        <filter id={`${id}f`} x="-20%" y="-30%" width="140%" height="160%">
          <feGaussianBlur stdDeviation="2.4" />
        </filter>
      </defs>
      <g fill={`url(#${id}g)`} filter={`url(#${id}f)`}>
        <ellipse cx="110" cy="66" rx="98" ry="18" />
        <circle cx="72" cy="52" r="26" />
        <circle cx="112" cy="40" r="34" />
        <circle cx="152" cy="54" r="24" />
        <circle cx="44" cy="62" r="16" />
        <circle cx="180" cy="64" r="14" />
      </g>
    </svg>
  )
}

export function Scenery() {
  return (
    <div className="set" aria-hidden="true">
      <div className="set__sky">
        <div className="set__sun" />
        <Cloud className="set__cloud--a" />
        <Cloud className="set__cloud--b" />
        <Cloud className="set__cloud--c" />
        <Cloud className="set__cloud--d" />
        <svg className="set__gulls" viewBox="0 0 60 24">
          <path className="set__gull" d="M2 10 Q7 3 12 10 Q17 3 22 10" />
          <path className="set__gull set__gull--2" d="M34 16 Q38 10 42 16 Q46 10 50 16" />
        </svg>
        <div className="set__haze" />
      </div>
      <svg className="set__far set__far--left" viewBox="0 0 300 30" preserveAspectRatio="xMinYMax meet">
        <path d="M0 30 C40 22 80 19 130 18 C170 17 200 21 240 25 C265 27 285 29 300 30 Z" />
        <g transform="translate(118 0)">
          <path d="M3 18 L4.5 6 L9.5 6 L11 18 Z" />
          <rect x="4.2" y="3.4" width="5.6" height="2.6" />
          <path d="M5 3.4 L7 0.8 L9 3.4 Z" />
        </g>
      </svg>
      <svg className="set__far set__far--right" viewBox="0 0 300 30" preserveAspectRatio="xMaxYMax meet">
        <path d="M0 30 C60 25 110 23 170 24 C220 25 260 27 300 30 Z" />
      </svg>
      <div className="set__sea">
        <div className="set__glitter" />
        <svg className="set__sail" viewBox="0 0 20 22">
          <path d="M10 0 L10 17 L2 17 Z" />
          <path d="M11 3 L11 17 L17 17 Z" opacity="0.8" />
          <path d="M1 18 L19 18 L16 21 L4 21 Z" />
        </svg>
      </div>
      <div className="set__sand" />
      <svg className="set__surf set__surf--back" viewBox="0 0 1200 20" preserveAspectRatio="none">
        <path className="set__surf-line" d="M0 8 C80 4 160 12 260 8 S420 4 520 9 S700 13 800 7 S980 3 1080 9 S1160 11 1200 8" />
      </svg>
      <svg className="set__surf" viewBox="0 0 1200 20" preserveAspectRatio="none">
        <path className="set__surf-wash" d="M0 6 C60 2 120 11 200 7 S330 3 420 8 S560 12 660 6 S820 2 920 8 S1100 11 1200 6 L1200 20 L0 20 Z" />
        <path className="set__surf-line" d="M0 6 C60 2 120 11 200 7 S330 3 420 8 S560 12 660 6 S820 2 920 8 S1100 11 1200 6" />
      </svg>
      <Dune side="left" seed={2} />
      <Dune side="right" seed={1} />
      <div className="set__vignette" />
    </div>
  )
}
