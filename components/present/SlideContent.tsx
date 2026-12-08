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

function VideoSlide({ title, src, active }: { title: string; src: string; active: boolean }) {
  const ref = useRef<HTMLVideoElement>(null)
  // Start from the top each time the slide is shown; stop when it is left.
  useEffect(() => {
    const video = ref.current
    if (!video) return
    if (active) {
      video.currentTime = 0
      video.play().catch(() => {})
    } else {
      video.pause()
    }
  }, [active, src])

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-[3vh] px-[6vw] py-[6vh]">
      <h2 className="deck-display deck-sub text-[var(--text)]">{title}</h2>
      <video
        ref={ref}
        src={src}
        controls
        muted
        loop
        playsInline
        preload="auto"
        className="max-h-[74vh] max-w-full rounded-[10px] shadow-[0_4px_9px_-1px_rgb(0,0,0,0.10),0_2px_6px_-2px_rgb(0,0,0,0.10)]"
      />
    </div>
  )
}

// Every slide type except prototypes (which are live iframes, see PrototypeSlide).
export default function SlideContent({ slide, active, videoUrl }: { slide: Slide; active: boolean; videoUrl?: string }) {
  switch (slide.type) {
    case 'title':
      return (
        <div className="flex h-full w-full flex-col items-center justify-center px-[8vw] text-center">
          <h1 className="deck-display deck-title">{slide.heading}</h1>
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
      return <VideoSlide title={slide.title} src={videoUrl ?? slide.src} active={active} />

    case 'prototype':
      return null
  }
}
