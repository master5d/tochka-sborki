import { localeBase } from '@/lib/locale-path'
import Link from 'next/link'
import { getAllPosts, type Locale } from '@/lib/posts'
import { toCardData } from '@/lib/blog-shell'
import { getShellStrings } from '@/lib/blog-strings'
import { getDictionary } from '@/lib/dictionaries'
import { BlogLd } from './json-ld'
import { BlogFooter } from './blog-footer'
import { IndexGrid } from './index-grid'
import styles from './blog-shell.module.css'

export function BlogIndex({ locale }: { locale: Locale }) {
  const d = getDictionary(locale)
  const posts = getAllPosts(locale)
  const shell = getShellStrings(locale)
  return (
    <main className={styles.page}>
      <BlogLd posts={posts} locale={locale} />

      <Link href={`${localeBase(locale)}/`} className={styles.backLink}>
        {d.blog.backToSite}
      </Link>

      <h1 className={styles.heading}>{d.blog.indexHeading}</h1>
      <p className={styles.lead}>{shell.indexLead}</p>

      <Link href={`${localeBase(locale)}/blog/graph/`} className={styles.graphLink}>
        {locale === 'en' ? '⬡ Knowledge graph →' : '⬡ Граф знаний →'}
      </Link>

      <IndexGrid items={posts.map(p => toCardData(p, locale))} locale={locale} emptyLabel={d.blog.empty} />

      <BlogFooter locale={locale} />
    </main>
  )
}
