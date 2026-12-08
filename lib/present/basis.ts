// The whole /present/basis deck lives in this one ordered array.
// Edit text, reorder lines, add or delete slides here; no component changes needed.
//
// Every slide names its `section` (shown in the corner counter, e.g. "Gumroad 3 / 13")
// and a `type`:
//
//   title      { heading, subheading? }
//   text       { heading, body?, bullets? }
//   prototype  { title, src, fit? }            src is a page in /public, embedded live.
//                                              fit: 'center' (default) scales a small
//                                              prototype up and centres it; 'fill' leaves
//                                              a prototype that lays out its own full page.
//   video      { title, src }                  src is a video in /public
//   numbers    { heading, figures: [{ value, label, source? }] }   two to four figures
//   section    { heading? }                    a divider; shows the section name by default

export type Slide = { section: string } & (
  | { type: 'title'; heading: string; subheading?: string }
  | { type: 'text'; heading: string; body?: string; bullets?: string[] }
  | { type: 'prototype'; title: string; src: string; fit?: 'center' | 'fill' }
  | { type: 'video'; title: string; src: string }
  | { type: 'numbers'; heading: string; figures: { value: string; label: string; source?: string }[] }
  | { type: 'section'; heading?: string }
)

export const slides: Slide[] = [
  // ── Intro ────────────────────────────────────────────────────────────────
  { section: 'Intro', type: 'title', heading: 'Nick Hallam', subheading: 'Product designer and founder' },
  {
    section: 'Intro',
    type: 'text',
    heading: "What I'll show today",
    bullets: ['Placeholder: first thing', 'Placeholder: second thing', 'Placeholder: third thing'],
  },

  // ── Tiller (placeholders) ────────────────────────────────────────────────
  { section: 'Tiller', type: 'section' },
  { section: 'Tiller', type: 'title', heading: 'Tiller', subheading: 'Placeholder: one line on what it was' },
  { section: 'Tiller', type: 'text', heading: 'The problem', body: 'Placeholder: who it was for and what was broken.' },
  { section: 'Tiller', type: 'text', heading: 'The idea', body: 'Placeholder: the button for time tracking.' },
  {
    section: 'Tiller',
    type: 'text',
    heading: 'What we made',
    bullets: ['Placeholder: hardware', 'Placeholder: software', 'Placeholder: onboarding'],
  },
  {
    section: 'Tiller',
    type: 'numbers',
    heading: 'Placeholder: the result',
    figures: [
      { value: '00', label: 'placeholder label', source: 'Placeholder source' },
      { value: '00', label: 'placeholder label', source: 'Placeholder source' },
      { value: '00', label: 'placeholder label' },
    ],
  },
  { section: 'Tiller', type: 'text', heading: 'What I learned', body: 'Placeholder: the takeaway.' },

  // ── Gumroad ──────────────────────────────────────────────────────────────
  {
    section: 'Gumroad',
    type: 'title',
    heading: 'Tipping on Gumroad',
    subheading: 'Does a cafe habit carry over to online checkout?',
  },
  {
    section: 'Gumroad',
    type: 'text',
    heading: 'The brief',
    body: 'Set by the founder as a brief for new designers. Would US buyers tip online? Would everyone else understand it? How closely should it copy the cafe?',
  },
  { section: 'Gumroad', type: 'prototype', title: 'Leave a tip', src: '/gumroad-prototypes/tip.html' },
  { section: 'Gumroad', type: 'prototype', title: 'Checkout tipping', src: '/gumroad-prototypes/checkout.html' },
  { section: 'Gumroad', type: 'prototype', title: 'Tip upsell', src: '/gumroad-prototypes/upsell.html' },
  { section: 'Gumroad', type: 'prototype', title: 'Thank-you moment', src: '/gumroad-prototypes/thankyou.html' },
  { section: 'Gumroad', type: 'prototype', title: 'Back the creator', src: '/gumroad-prototypes/backcreator.html' },
  { section: 'Gumroad', type: 'prototype', title: 'Fair-price slider', src: '/gumroad-prototypes/slider.html' },
  { section: 'Gumroad', type: 'prototype', title: 'The complete checkout', src: '/gumroad-prototypes/final.html' },
  { section: 'Gumroad', type: 'video', title: 'What shipped', src: '/Gumroad_Tipping1.mp4' },
  {
    section: 'Gumroad',
    type: 'text',
    heading: 'What happened next',
    body: 'Launched days after a creator poll. Creators pushed back on a preselected tip. The default changed to no tip: a smaller lift in exchange for trust.',
  },
  {
    section: 'Gumroad',
    type: 'numbers',
    heading: 'The result',
    figures: [
      { value: '~4%', label: 'more creator earnings at launch', source: 'Gumroad, Aug 2024' },
      { value: 'Mostly US', label: 'where tippers were', source: 'Gumroad, Aug 2024' },
      { value: 'Still live', label: 'in Gumroad checkout today' },
    ],
  },
  { section: 'Gumroad', type: 'text', heading: 'In hindsight', body: 'Placeholder: what I would do differently.' },

  // ── AI experiments (placeholders) ────────────────────────────────────────
  { section: 'AI experiments', type: 'section' },
  {
    section: 'AI experiments',
    type: 'text',
    heading: 'Placeholder: why I build these',
    body: 'Placeholder: small tools for my own problems, shipped in code.',
  },
  { section: 'AI experiments', type: 'prototype', title: 'Side-by-side prototype', src: '/kiki/matches.html', fit: 'fill' },
  { section: 'AI experiments', type: 'video', title: 'Splity', src: '/Splity.mp4' },

  // ── End ──────────────────────────────────────────────────────────────────
  { section: 'End', type: 'title', heading: 'Thank you', subheading: 'Questions' },
]
