'use client'

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { ChevronLeft, ChevronRight } from 'react-feather'
import type { Slide } from '@/lib/present/basis'
import PrototypeSlide from './PrototypeSlide'
import SlideContent, { slideLabel } from './SlideContent'
import './present.css'

// The current slide lives in the URL hash (#7 is the seventh slide), so a
// refresh or a shared link lands on the same slide. The hash is the single
// source of truth; navigating rewrites it without adding history entries.
const hashListeners = new Set<() => void>()
function subscribeHash(listener: () => void) {
  hashListeners.add(listener)
  window.addEventListener('hashchange', listener)
  return () => {
    hashListeners.delete(listener)
    window.removeEventListener('hashchange', listener)
  }
}
const readHash = () => window.location.hash
function writeHash(slideNumber: number) {
  window.history.replaceState(null, '', `#${slideNumber}`)
  hashListeners.forEach((listener) => listener())
}

function isTyping(el: EventTarget | null) {
  const node = el as HTMLElement | null
  if (!node || !node.tagName) return false
  if (node.isContentEditable) return true
  if (node.tagName === 'TEXTAREA' || node.tagName === 'SELECT') return true
  if (node.tagName !== 'INPUT') return false
  const type = (node.getAttribute('type') || 'text').toLowerCase()
  return !['checkbox', 'radio', 'button', 'submit', 'reset', 'range', 'file', 'image', 'color'].includes(type)
}

function formatElapsed(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000))
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

