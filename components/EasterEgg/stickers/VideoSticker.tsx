'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Volume2, VolumeX } from 'react-feather'

// Horizontal block counts, coarsest first. The sticker rests on the first
// level and steps through the rest as it sharpens into the playing video.
const LEVELS = [24, 34, 48, 70, 100, 144]
const STEP_MS = 70

export default function VideoSticker({ ghost = false }: { ghost?: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const posterRef = useRef<HTMLImageElement | null>(null)
  const timers = useRef<number[]>([])
  const lastPointer = useRef('mouse')
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(true)
  // Set once the visitor presses the mute button, so later roll-overs stay quiet.
  const silenced = useRef(false)

  // Paint the current video frame at `cols` blocks wide; CSS scales it up with
  // hard pixel edges. Until the video has actually played, paint the poster
  // instead: an unplayed video can report data yet draw an empty frame.
  const draw = useCallback((cols: number) => {
    const canvas = canvasRef.current
    const video = videoRef.current
    if (!canvas) return
    const source = video && video.readyState >= 2 && video.currentTime > 0 ? video : posterRef.current
    if (!source) return
    const rows = Math.max(1, Math.round((cols * 9) / 16))
    canvas.width = cols
    canvas.height = rows
    canvas.getContext('2d')?.drawImage(source, 0, 0, cols, rows)
  }, [])

  const clearTimers = () => {
    timers.current.forEach((t) => window.clearTimeout(t))
    timers.current = []
  }

  useEffect(() => {
    if (ghost) return
    const img = new Image()
    img.onload = () => {
      posterRef.current = img
      draw(LEVELS[0])
    }
    img.src = '/OG_Tip_poster.jpg'
    return clearTimers
  }, [ghost, draw])

  const reveal = () => {
    const video = videoRef.current
    if (!video) return
    clearTimers()
    // Roll-over plays with sound. Browsers refuse audible playback until the
    // visitor has interacted with the page, so fall back to silent playback
    // (the mute button then turns sound on with a click).
    video.muted = silenced.current
    video.play().then(
      () => setMuted(silenced.current),
      () => {
        video.muted = true
        setMuted(true)
        video.play().catch(() => {})
      },
    )
    LEVELS.slice(1).forEach((cols, i) => {
      timers.current.push(window.setTimeout(() => draw(cols), i * STEP_MS))
    })
    timers.current.push(window.setTimeout(() => setPlaying(true), (LEVELS.length - 1) * STEP_MS))
  }

  const conceal = () => {
    const video = videoRef.current
    if (!video) return
    clearTimers()
    video.pause()
    const down = [...LEVELS].reverse()
    draw(down[0])
    setPlaying(false)
    down.slice(1).forEach((cols, i) => {
      timers.current.push(window.setTimeout(() => draw(cols), (i + 1) * STEP_MS))
    })
  }

  const toggleMute = () => {
    const v = videoRef.current
    if (!v) return
    const next = !muted
    silenced.current = next
    v.muted = next
    setMuted(next)
  }

  return (
    <div
      className="relative bg-[#1C1C1C] shadow-lg w-[264px] overflow-hidden"
      style={{ borderRadius: '12px' }}
      onPointerEnter={(e) => { lastPointer.current = e.pointerType; if (e.pointerType === 'mouse') reveal() }}
      onPointerLeave={(e) => { if (e.pointerType === 'mouse') conceal() }}
      onPointerDown={(e) => { lastPointer.current = e.pointerType }}
      onClick={() => { if (lastPointer.current !== 'mouse') (playing ? conceal : reveal)() }}
    >
      {ghost ? (
        <div className="w-full" style={{ aspectRatio: '16 / 9', background: '#000' }} />
      ) : (
        <>
          <video
            ref={videoRef}
            src="/OG_Tip.mp4"
            poster="/OG_Tip_poster.jpg"
            preload="metadata"
            muted={muted}
            loop
            playsInline
            className="block w-full pointer-events-none"
            style={{ aspectRatio: '16 / 9' }}
          />
          <canvas
            ref={canvasRef}
            aria-hidden
            className="absolute inset-0 w-full h-full pointer-events-none"
            style={{ imageRendering: 'pixelated', opacity: playing ? 0 : 1 }}
          />
          {playing && (
            <button
              onClick={(e) => { e.stopPropagation(); toggleMute() }}
              className="absolute bottom-2 right-2 w-7 h-7 flex items-center justify-center rounded-full bg-black/55 text-white hover:bg-black/75 transition-colors"
              aria-label={muted ? 'Unmute' : 'Mute'}
            >
              {muted ? <VolumeX size={14} strokeWidth={2} /> : <Volume2 size={14} strokeWidth={2} />}
            </button>
          )}
        </>
      )}
    </div>
  )
}
