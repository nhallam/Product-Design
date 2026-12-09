// The prototypes shown at /present/basis, in tab order.
// Edit, reorder, add or delete lines here; no component changes needed.
//
//   group       the sub heading it sits under in the list; a heading appears
//               wherever the group changes
//   label       the name in the list
//   src         a page in /public, embedded live
//   startClick  a CSS selector clicked once on arrival, to open on a later state

export type Prototype = { group: string; label: string; src: string; startClick?: string }

export const prototypes: Prototype[] = [
  { group: 'During Payment', label: 'Option 1', src: '/gumroad-prototypes/tip.html' },
  { group: 'During Payment', label: 'Option 2', src: '/gumroad-prototypes/checkout.html' },
  { group: 'During Payment', label: 'Option 3', src: '/gumroad-prototypes/upsell.html', startClick: '#go-tip' },
  { group: 'After Payment', label: 'Fair-price slider', src: '/gumroad-prototypes/slider.html' },
  { group: 'After Payment', label: 'Back the creator', src: '/gumroad-prototypes/backcreator.html' },
  { group: 'After Payment', label: 'Thank-you moment', src: '/gumroad-prototypes/thankyou.html' },
  { group: 'Final Version', label: 'Complete checkout', src: '/gumroad-prototypes/final.html' },
]
