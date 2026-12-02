import type { Metadata } from 'next'
import { ContactPage } from '@/components/about-pages'
import { pageMeta } from '@/lib/about'

export const metadata: Metadata = pageMeta('ru', 'contact')

export default function Page() {
  return <ContactPage locale="ru" />
}
