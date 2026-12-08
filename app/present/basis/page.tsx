import type { Metadata } from 'next'
import Deck from '@/components/present/Deck'
import { slides } from '@/lib/present/basis'

// Unlisted: not in the nav or the sitemap, and marked noindex.
export const metadata: Metadata = {
  title: 'Presentation',
  robots: { index: false, follow: false },
}

export default function PresentBasisPage() {
  return <Deck slides={slides} />
}
