'use client'

import { useSyncExternalStore } from 'react'
import { stickersPaused } from './flags'

const KEY = 'stickers-preview'

// A private preview of the paused stickers: visiting any page with ?stickers=1
// turns them on for this browser only (remembered across visits), and
// ?stickers=0 turns the preview off again.
function readPreview() {
  try {
    const param = new URLSearchParams(window.location.search).get('stickers')
    if (param === '1') window.localStorage.setItem(KEY, '1')
    else if (param === '0') window.localStorage.removeItem(KEY)
    return window.localStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}

const subscribeNever = () => () => {}

export function useStickersEnabled() {
  const preview = useSyncExternalStore(subscribeNever, readPreview, () => false)
  return !stickersPaused || preview
}
