import type { Metadata } from 'next'
import { VibeStreetWiki } from '@/components/neolab/vibe-street-wiki'
import { vibeStreetWiki } from '@/lib/projects/vibe-street'

const w = vibeStreetWiki('ru')
export const metadata: Metadata = {
  title: w.title,
  description: w.description,
  alternates: { canonical: '/ru/projects/vibe-street/', languages: { en: '/projects/vibe-street/' } },
}

export default function Page() {
  return <VibeStreetWiki locale="ru" />
}