export default function Deck({ slides }: { slides: Slide[] }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const count = slides.length

  const hash = useSyncExternalStore(subscribeHash, readHash, () => '')
  const parsed = parseInt(hash.replace('#', ''), 10)
  const index = Number.isFinite(parsed) ? Math.min(count - 1, Math.max(0, parsed - 1)) : 0

  // Prototype slides are remounted (reset) after they have been visited. The
  // reset waits for the fade-out so the outgoing slide doesn't blank mid-fade,
  // unless you come straight back, in which case it resets on arrival.
  const [epochs, setEpochs] = useState<Record<number, number>>({})
  const dirty = useRef(new Set<number>())
  const resetSlides = useCallback((keep: number) => {
    const stale = [...dirty.current].filter((i) => i !== keep)
    if (!stale.length) return
    stale.forEach((i) => dirty.current.delete(i))
    setEpochs((prev) => {
      const next = { ...prev }
      stale.forEach((i) => { next[i] = (next[i] ?? 0) + 1 })
      return next
    })
  }, [])

  const goTo = useCallback((target: number) => {
    const to = Math.min(count - 1, Math.max(0, target))
    if (to === index) return
    dirty.current.add(index)
    if (dirty.current.has(to)) {
      dirty.current.delete(to)
      setEpochs((prev) => ({ ...prev, [to]: (prev[to] ?? 0) + 1 }))
    }
    writeHash(to + 1)
    window.setTimeout(() => resetSlides(to), 320)
    // Focus may be inside the slide being left; bring it back to the deck.
    rootRef.current?.focus()
  }, [count, index, resetSlides])

  // Arrow-key stepping. Slides marked `extra` are left out of the forward flow
  // (they are reached from the grid or their own link); stepping back from one
  // returns to the main flow.
  const lastMain = slides.reduce((last, s, i) => (s.extra ? last : i), 0)
  const nextIndex = slides.findIndex((s, i) => i > index && !s.extra)
  const next = useCallback(() => { if (nextIndex !== -1) goTo(nextIndex) }, [goTo, nextIndex])
  const previous = useCallback(() => goTo(index - 1), [goTo, index])

  // Grid of all slides (G)
  const [gridOpen, setGridOpen] = useState(false)
  const [gridSel, setGridSel] = useState(0)

  // Elapsed timer (T shows or hides it; it starts the first time it is shown)
  const [timerStart, setTimerStart] = useState<number | null>(null)
  const [timerVisible, setTimerVisible] = useState(false)
  const [now, setNow] = useState(0)
  useEffect(() => {
    if (timerStart === null) return
    const id = window.setInterval(() => setNow(Date.now()), 500)
    return () => window.clearInterval(id)
  }, [timerStart])

  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
    else document.documentElement.requestFullscreen().catch(() => {})
  }, [])

  const releaseFocus = useCallback(() => {
    const blurIn = (doc: Document) => {
      const el = doc.activeElement as HTMLElement | null
      if (!el) return
      if (el.tagName === 'IFRAME') {
        try {
          const inner = (el as HTMLIFrameElement).contentDocument
          if (inner) blurIn(inner)
        } catch {}
      }
      el.blur?.()
    }
    blurIn(document)
    window.focus()
    rootRef.current?.focus()
  }, [])

  // One key handler for the page and for every prototype document. It is kept
  // in a ref so the listeners (some inside iframes) never go stale.
  const keyHandler = useRef<(e: KeyboardEvent) => void>(() => {})
  useEffect(() => {
    keyHandler.current = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const done = () => { e.preventDefault(); e.stopPropagation() }

      if (e.key === 'Escape') {
        if (gridOpen) setGridOpen(false)
        releaseFocus()
        return done()
      }
      // Typing in a prototype's text field: leave every other key alone.
      if (isTyping(e.target)) return
      // A prototype can claim the arrow keys for itself (the coin game steers
      // with them) by setting data-keys-in-use on its document.
      const target = e.target as Node | null
      const doc = target?.ownerDocument ?? (target as Document | null)
      if (doc?.documentElement?.hasAttribute('data-keys-in-use') && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) return

      if (gridOpen) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { setGridSel((s) => Math.min(count - 1, s + 1)); return done() }
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { setGridSel((s) => Math.max(0, s - 1)); return done() }
        if (e.key === 'Enter' || e.key === ' ') { setGridOpen(false); goTo(gridSel); return done() }
        if (e.key === 'g' || e.key === 'G') { setGridOpen(false); return done() }
        return
      }

      switch (e.key) {
        case 'ArrowRight': case ' ': case 'PageDown': next(); return done()
        case 'ArrowLeft': case 'PageUp': previous(); return done()
        case 'Home': goTo(0); return done()
        case 'End': goTo(lastMain); return done()
        case 'f': case 'F': toggleFullscreen(); return done()
        case 'g': case 'G': setGridSel(index); setGridOpen(true); releaseFocus(); return done()
        case 't':
          if (timerStart === null) { setTimerStart(Date.now()); setNow(Date.now()); setTimerVisible(true) }
          else setTimerVisible((v) => !v)
          return done()
        case 'T': // Shift+T restarts the clock
          setTimerStart(Date.now()); setNow(Date.now()); setTimerVisible(true)
          return done()
      }
    }
  })
  const onKey = useCallback((e: KeyboardEvent) => keyHandler.current(e), [])
  useEffect(() => {
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [onKey])

  // Preload every asset up front so nothing pops in mid-presentation: videos
  // are pulled fully into memory and played from there, prototype pages are
  // fetched into the browser cache, and the deck's fonts are loaded.
  const [videoUrls, setVideoUrls] = useState<Record<string, string>>({})
  const [loaded, setLoaded] = useState(0)
  const assets = useMemo(() => {
    const videos = new Set<string>()
    const pages = new Set<string>()
    for (const s of slides) {
      if (s.type === 'video') videos.add(s.src)
      if (s.type === 'prototype') pages.add(s.src)
    }
    return { videos: [...videos], pages: [...pages] }
  }, [slides])
  const assetTotal = assets.videos.length + assets.pages.length
  useEffect(() => {
    let live = true
    const made: string[] = []
    const tick = () => { if (live) setLoaded((n) => n + 1) }
    for (const src of assets.videos) {
      fetch(src)
        .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status)))))
        .then((blob) => {
          const url = URL.createObjectURL(blob)
          made.push(url)
          if (live) setVideoUrls((prev) => ({ ...prev, [src]: url }))
        })
        .catch(() => {})
        .finally(tick)
    }
    for (const src of assets.pages) {
      fetch(src).then((r) => r.text()).catch(() => {}).finally(tick)
    }
    document.fonts.load("900 1em 'AmericanGroteskCondensed'").catch(() => {})
    document.fonts.load("400 1em 'InterLocal'").catch(() => {})
    return () => { live = false; made.forEach((url) => URL.revokeObjectURL(url)) }
  }, [assets])

  // "Gumroad 3 / 13": position within the current section
  const slide = slides[index]
  const sectionPosition = slides.slice(0, index + 1).filter((s) => s.section === slide.section).length
  const sectionTotal = slides.filter((s) => s.section === slide.section).length

  // Pressure scale. It shows only on slides that set `scale`; on the others it
  // fades out but keeps its place (the nearest earlier slide's position), so
  // the marker always slides from where the audience last saw it. A slide
  // with `scaleFrom` shows that position first, then moves once it has landed.
  const SCALE_MIN = 1
  const SCALE_MAX = 6
  const [scaleMovedFor, setScaleMovedFor] = useState<number | null>(null)
  useEffect(() => {
    if (slides[index].scaleFrom === undefined) return
    const id = window.setTimeout(() => setScaleMovedFor(index), 900)
    return () => window.clearTimeout(id)
  }, [index, slides])
  const scaleShown = slide.scale !== undefined
  const scaleValue = scaleShown
    ? slide.scaleFrom !== undefined && scaleMovedFor !== index
      ? slide.scaleFrom
      : (slide.scale as number)
    : slides.slice(0, index).reverse().find((s) => s.scale !== undefined)?.scale ?? SCALE_MIN
  const scalePercent = ((Math.min(SCALE_MAX, Math.max(SCALE_MIN, scaleValue)) - SCALE_MIN) / (SCALE_MAX - SCALE_MIN)) * 100

  const edgeButton =
    'absolute top-1/2 -translate-y-1/2 z-20 flex h-24 w-10 items-center justify-center text-[var(--muted)] opacity-20 hover:opacity-90 focus-visible:opacity-90 transition-opacity cursor-pointer disabled:cursor-default disabled:opacity-0'

  return (
    <div ref={rootRef} tabIndex={-1} className="deck fixed inset-0 z-50 overflow-hidden outline-none">
      {slides.map((s, i) => {
        // Only the current slide and its neighbours are mounted.
        if (Math.abs(i - index) > 1) return null
        const active = i === index
        return (
          <div
            key={`${i}-${epochs[i] ?? 0}`}
            className={`deck-slide absolute inset-x-0 top-0 bottom-[var(--deck-strip)] ${active ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
            aria-hidden={!active}
            inert={!active}
          >
            {s.type === 'prototype' ? (
              <PrototypeSlide src={s.src} title={s.title} bet={s.bet} line={s.line} startClick={s.startClick} fit={s.fit ?? 'center'} active={active} onKey={onKey} />
            ) : (
              <SlideContent slide={s} active={active} videoUrl={s.type === 'video' ? videoUrls[s.src] : undefined} />
            )}
          </div>
        )
      })}

      <button type="button" aria-label="Previous slide" disabled={index === 0} onClick={previous} className={`${edgeButton} left-0`}>
        <ChevronLeft size={22} strokeWidth={1.5} />
      </button>
      <button type="button" aria-label="Next slide" disabled={nextIndex === -1} onClick={next} className={`${edgeButton} right-0`}>
        <ChevronRight size={22} strokeWidth={1.5} />
      </button>

      {/* Reserved strip: the counter on the left, the pressure scale in the
          middle. They have separate columns, so they can never overlap. */}
      <div className="deck-chrome pointer-events-none absolute inset-x-0 bottom-0 z-20 grid h-[var(--deck-strip)] grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)_minmax(0,1fr)] items-center gap-x-[2vw] px-[3vw] text-[var(--muted)]">
        <div className="deck-counter flex items-center gap-4 whitespace-nowrap tabular-nums">
          <span>{slide.section} {sectionPosition} / {sectionTotal}</span>
          {timerVisible && timerStart !== null && <span>{formatElapsed(now - timerStart)}</span>}
          {loaded < assetTotal && <span>Loading {loaded} / {assetTotal}</span>}
        </div>
        <div className={`deck-scale flex items-center gap-[1.2vw] ${scaleShown ? 'opacity-100' : 'opacity-0'}`} aria-hidden={!scaleShown}>
          <span className="shrink-0 whitespace-nowrap">More pressure</span>
          <div className="relative h-px flex-1 bg-[var(--faint)]">
            <span
              className="deck-scale-marker absolute top-1/2 h-[11px] w-[11px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--text)]"
              style={{ left: `${scalePercent}%` }}
            />
          </div>
          <span className="shrink-0 whitespace-nowrap">Less pressure</span>
        </div>
        <div />
      </div>

      {gridOpen && (
        <div className="absolute inset-0 z-30 overflow-y-auto bg-[var(--bg)]/95 px-[6vw] py-[6vh] backdrop-blur-sm">
          <div className="grid gap-x-10 gap-y-1" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 320px), 1fr))' }}>
            {slides.map((s, i) => [
              // A heading starts each section once the deck has more than one.
              (i === 0 || slides[i - 1].section !== s.section) && slides.some((other) => other.section !== slides[0].section) && (
                <div key={`section-${i}`} className={`deck-chrome col-span-full px-3 pb-2 uppercase tracking-[0.08em] text-[var(--muted)] ${i === 0 ? '' : 'pt-[4vh]'}`}>
                  {s.section}
                </div>
              ),
              <button
                key={i}
                type="button"
                onClick={() => { setGridOpen(false); goTo(i) }}
                onMouseEnter={() => setGridSel(i)}
                ref={i === gridSel ? (el) => el?.scrollIntoView({ block: 'nearest' }) : undefined}
                className={`deck-label flex items-baseline gap-4 rounded-md px-3 py-2 text-left cursor-pointer ${
                  i === gridSel ? 'bg-[var(--surface-hover)] text-[var(--text)]' : 'text-[var(--muted2)]'
                }`}
              >
                <span className="deck-chrome w-8 shrink-0 tabular-nums text-[var(--muted)]">{i + 1}</span>
                <span className="min-w-0 truncate">{slideLabel(s)}</span>
                {i === index && <span className="deck-chrome shrink-0 text-[var(--muted)]">now</span>}
              </button>,
            ])}
          </div>
        </div>
      )}
    </div>
  )
}
