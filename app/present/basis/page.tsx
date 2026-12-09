import type { Metadata } from 'next'
import Prototypes from '@/components/present/Prototypes'
import { prototypes } from '@/lib/present/basis'

// Unlisted: not in the nav or the sitemap, and marked noindex.
export const metadata: Metadata = {
  title: 'Prototypes',
  robots: { index: false, follow: false },
}

export default function PresentBasisPage() {
  return <Prototypes prototypes={prototypes} />
}
