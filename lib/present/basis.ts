// The prototypes shown at /present/basis, in tab order.
// Edit, reorder, add or delete lines here; no component changes needed.
//
//   label       the name on the tab
//   src         a page in /public, embedded live
//   startClick  a CSS selector clicked once on arrival, to open on a later state

export type Prototype = { label: string; src: string; startClick?: string }

export const prototypes: Prototype[] = [
  { label: 'Leave a tip', src: '/gumroad-prototypes/tip.html' },
  { label: 'Fair-price slider', src: '/gumroad-prototypes/slider.html' },
  { label: 'Checkout tipping', src: '/gumroad-prototypes/checkout.html' },
  { label: 'Tip upsell', src: '/gumroad-prototypes/upsell.html', startClick: '#go-tip' },
  { label: 'Back the creator', src: '/gumroad-prototypes/backcreator.html' },
  { label: 'Thank-you moment', src: '/gumroad-prototypes/thankyou.html' },
  { label: 'Complete checkout', src: '/gumroad-prototypes/final.html' },
]
