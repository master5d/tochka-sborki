import type { Locale } from '@/lib/dictionaries'
import { getNeolab } from '@/lib/neolab'
import { FieldFilter } from './field-filter'
import { SiteFooter } from './site-footer'

export function ProjectsIndex({ locale }: { locale: Locale }) {
  const t = getNeolab(locale)
  const p = t.projectsPage
  return (
    <>
      <main id="main" className="nl">
        <section className="nl-hero" style={{ paddingBottom: '2rem' }}>
          <div className="nl-hero__glow" aria-hidden="true" />
          <div className="nl-wrap" style={{ position: 'relative' }}>
            <div className="nl-meta-row" style={{ marginBottom: 0 }}>
              <span className="nl-label nl-label--accent">{p.label}</span>
              <span className="nl-label">{t.projects.items.length + t.projects.tools.length} / {t.mark.sub}</span>
            </div>
            <h1 className="nl-rule">{p.heading}</h1>
            <p className="nl-lead" style={{ marginTop: '1.5rem' }}>{p.lead}</p>
          </div>
        </section>
        <section className="nl-section nl-reveal" style={{ paddingTop: '2.5rem' }}>
          <div className="nl-wrap">
            <span className="nl-label">{p.filterLabel}</span>
            <FieldFilter
              items={[...t.projects.items, ...t.projects.tools]}
              closedTag={p.closedTag}
              fieldNames={p.fieldNames}
              label={p.filterLabel}
              allLabel={locale === 'en' ? 'All' : 'Все'}
              newTab={locale === 'en' ? 'opens in a new tab' : 'откроется в новой вкладке'}
            />
          </div>
        </section>
      </main>
      <SiteFooter locale={locale} />
    </>
  )
}
