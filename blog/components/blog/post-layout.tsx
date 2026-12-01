'use client'

import Link from 'next/link'
import { type Post, SITE, getAllPosts, localizedPost, type Locale } from '@/lib/posts'
import { relatedCards, toCardData } from '@/lib/blog-shell'
import { getShellStrings } from '@/lib/blog-strings'
import { getDictionary } from '@/lib/dictionaries'
import { BlogPostingLd } from './json-ld'
import { BlogFooter } from './blog-footer'
import { ReadWithAI } from './read-with-ai'
import { ReadWithAIDock } from './read-with-ai-dock'
import { SelectionAsk } from './selection-ask'
import { PostCover } from './post-cover'
import { PostCard } from './post-card'
import { PostToc } from './post-toc'
import { AuthorBox, TELEGRAM_URL } from './author-box'
import styles from './blog-shell.module.css'

export function PostLayout({ post, locale, children }: { post: Post; locale: Locale; children: React.ReactNode }) {
  const d = getDictionary(locale)
  const s = getShellStrings(locale)
  const r = localizedPost(post, locale)
  const topic = r.category ? s.categories[r.category] : undefined
  const related = relatedCards(post, getAllPosts(locale)).map(p => toCardData(p, locale))
  const blogHome = locale === 'en' ? '/en/blog/' : '/blog/'

  return (
    <main className={styles.post}>
      <BlogPostingLd post={post} locale={locale} />

      <Link href={blogHome} className={styles.backLink}>{d.blog.backToBlog}</Link>

      <header>
        {topic && <span className={styles.postTopic}>{topic}</span>}
        <h1 className={styles.postTitle}>{r.title}</h1>
        <div className={styles.postMeta}>
          {r.formattedDate} · {locale === 'en' ? SITE.nameEn : post.author} · {r.readingTime}
        </div>
        <PostCover topicLabel={topic} cover={r.cover} />
      </header>

      {r.takeaways.length > 0 && (
        <section className={styles.box} aria-label={s.keyTakeaways}>
          <p className={styles.boxLabel}>{s.keyTakeaways}</p>
          <ul className={styles.boxList}>
            {r.takeaways.map(t => <li key={t}>{t}</li>)}
          </ul>
        </section>
      )}

      <PostToc containerId="post-body" label={s.onThisPage} />

      <div id="post-body">{children}</div>

      <ReadWithAI url={r.url} title={r.title} />

      <section className={styles.discuss} aria-label={s.discussLabel}>
        <p className={styles.sectionLabel}>{s.discussLabel}</p>
        <a className={styles.discussCta} href={TELEGRAM_URL} target="_blank" rel="noopener">{s.discussCta}</a>
      </section>

      <AuthorBox locale={locale} />

      {related.length > 0 && (
        <section className={styles.related}>
          <p className={styles.sectionLabel}>{d.blog.relatedLabel}</p>
          <ul className={styles.relatedGrid}>
            {related.map(item => (
              <li key={item.slug}><PostCard item={item} locale={locale} /></li>
            ))}
          </ul>
        </section>
      )}

      <div className={styles.discuss}>
        <Link href={blogHome} className={styles.backLink}>{d.blog.backToBlog}</Link>
      </div>

      <BlogFooter locale={locale} />
      <div style={{ height: '2rem' }} /> {/* extra breathing room at the very bottom */}

      <ReadWithAIDock url={r.url} title={r.title} />
      <SelectionAsk url={r.url} />
    </main>
  )
}
