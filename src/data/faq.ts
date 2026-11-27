import { bases } from './places'
import { FAMILY, fleet, yearSpan } from './fleet'
import { site } from '../config/site'

/*
  DRAFT ANSWERS for the client to check. Anything about locations and the
  fleet is read from the data files; the rest is kept general on purpose
  until the client confirms their policies.
*/
export type Faq = { q: string; a: string }

export const faqs = (): Faq[] => [
  {
    q: 'Where do I pick up my Jeep?',
    a: `Each Jeep is based at one of ${bases.length} places: ${bases.map((b) => `${b.name} (${b.where})`).join(', ')}. The pick-up point is shown on every vehicle before you reserve.`,
  },
  {
    q: 'Which Jeeps do you rent?',
    a: `${fleet.length} ${yearSpan()} ${FAMILY}s with premium leather and low miles. Choose a sky roof that slides back at the press of a button, or a colour-matched hardtop.`,
  },
  {
    q: 'How does booking work?',
    a: 'Choose a Jeep and your dates, then confirm and pay through our secure booking system. Your confirmation and pick-up details arrive by email.',
  },
  {
    q: 'What do I need to rent?',
    a: 'Driver requirements, the deposit and any protection options are shown at checkout, before you pay anything.',
  },
  {
    q: 'Can I drive on the beach?',
    a: 'Some beaches allow over-sand driving with a permit, such as the track to Great Point on Nantucket and Race Point on the Cape. Permits and rules are set locally, so check before you go.',
  },
  {
    q: 'Do you deliver, or rent for longer stays?',
    a: `Yes. ${site.services}. Get in touch with your dates and where you’re staying.`,
  },
]
