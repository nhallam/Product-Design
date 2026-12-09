'use client'

import { useEffect, useRef } from 'react'
import type { Slide } from '@/lib/present/basis'

// The name a slide goes by in the grid (G).
export function slideLabel(slide: Slide) {
  switch (slide.type) {
    case 'prototype':
    case 'video':
      return slide.title
    case 'section':
      return slide.heading ?? slide.section
    default:
      return slide.heading
  }
}

function VideoSlide({ title, sub, src, startTime = 0, active }: { title: string; sub?: string; src: string; startTime?: number; active: boolean }) {
  const ref = useRef<HTMLVideoElement>(null)
  // Start from `startTime` each time the slide is shown, and loop back to it;
  // stop when the slide is left. The controls can still scrub anywhere.
  useEffect(() => {
    const video = ref.current
    if (!video) return
    const restart = () => {
      video.currentTime = startTime
      video.play().catch(() => {})
    }
    if (!active) {
      video.pause()
      return
    }
    if (video.readyState >= 1) restart()
    else video.addEventListener('loadedmetadata', restart, { once: true })
    video.addEventListener('ended', restart)
    return () => {
      video.removeEventListener('loadedmetadata', restart)
      video.removeEventListener('ended', restart)
    }
  }, [active, src, startTime])

  return (
    <div className="flex h-full w-full flex-col items-center px-[6vw] pb-[2vh] pt-[4vh]">
      <h1 className="deck-display deck-bet shrink-0">{title}</h1>
      {sub && <p className="deck-line mt-[1.2vh] shrink-0 text-[var(--muted2)]">{sub}</p>}
      {/* The video is always shown whole: it shrinks to fit this area, never cropped. */}
      <div className="mt-[3vh] flex min-h-0 w-full flex-1 items-center justify-center">
        <video
          ref={ref}
          src={src}
          controls
          muted
          playsInline
          preload="auto"
          className="max-h-full max-w-full rounded-[10px] object-contain shadow-[0_4px_9px_-1px_rgb(0,0,0,0.10),0_2px_6px_-2px_rgb(0,0,0,0.10)]"
        />
      </div>
    </div>
  )
}

// Every slide type except prototypes (which are live iframes, see PrototypeSlide).
export default function SlideContent({ slide, active, videoUrl }: { slide: Slide; active: boolean; videoUrl?: string }) {
  switch (slide.type) {
    case 'title':
      return (
        <div className="flex h-full w-full flex-col items-center justify-center px-[8vw] text-center">
          <h1 className={`deck-display ${slide.heading.length > 30 ? 'deck-title-long' : 'deck-title'}`}>{slide.heading}</h1>
          {slide.subheading && <p className="deck-sub mt-[4vh] max-w-[26em] text-[var(--muted2)]">{slide.subheading}</p>}
        </div>
      )

    case 'section':
      return (
        <div className="flex h-full w-full flex-col items-center justify-center px-[8vw] text-center">
          <h1 className="deck-display deck-heading text-[var(--muted2)]">{slide.heading ?? slide.section}</h1>
        </div>
      )

    case 'text':
      return (
        <div className="flex h-full w-full flex-col justify-center px-[10vw]">
          <h1 className="deck-display deck-heading">{slide.heading}</h1>
          {slide.body && <p className="deck-body mt-[5vh] max-w-[25em] text-[var(--text)]">{slide.body}</p>}
          {slide.bullets && slide.bullets.length > 0 && (
            <ul className="deck-body mt-[5vh] max-w-[25em] space-y-[1.6vh]">
              {slide.bullets.map((bullet) => (
                <li key={bullet} className="flex gap-[0.7em]">
                  <span aria-hidden className="text-[var(--faint)]">–</span>
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )

    case 'numbers':
      return (
        <div className="flex h-full w-full flex-col justify-center px-[10vw]">
          <h1 className="deck-display deck-heading">{slide.heading}</h1>
          <div className="mt-[8vh] grid gap-x-[5vw] gap-y-[5vh]" style={{ gridTemplateColumns: `repeat(${Math.min(4, slide.figures.length)}, minmax(0, 1fr))` }}>
            {slide.figures.map((figure) => (
              <div key={figure.value + figure.label} className="min-w-0">
                <div className="deck-display deck-figure">{figure.value}</div>
                <div className="deck-label mt-[2.4vh] text-[var(--text)]">{figure.label}</div>
                {figure.source && <div className="deck-source mt-[1.4vh] text-[var(--muted)]">{figure.source}</div>}
              </div>
            ))}
          </div>
        </div>
      )

    case 'video':
      return <VideoSlide title={slide.title} sub={slide.sub} src={videoUrl ?? slide.src} startTime={slide.startTime} active={active} />

    case 'prototype':
      return null
  }
}
