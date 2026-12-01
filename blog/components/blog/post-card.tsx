import Link from 'next/link'
import type { CardData } from '@/lib/blog-shell'
import type { Locale } from '@/lib/posts'
import { getShellStrings } from '@/lib/blog-strings'
import { PostCover } from './post-cover'
import styles from './blog-shell.module.css'

/** Карточка поста: обложка, тема, дата, заголовок, описание, время чтения. `featured` — «Latest» на всю ширину. */
export function PostCard({ item, locale, featured = false, headingLevel = 2 }: { item: CardData; locale: Locale; featured?: boolean; headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 3 ? 'h3' : 'h2'
  const s = getShellStrings(locale)
  const topic = item.category ? s.categories[item.category] : undefined
  return (
    <Link href={item.href} className={featured ? styles.featuredCard : styles.card}>
      <PostCover topicLabel={topic} cover={item.cover} fallbackTitle={item.title} />
      <div className={featured ? styles.featuredBody : undefined} style={featured ? undefined : { display: 'contents' }}>
        {featured && <span className={styles.latestLabel}>{s.latestLabel}</span>}
        <div className={styles.cardMeta}>
          {topic && <span className={styles.cardTopic}>{topic}</span>}
          <span>{item.formattedDate}</span>
          <span>{item.readingTime}</span>
        </div>
        <Heading className={styles.cardTitle}>{item.title}</Heading>
        <p className={styles.cardText}>{item.description}</p>
      </div>
    </Link>
  )
}
