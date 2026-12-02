import type { Metadata } from 'next'
import { BookPage } from '@/components/about-pages'
import { pageMeta } from '@/lib/about'

export const metadata: Metadata = pageMeta('en', 'book')

export default function Page() {
  return <BookPage locale="en" />
}
