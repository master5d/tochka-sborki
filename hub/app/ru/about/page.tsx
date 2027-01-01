import type { Metadata } from 'next'
import { AboutPage } from '@/components/about-pages'
import { pageMeta } from '@/lib/about'

export const metadata: Metadata = pageMeta('ru', 'about')

export default function Page() {
  return <AboutPage locale="ru" />
}
