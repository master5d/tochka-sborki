'use client'

import { useEffect, useState } from 'react'
import { availableTopics, filterByTopic, resolveTopic, splitLatest, type CardData, type Topic } from '@/lib/blog-shell'
import type { Locale } from '@/lib/posts'
import { getShellStrings } from '@/lib/blog-strings'
import { PostCard } from './post-card'
import styles from './blog-shell.module.css'

/** Фильтр тем + «Latest» + сетка. Состояние в памяти, зеркалится в ?topic= через replaceState. */
export function IndexGrid({ items, locale, emptyLabel }: { items: CardData[]; locale: Locale; emptyLabel: string }) {
  const s = getShellStrings(locale)
  const [topic, setTopic] = useState<Topic>('all')

  const topics = availableTopics(items)

  useEffect(() => {
    setTopic(resolveTopic(new URLSearchParams(window.location.search).get('topic'), availableTopics(items)))
  }, [items])

  const filtered = filterByTopic(items, topic)
  const { latest, rest } = splitLatest(filtered)

  const choose = (next: Topic) => {
    setTopic(next)
    const url = new URL(window.location.href)
    if (next === 'all') url.searchParams.delete('topic')
    else url.searchParams.set('topic', next)
    window.history.replaceState(null, '', url)
  }

  return (
    <>
      {topics.length > 0 && (
        <ul className={styles.filter} aria-label={s.topicFilterLabel}>
          {(['all', ...topics] as Topic[]).map(t => (
            <li key={t}>
              <button
                type="button"
                className={t === topic ? `${styles.pill} ${styles.pillActive}` : styles.pill}
                aria-pressed={t === topic}
                onClick={() => choose(t)}
              >
                {t === 'all' ? s.allLabel : s.categories[t]}
              </button>
            </li>
          ))}
        </ul>
      )}

      <p className={styles.srOnly} role="status" aria-live="polite">
        {s.shownLabel} {filtered.length}
      </p>

      {latest === null && <p className={styles.empty}>{topic === 'all' ? emptyLabel : s.noTopicPosts}</p>}

      {latest && (
        <div className={styles.featured}>
          <PostCard item={latest} locale={locale} featured />
        </div>
      )}

      {rest.length > 0 && (
        <ul className={styles.grid}>
          {rest.map(item => (
            <li key={item.slug}>
              <PostCard item={item} locale={locale} />
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
