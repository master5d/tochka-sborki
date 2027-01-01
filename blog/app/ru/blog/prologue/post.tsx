import type { Metadata } from 'next'
import { Prologue } from '@/components/prologue/Prologue'
import { PostLayout } from '@/components/blog/post-layout'
import { getPost } from '@/lib/posts'

export const metadata: Metadata = {
  metadataBase: new URL('https://mamaev.coach'),
  title: 'Точка Сборки. Пролог',
  description:
    'Это не курс программирования. Это курс собирания себя в эпоху расщепления — через инструмент, который раньше казался врагом.',
  alternates: {
    canonical: 'https://mamaev.coach/ru/blog/prologue/',
    languages: {
      'ru-RU': 'https://mamaev.coach/ru/blog/prologue/',
      'en-US': 'https://mamaev.coach/blog/prologue/',
      'x-default': 'https://mamaev.coach/blog/prologue/',
    },
  },
  openGraph: { images: [{ url: 'https://mamaev.coach/ru/blog/prologue/opengraph-image', type: 'image/png', width: 1200, height: 630, alt: 'Точка Сборки. Пролог' }],
    title: 'Точка Сборки. Пролог',
    description:
      'Великий переход, децентрализованный AI, liberation — и почему всё это об одном.',
    url: 'https://mamaev.coach/ru/blog/prologue/',
    type: 'article',
    locale: 'ru_RU',
  },
  twitter: { images: [{ url: 'https://mamaev.coach/ru/blog/prologue/opengraph-image', type: 'image/png', width: 1200, height: 630, alt: 'Точка Сборки. Пролог' }],
    card: 'summary_large_image',
    title: 'Точка Сборки. Пролог',
    description:
      'Великий переход, децентрализованный AI, liberation — и почему всё это об одном.',
  },
}

export default function ProloguePage() {
  return (
    <PostLayout post={getPost('prologue')!} locale="ru">
      <Prologue locale="ru" />
    </PostLayout>
  )
}
