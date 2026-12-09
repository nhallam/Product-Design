// The whole /present/basis deck lives in this one ordered array.
// Edit text, reorder lines, add or delete slides here; no component changes needed.
//
// Every slide names its `section` (shown in the corner counter, e.g. "Gumroad 3 / 13")
// and a `type`:
//
//   title      { heading, subheading? }
//   text       { heading, body?, bullets? }
//   prototype  { title, src, bet?, line?, startClick?, fit? }
//                src         a page in /public, embedded live
//                bet, line   the caption bar above it: the bet in large type, one line beside it
//                startClick  a CSS selector clicked once on arrival, to open on a later state
//                fit         'center' (default) scales a small prototype up and centres it;
//                            'fill' leaves a prototype that lays out its own full page
//   video      { title, src, sub?, startTime? }   startTime is in seconds
//   numbers    { heading, figures: [{ value, label, source? }] }   two to four figures
//   images     { heading, sub?, images: [{ src, alt, width, height }] }
//                one image is shown large; several sit in a row at one height
//   section    { heading? }                    a divider; shows the section name by default
//
// Any slide can also take:
//
//   extra      true keeps the slide out of the arrow-key flow; it is reached from the
//              grid (G) or its own link. Put extras last, in their own section.

export type Slide = { section: string; extra?: boolean } & (
  | { type: 'title'; heading: string; subheading?: string }
  | { type: 'text'; heading: string; body?: string; bullets?: string[] }
  | {
      type: 'prototype'
      title: string
      src: string
      bet?: string
      line?: string
      startClick?: string
      fit?: 'center' | 'fill'
    }
  | { type: 'video'; title: string; src: string; sub?: string; startTime?: number }
  | { type: 'numbers'; heading: string; figures: { value: string; label: string; source?: string }[] }
  | { type: 'images'; heading: string; sub?: string; images: { src: string; alt: string; width: number; height: number }[] }
  | { type: 'section'; heading?: string }
)

export const slides: Slide[] = [
  // ── Gumroad ──────────────────────────────────────────────────────────────
  {
    section: 'Gumroad',
    type: 'title',
    heading: 'Tipping on Gumroad',
    subheading: 'How hard should a checkout push you to tip?',
  },
  {
    section: 'Gumroad',
    type: 'text',
    heading: 'The brief',
    body: 'Set by the founder for new designers: bring cafe tipping to online checkout. The UI is the easy part. The real decision is how much pressure to apply, and when.',
  },

  {
    section: 'Gumroad',
    type: 'images',
    heading: 'Precedent and patterns',
    sub: 'How other products ask for a tip.',
    images: [
      { src: '/present/precedent-substack.webp', alt: 'Substack pledge form with yearly, monthly, founding and no pledge options', width: 629, height: 616 },
      { src: '/present/precedent-square.webp', alt: 'Square terminal tip screen with 15%, 20% and 25% buttons', width: 997, height: 928 },
      { src: '/present/precedent-courier.webp', alt: 'Courier rating screens that ask for a tip after the star rating', width: 1600, height: 1200 },
      { src: '/present/precedent-uber.webp', alt: 'Uber trip rating with $1, $3 and $5 tip buttons', width: 548, height: 472 },
      { src: '/present/precedent-grocery.webp', alt: 'Grocery delivery checkout with a preselected shopper tip', width: 800, height: 1731 },
    ],
  },
  {
    section: 'Gumroad',
    type: 'images',
    heading: 'Sketches',
    sub: 'Ideas on paper before anything on screen.',
    images: [{ src: '/present/sketches.webp', alt: 'Notebook page of tipping ideas: sliders, round up, presets, games and a thank-you video', width: 1085, height: 1500 }],
  },

  // The prototypes: competing bets, from most pressure to least.
  {
    section: 'Gumroad',
    type: 'prototype',
    title: 'Leave a tip',
    src: '/gumroad-prototypes/tip.html',
    bet: 'Tipping is a habit',
    line: 'A cafe terminal moment: preselected, with social proof.',
  },
  {
    section: 'Gumroad',
    type: 'prototype',
    title: 'Fair-price slider',
    src: '/gumroad-prototypes/slider.html',
    bet: 'Tipping is pricing',
    line: 'Anchor above the base price and let the buyer slide.',
  },
  {
    section: 'Gumroad',
    type: 'prototype',
    title: 'Checkout tipping',
    src: '/gumroad-prototypes/checkout.html',
    bet: 'Tipping is a choice of games',
    line: 'Inline and skippable: percentage, custom, round up, or fun.',
  },
  {
    section: 'Gumroad',
    type: 'prototype',
    title: 'Tip upsell',
    src: '/gumroad-prototypes/upsell.html',
    bet: 'Tipping is an add-on',
    line: 'Offered alongside the purchase, not in its way.',
    // Pressing Pay is what reveals the tip panel; open with it already showing.
    startClick: '#go-tip',
  },
  {
    section: 'Gumroad',
    type: 'prototype',
    title: 'Back the creator',
    src: '/gumroad-prototypes/backcreator.html',
    bet: 'Tipping is patronage',
    line: 'Support the person and their goal, not the product.',
  },
  {
    section: 'Gumroad',
    type: 'prototype',
    title: 'Thank-you moment',
    src: '/gumroad-prototypes/thankyou.html',
    bet: 'Tipping is gratitude',
    line: 'Ask after the value is delivered. Easy to decline.',
  },

  {
    section: 'Gumroad',
    type: 'video',
    title: 'What shipped',
    sub: 'Presets above the Pay button, 20% preselected.',
    src: '/Gumroad_Tipping1.mp4',
    // The recording opens on the Gumroad homepage; the tip section arrives at 19s.
    startTime: 19,
  },
  {
    section: 'Gumroad',
    type: 'text',
    heading: 'My part',
    body: 'PLACEHOLDER: which prototypes and code were mine.',
  },
  {
    section: 'Gumroad',
    type: 'numbers',
    heading: 'At launch',
    figures: [
      { value: '~4%', label: 'more creator earnings at launch', source: 'Gumroad, Aug 2024' },
      { value: 'Mostly US', label: 'where tippers were', source: 'Gumroad, Aug 2024' },
      { value: 'Still live', label: 'in Gumroad checkout today' },
    ],
  },
  {
    section: 'Gumroad',
    type: 'text',
    heading: 'Then creators pushed back',
    body: 'A preselected tip felt like pressure on their customers. The default changed to no tip: a smaller lift in exchange for trust.',
  },
  {
    section: 'Gumroad',
    type: 'title',
    heading: 'A default is the product acting on your behalf.',
    subheading: 'Push too hard and you win the metric and lose the trust.',
  },

  // ── Extras: not in the arrow-key flow, reachable from the grid (G) ────────
  {
    section: 'Extras',
    extra: true,
    type: 'prototype',
    title: 'The complete checkout',
    src: '/gumroad-prototypes/final.html',
  },
]
