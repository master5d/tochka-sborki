import type { Locale } from '../lib/dictionaries'
import type { Metadata } from 'next'
import { localeBase } from '../lib/locale-path'
import { getLines } from '../lib/lines'
import { quest } from '../lib/quest/content'
import { LinesHome } from './lines/lines-home'
import { QuestHome } from './quest/quest-home'

// Home page of a trend cover, keyed by the cover id from lib/covers.ts.
export function CoverHome({ id, locale }: { id: string; locale: Locale }) {
  switch (id) {
    case 'trend-adweek-2026-09':
      return <QuestHome locale={locale} />
    case 'lines-2027':
      return <LinesHome locale={locale} />
    default:
      throw new Error(`cover-home: no home page for cover "${id}"`)
  }
}

/** noindex belongs to the hidden path; the cover function strips it when it serves `/`. */
export function coverMeta(id: string, locale: Locale): Metadata {
  const { title, description } = id === 'lines-2027' ? getLines(locale).seo : quest[locale].seo
  return {
    title,
    description,
    alternates: { canonical: `${localeBase(locale)}/`, languages: { en: '/', ru: '/ru/', 'x-default': '/' } },
    robots: { index: false, follow: false },
  }
}
