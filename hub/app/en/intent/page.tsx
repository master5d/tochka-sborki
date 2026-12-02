import type { Metadata } from 'next'
import { IntentPage } from '@/components/about-pages'
import { pageMeta } from '@/lib/about'

export const metadata: Metadata = pageMeta('en', 'intent')

export default function Page() {
  return <IntentPage locale="en" />
}
