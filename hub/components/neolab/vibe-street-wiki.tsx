import { localeBase } from '@/lib/locale-path'
import type { Locale } from '@/lib/dictionaries'
import { CORES, REGISTRY, VERDICT_ORDER, registryCounts, vibeStreetWiki } from '@/lib/projects/vibe-street'
import { RegistryTable } from './registry-table'
import { SiteFooter } from './site-footer'

export function VibeStreetWiki({ locale }: { locale: Locale }) {
  const w = vibeStreetWiki(locale)
  const c = registryCounts()
  const base = localeBase(locale)
  const n = (i: number) => String(i + 1).padStart(2, '0')

  return (
    <>
      <main id="main" className="nl">
        <section className="nl-hero" style={{ paddingBottom: '1.5rem' }}>
          <div className="nl-hero__glow" aria-hidden="true" />
          <div className="nl-wrap" style={{ position: 'relative' }}>
            <div className="nl-meta-row" style={{ marginBottom: 0 }}>
              <a className="nl-link" href={`${base}/`}>{w.back}</a>
              <span className="nl-label nl-label--accent">{w.edition} / WIKI</span>
            </div>
            <h1 className="nl-rule">Vibe-Street</h1>
            <p className="nl-lead" style={{ marginTop: '1.5rem' }}>{w.description}</p>
            <dl className="nl-facts">
              {w.facts.map((f) => (
                <div key={f.label}>
                  <dt className="nl-label">{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
            <p className="nl-note">{w.editionNote}</p>
          </div>
        </section>

        <section className="nl-section" style={{ paddingTop: '3rem' }}>
          <div className="nl-wrap nl-wiki">
            <nav className="nl-toc" aria-labelledby="toc-h">
              <span id="toc-h" className="nl-label nl-label--accent">{w.tocLabel}</span>
              <ol>
                {w.sections.map((s, i) => (
                  <li key={s.id}>
                    <a href={`#${s.id}`}><span className="nl-toc__n">{n(i)}</span>{s.title}</a>
                  </li>
                ))}
                <li>
                  <a href="#registry"><span className="nl-toc__n">{n(w.sections.length)}</span>{w.registry.label}</a>
                </li>
              </ol>
            </nav>

            <article>
              {w.sections.map((s, i) => (
                <section key={s.id} id={s.id} className="nl-wiki-section" aria-labelledby={`${s.id}-h`}>
                  <h2 id={`${s.id}-h`}><span className="nl-toc__n">{n(i)}</span>{s.title}</h2>
                  {s.paragraphs.map((p) => <p key={p} className="nl-body">{p}</p>)}

                  {s.id === 'what' ? (
                    <>
                      <p className="nl-label" style={{ marginTop: '2rem' }}>{w.coresLabel} / {CORES.length}</p>
                      <ul className="nl-cores">
                        {CORES.map((core) => (
                          <li key={core.name}><code>{core.name}</code>{locale === 'en' ? core.en : core.ru}</li>
                        ))}
                      </ul>
                    </>
                  ) : null}

                  {s.id === 'funnel' ? (
                    <figure style={{ marginTop: '1.5rem' }}>
                      <div className="nl-verdicts">
                        {VERDICT_ORDER.map((v) => (
                          <div key={v} className={`nl-verdict nl-verdict--${v}`}>
                            <div className="nl-verdict__n">{c.verdicts[v]}</div>
                            <div className="nl-label" style={{ marginTop: '0.5rem' }}>{w.registry.verdictNames[v]}</div>
                          </div>
                        ))}
                      </div>
                      <div className="nl-bar" aria-hidden="true">
                        {VERDICT_ORDER.map((v) => (
                          <span key={v} className={`is-${v}`} style={{ width: `${(c.verdicts[v] / c.total) * 100}%` }} />
                        ))}
                      </div>
                      <figcaption className="nl-label" style={{ textTransform: 'none', letterSpacing: '0.02em' }}>
                        {w.registry.caption}
                      </figcaption>
                    </figure>
                  ) : null}
                </section>
              ))}

              <section id="registry" className="nl-wiki-section" aria-labelledby="registry-h">
                <h2 id="registry-h"><span className="nl-toc__n">{n(w.sections.length)}</span>{w.registry.label}</h2>
                <p className="nl-body">{w.registry.caption}{w.registry.langNote ? ` ${w.registry.langNote}` : ''}</p>
                <ul className="nl-body" style={{ paddingLeft: '1.25rem', listStyle: 'disc' }}>
                  {w.registry.legend.map((l) => <li key={l}>{l}</li>)}
                </ul>
                <RegistryTable
                  locale={locale}
                  modelLabel={w.registry.modelLabel}
                  rows={REGISTRY.rows}
                  order={VERDICT_ORDER}
                  names={w.registry.verdictNames}
                  allLabel={w.registry.filterAll}
                  label={w.registry.label}
                  columns={w.registry.columns}
                />
              </section>
            </article>
          </div>
        </section>
      </main>
      <SiteFooter locale={locale} />
    </>
  )
}
