'use client'

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'

// The design sets this in Founders Grotesk Condensed (Semibold / Medium). The
// site doesn't ship that face yet, so it falls back to the condensed grotesk
// it does have; adding the font files makes the first name take over.
const CONDENSED = "'FoundersGroteskCondensed', 'AmericanGroteskCondensed', Arial, sans-serif"

const STORES = [
  { name: 'Ergot Records', borough: 'Manhattan', neighbourhood: 'East Village', hours: 'Mon–Thu 11 AM–7 PM; Fri–Sat 12–8 PM; Sun 12–6 PM', address: '32 E 2nd St, New York, NY 10003' },
  { name: 'Human Head', borough: 'Brooklyn', neighbourhood: 'East Williamsburg', hours: 'Daily 12–8 PM', address: '289 Meserole St, Brooklyn, NY 11206' },
  { name: 'Earwax Records', borough: 'Brooklyn', neighbourhood: 'Williamsburg', hours: 'Mon–Fri 11:30 AM–6:30 PM; Sat 11:30 AM–7 PM; Sun 12–6:30 PM', address: '339 Bedford Ave, Brooklyn, NY 11211' },
  { name: 'Manhattan45', borough: 'Manhattan', neighbourhood: 'East Village', hours: 'Tue–Sat 1–8 PM; Mon & Sun closed', address: '220 E 10th St, New York, NY 10003' },
  { name: '690 Woodward Garage', borough: 'Queens', neighbourhood: 'Ridgewood', hours: 'Daily 12–8 PM', address: 'Woodward Ave, Ridgewood, NY 11385' },
  { name: 'Academy Record Annex', borough: 'Brooklyn', neighbourhood: 'Greenpoint', hours: 'Daily 11 AM–7 PM', address: '242 Banker St, Brooklyn, NY 11222' },
  { name: 'Razor-N-Tape', borough: 'Brooklyn', neighbourhood: 'Greenpoint', hours: 'Fri 1–8 PM; Sat 12–8 PM; Sun 1–6 PM; Mon–Thu closed', address: '110 Meserole Ave, Brooklyn, NY 11222' },
  { name: 'Academy Records', borough: 'Manhattan', neighbourhood: 'Flatiron', hours: 'Mon 12–6 PM; Tue–Thu 12–7 PM; Fri–Sat 12–8 PM; Sun 12–7 PM', address: '12 W 18th St, New York, NY 10011' },
  { name: 'A-1', borough: 'Manhattan', neighbourhood: 'East Village', hours: 'Daily 12–8 PM', address: '439 E 6th St, New York, NY 10009' },
  { name: 'Revival Records', borough: 'Manhattan', neighbourhood: 'Greenwich Village', hours: 'Mon–Thu 10:30 AM–10 PM; Fri 12–11 PM; Sat 11:30 AM–11:30 PM; Sun 10:30 AM–10 PM', address: '197 Bleecker St, New York, NY 10012' },
  { name: 'Boom Service', borough: 'Brooklyn', neighbourhood: 'Williamsburg', hours: 'Wed–Sun 12–8 PM; Mon–Tue closed', address: '311 Graham Ave, Brooklyn, NY 11211' },
  { name: 'Superior Elevation', borough: 'Brooklyn', neighbourhood: 'East Williamsburg', hours: 'Daily 12–8 PM', address: '616 Grand St, Brooklyn, NY 11211' },
]

const subscribeNever = () => () => {}

// The Figma card is 135 x 181; the sticker is drawn 15% larger. Every design
// measurement below goes through px() so the proportions stay exact.
const SCALE = 1.15
const px = (n: number) => `${+(n * SCALE).toFixed(2)}px`

const NAME_SIZE = 25 * SCALE
const NAME_LEADING = 20 * SCALE
const NAME_MAX_LINES = 3
const MIN_NAME_SIZE = 12 * SCALE
const INK = '#1C1C1C'

