import { localeBase } from '@/lib/locale-path'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { type Post, SITE, visible, getAllPosts, localizedPost, type Locale } from '@/lib/posts'
import { relatedCards, toCardData } from '@/lib/blog-shell'
import { getShellStrings } from '@/lib/blog-strings'
import { getDictionary } from '@/lib/dictionaries'
import { BlogPostingLd, FaqLd } from './json-ld'
import { BlogFooter } from './blog-footer'
import { ReadWithAI } from './read-with-ai'
import { ReadWithAIDock } from './read-with-ai-dock'
import { SelectionAsk } from './selection-ask'
import { PostCover } from './post-cover'
import { SubscribeBlock } from './subscribe-block'
import { PostCard } from './post-card'
import { PostToc } from './post-toc'
import { PostFaq } from './post-faq'
import { AuthorBox, TELEGRAM_URL } from './author-box'
import styles from './blog-shell.module.css'

export function PostLayout({ post, locale, children }: { post: Post; locale: Locale; children: React.ReactNode }) {
  // Gate the server render before serializing the article, SEO or recommendations.
  const now = new Date()
  if (!post || !visible(post, locale, now)) notFound()
  const d = getDictionary(locale)
  const s = getShellStrings(locale)
  const r = localizedPost(post, locale)
  const topic = r.category ? s.categories[r.category] : undefined
  const related = relatedCards(post, getAllPosts(locale, undefined, now)).map(p => toCardData(p, locale))
  const blogHome = `${localeBase(locale)}/blog/`

  return (
    <main className={styles.post}>
      <BlogPostingLd post={post} locale={locale} />
      <FaqLd post={post} locale={locale} />

      <div className={styles.postGrid}>
        <div className={styles.postHead}>
          <Link href={blogHome} className={styles.backLink}>{d.blog.backToBlog}</Link>

          <header>
            {topic && <span className={styles.postTopic}>{topic}</span>}
            <h1 className={`${styles.postTitle} ${styles.rise}`}>{r.title}</h1>
            <div className={styles.postMeta}>
              {r.formattedDate} · {locale === 'en' ? SITE.nameEn : post.author} · {r.readingTime}
            </div>
            {r.aiAssisted && <p className={styles.postMeta} data-ai-assisted>{s.aiAssistedLabel}</p>}
            {(r.cover || topic) && <PostCover topicLabel={topic} cover={r.cover} />}
          </header>

          {r.takeaways.length > 0 && (
            <section className={`${styles.box} ${styles.rise}`} aria-label={s.keyTakeaways}>
              <p className={styles.boxLabel}>{s.keyTakeaways}</p>
              <ul className={styles.boxList}>
                {r.takeaways.map((t, i) => <li key={`${i}-${t}`}>{t}</li>)}
              </ul>
            </section>
          )}
        </div>

        <aside className={styles.postAside} aria-label={s.onThisPage}>
          <PostToc containerId="post-body" label={s.onThisPage} />
          <section className={`${styles.discuss} ${styles.discussAside}`} aria-label={s.discussLabel}>
            <p className={styles.sectionLabel}>{s.discussLabel}</p>
            <a className={styles.discussCta} href={TELEGRAM_URL} target="_blank" rel="noopener">{s.discussCta}</a>
          </section>
        </aside>

        <div className={styles.postBody}>
          <div id="post-body">
            {children}
            <PostFaq faq={r.faq} label={s.faqLabel} />
          </div>

          <ReadWithAI url={r.url} title={r.title} />

          <SubscribeBlock locale={locale} />

          <section className={`${styles.discuss} ${styles.discussInline}`} aria-label={s.discussLabel}>
            <p className={styles.sectionLabel}>{s.discussLabel}</p>
            <a className={styles.discussCta} href={TELEGRAM_URL} target="_blank" rel="noopener">{s.discussCta}</a>
          </section>

          <AuthorBox locale={locale} />

          {related.length > 0 && (
            <section className={styles.related}>
              <h2 className={styles.sectionLabel}>{d.blog.relatedLabel}</h2>
              <ul className={styles.relatedGrid}>
                {related.map(item => (
                  <li key={item.slug}><PostCard item={item} locale={locale} headingLevel={3} /></li>
                ))}
              </ul>
            </section>
          )}

          <div className={styles.discuss}>
            <Link href={blogHome} className={styles.backLink}>{d.blog.backToBlog}</Link>
          </div>
        </div>
      </div>

      <BlogFooter locale={locale} withSubscribe={false} />
      <div style={{ height: '2rem' }} /> {/* extra breathing room at the very bottom */}

      <ReadWithAIDock url={r.url} title={r.title} />
      <SelectionAsk url={r.url} />
    </main>
  )
}
