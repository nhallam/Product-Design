'use client'

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { Prototype } from '@/lib/present/basis'
import PrototypeSlide from './PrototypeSlide'
import './present.css'

// The open tab lives in the URL hash (#3 is the third prototype), so a
// refresh or a shared link lands on the same one.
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
function writeHash(n: number) {
  window.history.replaceState(null, '', `#${n}`)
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

export default function Prototypes({ prototypes }: { prototypes: Prototype[] }) {
  const count = prototypes.length
  const hash = useSyncExternalStore(subscribeHash, readHash, () => '')
  const parsed = parseInt(hash.replace('#', ''), 10)
  const index = Number.isFinite(parsed) ? Math.min(count - 1, Math.max(0, parsed - 1)) : 0

  // Only the open prototype is mounted, so switching tabs always starts it
  // fresh. Choosing the tab that is already open restarts it.
  const [restarts, setRestarts] = useState(0)
  const open = useCallback((target: number) => {
    const to = Math.min(count - 1, Math.max(0, target))
    if (to === index) setRestarts((n) => n + 1)
    else writeHash(to + 1)
  }, [count, index])

  // One key handler for the page and for the prototype's own document. It is
  // kept in a ref so the listeners inside the iframe never go stale.
  const keyHandler = useRef<(e: KeyboardEvent) => void>(() => {})
  useEffect(() => {
    keyHandler.current = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (isTyping(e.target)) return
      // A prototype can claim the arrow keys for itself (the coin game steers
      // with them) by setting data-keys-in-use on its document.
      const target = e.target as Node | null
      const doc = target?.ownerDocument ?? (target as Document | null)
      const arrow = e.key === 'ArrowLeft' || e.key === 'ArrowRight'
      if (arrow && doc?.documentElement?.hasAttribute('data-keys-in-use')) return

      const done = () => { e.preventDefault(); e.stopPropagation() }
      if (e.key === 'ArrowRight') { if (index < count - 1) open(index + 1); return done() }
      if (e.key === 'ArrowLeft') { if (index > 0) open(index - 1); return done() }
      if (e.key === 'r' || e.key === 'R') { open(index); return done() }
      if (e.key === 'f' || e.key === 'F') {
        if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
        else document.documentElement.requestFullscreen().catch(() => {})
        return done()
      }
      const digit = Number(e.key)
      if (Number.isInteger(digit) && digit >= 1 && digit <= count) { open(digit - 1); return done() }
    }
  })
  const onKey = useCallback((e: KeyboardEvent) => keyHandler.current(e), [])
  useEffect(() => {
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [onKey])

  // Fetch every prototype up front so switching tabs is instant, online or off.
  useEffect(() => {
    for (const p of prototypes) fetch(p.src).then((r) => r.text()).catch(() => {})
  }, [prototypes])

  const current = prototypes[index]

  return (
    <div className="deck fixed inset-0 z-50 flex overflow-hidden">
      <nav aria-label="Prototypes" className="deck-tabs flex shrink-0 flex-col gap-[0.4vh] overflow-y-auto border-r border-[var(--border)] px-[0.8vw] py-[2.4vh]">
        {prototypes.map((p, i) => [
          (i === 0 || prototypes[i - 1].group !== p.group) && (
            <div key={`group-${i}`} className={`deck-group px-[0.9vw] uppercase tracking-[0.08em] text-[var(--muted)] ${i === 0 ? '' : 'mt-[2.6vh]'}`}>
              {p.group}
            </div>
          ),
          <button
            key={p.src}
            type="button"
            aria-current={i === index ? 'page' : undefined}
            onClick={(e) => { open(i); e.currentTarget.blur() }}
            className={`deck-tab flex shrink-0 cursor-pointer items-baseline whitespace-nowrap rounded-md px-[0.9vw] text-left transition-colors ${
              i === index ? 'bg-[var(--surface-hover)] text-[var(--text-strong)]' : 'text-[var(--muted)] hover:text-[var(--text)]'
            }`}
          >
            <span className="w-[1.5em] shrink-0 tabular-nums opacity-50">{i + 1}</span>
            {p.label}
          </button>,
        ])}
      </nav>
      <div className="relative min-h-0 flex-1">
        <PrototypeSlide
          key={`${index}-${restarts}`}
          src={current.src}
          title={current.label}
          startClick={current.startClick}
          fit="center"
          active
          onKey={onKey}
        />
      </div>
    </div>
  )
}
