import { FAMILY, yearSpan } from '../data/fleet'
import { Icon, type IconName } from './Icon'
import { Picture } from './Picture'
import './Rubicon.css'

/*
  Inside the Rubicon: the short marketing section the client asked for.
  Every line is either from the client's current site (new 2025–2026
  Rubicons, premium leather, low miles, power sky roof) or true of every
  Wrangler Rubicon (it is the off-road model, with 4x4 as standard).
*/
const features: { icon: IconName; title: string; body: string }[] = [
  {
    icon: 'sun',
    title: 'Power sky roof',
    body: 'Press a button and the roof slides back. Sun and sea air all the way to the beach.',
  },
  {
    icon: 'seat',
    title: 'Premium leather',
    body: 'Leather seats throughout, and the latest comfort and technology features inside.',
  },
  {
    icon: 'gauge',
    title: 'Brand-new, low miles',
    body: `Every Jeep is a ${yearSpan().replace('–', ' or ')} model, kept with low miles.`,
  },
  {
    icon: 'axle',
    title: 'Rubicon 4x4',
    body: 'The off-road Wrangler, at home on sandy tracks, back roads and harbour hills.',
  },
]

export function Rubicon() {
  return (
    <section className="sect sect--fog rubi" id="rubicon" aria-labelledby="rubi-title">
      <div className="wrap rubi__grid">
        <header className="rubi__head">
          <h2 className="shead__title" id="rubi-title">
            Inside the Rubicon
          </h2>
          <p className="shead__lede">
            The {FAMILY} is the Wrangler built for days like these: roof back, windows down, the beach at the end of the road.
          </p>
        </header>
        <figure className="rubi__media">
          <Picture name="fleet/blue-sky-side" alt="A blue Jeep Wrangler Rubicon seen from the side" sizes="(min-width: 1000px) 55vw, 100vw" />
        </figure>
        <ul className="rubi__list">
          {features.map((f) => (
            <li key={f.title} className="rubi__item">
              <span className="rubi__icon" aria-hidden="true">
                <Icon name={f.icon} size={22} />
              </span>
              <h3 className="rubi__title">{f.title}</h3>
              <p className="rubi__body">{f.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
