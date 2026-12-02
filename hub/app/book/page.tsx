import type { Metadata } from 'next'
import { BookPage } from '@/components/about-pages'
import { pageMeta } from '@/lib/about'

export const metadata: Metadata = pageMeta('ru', 'book')

export default function Page() {
  return <BookPage locale="ru" />
}
