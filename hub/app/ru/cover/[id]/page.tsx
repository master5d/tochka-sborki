import type { Metadata } from 'next'
import { CoverHome, coverMeta } from '../../../../components/cover-home'
import { hiddenCovers } from '../../../../lib/covers'

// Hidden home of a cover: never linked, noindex. It reaches the home page only when the
// backend (functions/_middleware.ts) serves it there on the owner's command.
export const dynamicParams = false

type Props = { params: Promise<{ id: string }> }

export function generateStaticParams() {
  return hiddenCovers().map((c) => ({ id: c.id }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return coverMeta((await params).id, 'ru')
}

export default async function Page({ params }: Props) {
  return <CoverHome id={(await params).id} locale="ru" />
}
