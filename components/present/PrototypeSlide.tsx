'use client'

import { useCallback, useEffect, useRef } from 'react'

interface PrototypeSlideProps {
  src: string
  title: string
  // Caption bar: the bet in large type, with a one-line description beside it.
  bet?: string
  line?: string
  // A selector clicked once when the prototype loads, to open on a later state.
  startClick?: string
  fit: 'center' | 'fill'
  active: boolean
  // The deck's key handler, run for key presses that happen inside the prototype.
  onKey: (e: KeyboardEvent) => void
}

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n))

// A prototype page from /public, embedded live under a caption bar. Like
// PrototypeFrame it relies on the page being same-origin: it reaches into the
// document to lay it out for a big screen and to listen for the deck's keys,
// so navigation keeps working after a click has moved focus into the frame.
export default function PrototypeSlide({ src, title, bet, line, startClick, fit, active, onKey }: PrototypeSlideProps) {
  const ref = useRef<HTMLIFrameElement>(null)
  const touched = useRef(false)
  const scrolls = useRef(false)
  const lastZoom = useRef(1)

  // Scale a small prototype up to suit the screen and centre it. Pages taller
  // than the screen keep a readable size and scroll instead.
  const layout = useCallback((grew = false) => {
    const iframe = ref.current
    const doc = iframe?.contentDocument
    const win = iframe?.contentWindow
    if (!iframe || !doc?.body || !win) return
    const root = doc.documentElement
    root.style.zoom = '1'
    doc.body.style.marginTop = '0px'
    doc.body.style.paddingBottom = ''

    let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity
    for (const child of Array.from(doc.body.children)) {
      const position = win.getComputedStyle(child).position
      if (position === 'fixed' || position === 'absolute') continue
      const r = child.getBoundingClientRect()
      if (!r.width || !r.height) continue
      left = Math.min(left, r.left); top = Math.min(top, r.top)
      right = Math.max(right, r.right); bottom = Math.max(bottom, r.bottom)
    }
    if (!Number.isFinite(left)) return
    const contentW = right - left
    const contentH = bottom - top
    const viewW = iframe.clientWidth
    const viewH = iframe.clientHeight
    if (!viewW || !viewH) return

    // Three cases: a small card is enlarged but keeps generous space around
    // it; a page that nearly fills the screen is fitted whole; a page taller
    // than the screen stays at a readable size and scrolls.
    const widthFit = (0.9 * viewW) / contentW
    const pageFit = Math.min(widthFit, (0.94 * viewH) / contentH)
    const tall = pageFit < 0.85
    scrolls.current = tall
    const zoom = grew
      ? // Grown mid-use: keep the current size if it still fits, else shrink just enough.
        clamp(Math.min(lastZoom.current, pageFit), 0.85, 1.8)
      : tall
        ? clamp(widthFit, 1, 1.25)
        : pageFit > 1
          ? clamp(Math.min(widthFit, (0.84 * viewH) / contentH), 1, 1.8)
          : pageFit
    lastZoom.current = zoom
    const headroom = 24 / zoom
    root.style.zoom = String(zoom)
    doc.body.style.marginTop = `${tall ? headroom : Math.max(0, (viewH / zoom - contentH) / 2 - top)}px`
    if (tall) doc.body.style.paddingBottom = `${headroom}px`
  }, [])

  const setup = useCallback(() => {
    const iframe = ref.current
    const doc = iframe?.contentDocument
    if (!iframe || !doc?.body || doc.location.href === 'about:blank' || doc.getElementById('present-fit')) return

    const style = doc.createElement('style')
    style.id = 'present-fit'
    style.textContent =
      'html{scrollbar-width:none}html::-webkit-scrollbar{display:none}' +
      (fit === 'center'
        ? 'html,body{height:auto!important;min-height:0!important}' +
          'body{padding-top:0!important;padding-bottom:0!important}'
        : '')
    doc.head.appendChild(style)
    doc.addEventListener('pointerdown', () => { touched.current = true }, true)

    if (startClick) doc.querySelector<HTMLElement>(startClick)?.click()

    if (fit === 'center') {
      layout()
      // If using the prototype makes it grow past the screen (a panel opening,
      // say), fit it again so nothing is cut off. Pages that already scroll
      // are left alone.
      const win = iframe.contentWindow as (Window & typeof globalThis) | null
      if (win) {
        new win.ResizeObserver(() => {
          const root = doc.documentElement
          if (!scrolls.current && root.scrollHeight > root.clientHeight + 1) layout(true)
        }).observe(doc.body)
      }
      // The prototype's own fonts can settle after load and shift its size;
      // re-fit a couple of times, but never once it has been interacted with.
      for (const delay of [250, 900]) {
        window.setTimeout(() => { if (!touched.current) layout() }, delay)
      }
    }
  }, [fit, layout, startClick])

  useEffect(() => {
    const iframe = ref.current
    if (!iframe) return

    // Listen for keys in the prototype's document and in any frames nested
    // inside it. Documents come and go (a prototype can swap its inner frame),
    // so re-scan on a short interval instead of relying on load events.
    const bound = new WeakSet<Document>()
    const scan = (frame: HTMLIFrameElement) => {
      let doc: Document | null = null
      try { doc = frame.contentDocument } catch { return }
      if (!doc) return
      if (!bound.has(doc)) {
        bound.add(doc)
        doc.addEventListener('keydown', onKey, true)
      }
      doc.querySelectorAll('iframe').forEach(scan)
    }
    const tick = () => { setup(); scan(iframe) }
    tick()
    const interval = window.setInterval(tick, 400)

    const resize = new ResizeObserver(() => { if (fit === 'center' && iframe.contentDocument?.getElementById('present-fit')) layout() })
    resize.observe(iframe)

    return () => { window.clearInterval(interval); resize.disconnect() }
  }, [fit, layout, onKey, setup])

  return (
    <div className="absolute inset-0 flex flex-col">
      {/* The caption has its own row, so it never covers or shifts the prototype. */}
      <div className="deck-caption flex shrink-0 items-center px-[3vw]">
        {/* One row on a shared baseline. Only the description may wrap, so the
            bet and the prototype's name always keep their places. */}
        <div className="flex w-full items-baseline gap-x-[2vw]">
          <h1 className="deck-display deck-bet shrink-0">{bet ?? title}</h1>
          {line && <p className="deck-line min-w-0 text-[var(--muted2)]">{line}</p>}
          {bet && <span className="deck-chrome ml-auto shrink-0 whitespace-nowrap pl-[1vw] text-[var(--muted)]">{title}</span>}
        </div>
      </div>
      <iframe
        ref={ref}
        src={src}
        title={title}
        onLoad={setup}
        tabIndex={active ? 0 : -1}
        className="min-h-0 w-full flex-1"
        style={{ border: 0 }}
      />
    </div>
  )
}
