import type { Metadata } from 'next'
import { ColabPage } from '@/components/about-pages'
import { pageMeta } from '@/lib/about'

export const metadata: Metadata = pageMeta('en', 'colab')

export default function Page() {
  return <ColabPage locale="en" />
}
