import type { CSSProperties } from 'react'
import { EMAIL, TELEGRAM_URL, aboutMenuLinks } from '@/lib/about'
import type { Locale } from '@/lib/dictionaries'
import { LINE_IDS } from '@/lib/line-ids'
import { getLines, getStations } from '@/lib/lines'
import { localeBase } from '@/lib/locale-path'
import { LAB_URL } from '@/lib/neolab'
import { SITE } from '@/lib/site'
import { SiteFooter } from '../neolab/site-footer'
import { LineMap } from './line-map'

const PERSON = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: SITE.nameEn,
  alternateName: SITE.name,
  url: `${SITE.url}/`,
  sameAs: [LAB_URL, 'https://github.com/master5d', 'https://www.linkedin.com/in/sashamamaev/', TELEGRAM_URL],
}

/** Home of the author (cover `lines-2027`): name, two sentences, six lines, stations, contact. */
export function LinesHome({ locale }: { locale: Locale }) {
  const t = getLines(locale)
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(PERSON) }} />
      <main id="main" className="ln ln-wrap">
        <h1>{t.name}</h1>
        <div className="ln-intro">{t.intro.map((p) => <p key={p}>{p}</p>)}</div>
        <LineMap
          label={t.map}
          showLabel={t.show}
          lines={t.lines}
          stations={getStations(locale)}
          newTab={locale === 'en' ? 'opens in a new tab' : 'откроется в новой вкладке'}
        />
        <div className="ln-row ln-end">
          <div className="ln-track" aria-hidden="true">
            {LINE_IDS.map((id, i) => <i key={id} className={`ln-bar ln-stop ln-${id}`} style={{ '--i': i } as CSSProperties} />)}
          </div>
          <div>
            <p className="ln-all"><a href={`${localeBase(locale)}/blog/`}>{t.allEssays}</a></p>
            <h2>{t.end.title}</h2>
            <p className="ln-contact">
              <a className="ln-btn" href={aboutMenuLinks(locale).book}>{t.end.book}</a>
              <a href={TELEGRAM_URL}>Telegram</a>
              <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            </p>
          </div>
        </div>
      </main>
      <SiteFooter locale={locale} />
    </>
  )
}
