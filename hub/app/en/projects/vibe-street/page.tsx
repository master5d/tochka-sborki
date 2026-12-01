import type { Metadata } from 'next'
import { VibeStreetWiki } from '@/components/neolab/vibe-street-wiki'
import { vibeStreetWiki } from '@/lib/projects/vibe-street'

const w = vibeStreetWiki('en')
export const metadata: Metadata = {
  title: w.title,
  description: w.description,
  alternates: { canonical: '/en/projects/vibe-street/', languages: { ru: '/projects/vibe-street/' } },
}

export default function Page() {
  return <VibeStreetWiki locale="en" />
}
