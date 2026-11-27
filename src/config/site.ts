/*
  One place for brand, navigation and integration settings.
*/
export const site = {
  name: 'Compass Pointe Rentals',
  tagline: 'Sun, sand, and amazing summer memories.',
  legalName: 'DWPT LLC',
  region: 'Boston, Cape Cod, Nantucket and Martha’s Vineyard',
  headline: 'Ready for your Cape and Islands adventure?',
  lede: 'Brand-new Rubicons with premium leather, low miles and a power sky roof, waiting for you by the ferry or the airport.',
  /* Real offer from the current site's contact page */
  services: 'Location-specific delivery, extended and seasonal rentals',
  nav: [
    { label: 'Fleet', href: '#fleet' },
    { label: 'How it works', href: '#how' },
    { label: 'FAQ', href: '#faq' },
    { label: 'Contact', href: '#contact' },
  ],
  /* NEEDED FROM THE CLIENT. Each one appears on the page once it is filled in. */
  contact: {
    phone: '' as string,
    email: '' as string,
  },
} as const

/*
  Wheelbase. Set VITE_WHEELBASE_DEALER_ID in .env.local and every Reserve
  button hands the guest to Wheelbase checkout with the chosen Jeep.
  handoff 'embed' opens checkout inside the reserve panel on this site;
  'redirect' sends the guest to Wheelbase's hosted store instead.
  Docs: https://docs.wheelbasepro.com/docs
*/
export const wheelbase = {
  dealerId: (import.meta.env.VITE_WHEELBASE_DEALER_ID as string | undefined) || '',
  handoff: 'embed' as 'embed' | 'redirect',
  hostedUrl: 'https://widget.wheelbasepro.com/',
  scriptUrl: 'https://d2toxav8qvoos4.cloudfront.net/latest/wheelbase-widget.js',
  locale: 'en-us',
  storeType: 'auto',
  theme: {
    primaryColor: '#c2413b',
    secondaryColor: '#3a4f66',
    textColor: '#0b2540',
    textSecondaryColor: '#6b7d8f',
    surfaceColor: '#ffffff',
    cardColor: '#ffffff',
    borderColor: '#d6dfe7',
  },
} as const
