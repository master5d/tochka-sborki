import type { Metadata } from 'next'
import { TeamPage } from '@/components/about-pages'
import { pageMeta } from '@/lib/about'

export const metadata: Metadata = pageMeta('ru', 'team')

export default function Page() {
  return <TeamPage locale="ru" />
}
