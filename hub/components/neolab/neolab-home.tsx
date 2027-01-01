import { localeBase } from '@/lib/locale-path'
import type { Locale } from '@/lib/dictionaries'
import { getNeolab } from '@/lib/neolab'
import { AsciiPlate } from './ascii-plate'
import { HeroLoop } from './hero-loop'
import { ProjectCard } from './project-card'
import { SiteFooter } from './site-footer'

/** Home of the site = the lab. Sections follow a field-record order:
 *  hero → record → projects → principles → operator → open channel. */
export function NeolabHome({ locale }: { locale: Locale }) {
  const t = getNeolab(locale)
  const base = localeBase(locale)
  const wikiTag = 'wiki'
  const newTab = locale === 'en' ? 'opens in a new tab' : 'откроется в новой вкладке'

  return (
    <>
      <main id="main" className="nl">

        {/* ── HERO ───────────────────────────────────────── */}
        <section className="nl-hero">
          <div className="nl-hero__glow" aria-hidden="true" />
          <HeroLoop pauseLabel={t.hero.loopPause} playLabel={t.hero.loopPlay} />
          <div className="nl-wrap">
            <div className="nl-hero__grid">
              <div>
                <span className="nl-label nl-label--accent">{t.hero.eyebrow}</span>
                <h1>
                  <span>{t.hero.titleA}</span>
                  <span className="nl-dim">{t.hero.titleB}</span>
                </h1>
                <p className="nl-lead">{t.hero.lead}</p>
                <div className="nl-hero__ctas">
                  <a className="nl-btn" href={`${base}/projects/`}>{t.hero.ctaPrimary} →</a>
                  <a className="nl-link" href="#lab">{t.hero.ctaSecondary}</a>
                </div>
              </div>
              <AsciiPlate title="NEOLAB / LOOP" tag="FIELD / 01" command={t.ascii.command} steps={t.ascii.steps} />
            </div>
            <div className="nl-fields" aria-label={t.projectsPage.filterLabel}>
              {t.fields.map((f) => <span key={f} className="nl-label">{f}</span>)}
            </div>
          </div>
        </section>

        {/* ── FIELD RECORD ───────────────────────────────── */}
        <section className="nl-section nl-reveal" aria-labelledby="record-h">
          <div className="nl-wrap">
            <div className="nl-meta-row">
              <h2 id="record-h" className="nl-label nl-label--accent nl-rule">{t.record.label}</h2>
              <span className="nl-label">{t.record.range}</span>
            </div>
            <dl className="nl-stats">
              {t.record.stats.map((s) => (
                <div key={s.label} className="nl-stat">
                  <dd className="nl-stat__value">{s.value}</dd>
                  <dt className="nl-label nl-stat__label">{s.label}</dt>
                  <dd className="nl-stat__note">{s.note}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* ── PROJECTS ───────────────────────────────────── */}
        <section className="nl-section nl-reveal" aria-labelledby="projects-h">
          <div className="nl-wrap">
            <div className="nl-meta-row">
              <h2 id="projects-h" className="nl-h2 nl-rule">{t.projects.label}</h2>
              <span className="nl-label">/ {t.projects.count}</span>
            </div>
            <div className="nl-projects">
              {t.projects.items.map((p) => (
                <ProjectCard key={p.slug} project={p} fieldName={t.projectsPage.fieldNames[p.field]} wikiTag={wikiTag} newTab={newTab} />
              ))}
            </div>
            <p style={{ marginTop: '1.75rem' }}>
              <a className="nl-link" href={`${base}/projects/`}>{t.projects.all}</a>
            </p>
          </div>
        </section>

        {/* ── PRINCIPLES ─────────────────────────────────── */}
        <section id="lab" className="nl-section nl-reveal" aria-labelledby="lab-h" style={{ scrollMarginTop: '4rem' }}>
          <div className="nl-wrap">
            <div className="nl-meta-row">
              <h2 id="lab-h" className="nl-h2 nl-rule">{t.principles.label}</h2>
              <span className="nl-label">/ {String(t.principles.items.length).padStart(2, '0')}</span>
            </div>
            <div className="nl-principles">
              {t.principles.items.map((p, i) => (
                <div key={p.title} className="nl-principle">
                  <span className="nl-label nl-label--accent">/{String(i + 1).padStart(2, '0')}</span>
                  <h3>{p.title}</h3>
                  <p className="nl-body">{p.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── OPERATOR ───────────────────────────────────── */}
        <section className="nl-section nl-reveal" aria-labelledby="op-h">
          <div className="nl-wrap">
            <span className="nl-label nl-label--accent nl-rule nl-rule--dash">{t.operator.label}</span>
            <h2 id="op-h" className="nl-h2" style={{ margin: '1.5rem 0 1.5rem' }}>{t.operator.heading}</h2>
            {t.operator.paragraphs.map((p) => <p key={p} className="nl-body">{p}</p>)}
          </div>
        </section>

        {/* ── OPEN CHANNEL ───────────────────────────────── */}
        <section className="nl-section nl-reveal" aria-labelledby="ch-h" style={{ background: 'var(--bg-secondary)' }}>
          <div className="nl-wrap">
            <span className="nl-label nl-label--accent">{t.channel.label}</span>
            <h2 id="ch-h" className="nl-h2" style={{ margin: '1.25rem 0 1.25rem', maxWidth: '820px' }}>{t.channel.heading}</h2>
            <p className="nl-lead">{t.channel.body}</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem 2rem', marginTop: '2rem' }}>
              {t.channel.links.map((l) => (
                <a
                  key={l.label}
                  className="nl-link"
                  href={l.href}
                  {...(l.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                >
                  → {l.label}
                  {l.href.startsWith('http') ? <span className="sr-only"> ({newTab})</span> : null}
                </a>
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter locale={locale} />
    </>
  )
}
