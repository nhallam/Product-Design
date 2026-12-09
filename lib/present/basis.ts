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
  { group: 'During Payment', label: 'Baseline', src: '/gumroad-prototypes/tip.html' },
  { group: 'During Payment', label: 'Something fun', src: '/gumroad-prototypes/checkout.html' },
  { group: 'During Payment', label: 'Split', src: '/gumroad-prototypes/upsell.html', startClick: '#go-tip' },
  { group: 'After Payment', label: 'Slider', src: '/gumroad-prototypes/slider.html' },
  { group: 'After Payment', label: 'Stretch Goal', src: '/gumroad-prototypes/backcreator.html' },
  { group: 'After Payment', label: 'Thank you', src: '/gumroad-prototypes/thankyou.html' },
  { group: 'Final Version', label: 'Complete checkout', src: '/gumroad-prototypes/final.html' },
]