export default function RecordShopSticker({ ghost = false }: { ghost?: boolean }) {
  // The shop is picked at random, so the prerendered HTML can't know which one
  // the browser will choose. `ready` is false on the server and during
  // hydration, and the shop's text is only shown once it is true.
  const [index, setIndex] = useState(() => Math.floor(Math.random() * STORES.length))
  const ready = useSyncExternalStore(subscribeNever, () => true, () => false)
  const store = STORES[index]
  // Include the store name so Google resolves to the business listing rather
  // than just dropping a pin at the address coordinates.
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${store.name}, ${store.address}`)}`

  const nameRef = useRef<HTMLButtonElement>(null)
  const [nameSize, setNameSize] = useState(NAME_SIZE)

  // The first fit can run before the condensed face has loaded, measuring a
  // wider fallback and shrinking the name too far; fit again once fonts are in.
  const [fontsLoaded, setFontsLoaded] = useState(false)
  useEffect(() => {
    let live = true
    document.fonts.ready.then(() => { if (live) setFontsLoaded(true) })
    return () => { live = false }
  }, [])

  // The design fits a three-line name at 25/20. Shrink only when a name would
  // run past three lines or a single word is wider than the card (words never
  // break mid-word, so a too-wide one shows up as horizontal overflow).
  useLayoutEffect(() => {
    const el = nameRef.current
    if (!el) return
    let s = NAME_SIZE
    const apply = () => {
      el.style.fontSize = `${s}px`
      el.style.lineHeight = `${(s * NAME_LEADING) / NAME_SIZE}px`
    }
    const fits = () =>
      el.scrollHeight <= (NAME_MAX_LINES * s * NAME_LEADING) / NAME_SIZE + 1 &&
      el.scrollWidth <= el.clientWidth + 1
    apply()
    while (!fits() && s > MIN_NAME_SIZE) { s -= 0.5; apply() }
    setNameSize(s)
  }, [index, ready, fontsLoaded])

  const next = (e: React.MouseEvent) => { e.stopPropagation(); setIndex((i) => (i + 1) % STORES.length) }

  const nameStyle: React.CSSProperties = {
    fontFamily: CONDENSED,
    fontWeight: 600,
    fontSize: `${nameSize}px`,
    lineHeight: `${(nameSize * NAME_LEADING) / NAME_SIZE}px`,
    color: INK,
    textAlign: 'center',
    padding: `0 ${px(4)}`,
  }
  const hoodStyle: React.CSSProperties = {
    fontFamily: CONDENSED,
    fontWeight: 500,
    fontSize: px(13),
    lineHeight: px(13),
    color: INK,
    textAlign: 'center',
    whiteSpace: 'nowrap',
  }

  return (
    <div
      className="relative bg-white shadow-lg overflow-hidden"
      style={{ width: px(135), height: px(181), borderRadius: px(1.74) }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/NYC_Record_Stores_Badge.svg"
        alt="NYC record stores"
        width={50 * SCALE}
        height={50 * SCALE}
        draggable={false}
        className="absolute pointer-events-none animate-[spin_24s_linear_infinite] motion-reduce:animate-none"
        // Spin about the record's own centre, which sits slightly off the
        // artwork's bounding box centre; otherwise the disc wobbles.
        style={{ left: px(43.78), top: px(18), transformOrigin: `${px(25.32)} ${px(25.16)}` }}
      />

      {/* The design's text zone: a three-line name fills it exactly; shorter names centre in it. */}
      <div
        className="absolute left-0 w-full flex flex-col items-center justify-center"
        style={{ top: px(72), height: px(76), gap: px(3) }}
      >
        {ghost ? (
          <>
            <div className="w-full" style={nameStyle}>{ready ? store.name.toUpperCase() : ''}</div>
            <div style={hoodStyle}>{ready ? store.neighbourhood.toUpperCase() : ''}</div>
          </>
        ) : (
          <>
            <button
              ref={nameRef}
              onClick={next}
              aria-label="Show the next record store"
              className="block w-full cursor-pointer hover:opacity-60 transition-opacity"
              style={nameStyle}
            >
              {ready ? store.name.toUpperCase() : ''}
            </button>
            <a
              href={ready ? mapsUrl : undefined}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              aria-label="Directions to this record store"
              className="block hover:underline underline-offset-2"
              style={hoodStyle}
            >
              {ready ? store.neighbourhood.toUpperCase() : ''}
            </a>
          </>
        )}
      </div>
    </div>
  )
}
