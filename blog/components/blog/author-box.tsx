import type { Locale } from '@/lib/posts'
import { getDictionary } from '@/lib/dictionaries'
import { getShellStrings } from '@/lib/blog-strings'
import styles from './blog-shell.module.css'

export const TELEGRAM_URL = 'https://t.me/ku_shaman'

/** Блок автора: имя, строка «кто это», ссылки на Telegram и курс. */
export function AuthorBox({ locale }: { locale: Locale }) {
  const s = getShellStrings(locale)
  const d = getDictionary(locale)
  return (
    <aside className={styles.author} aria-label={s.aboutAuthor.heading}>
      <p className={styles.sectionLabel}>{s.aboutAuthor.heading}</p>
      <p className={styles.authorName}>
        <a className={styles.authorLink} href={s.authorPath}>{s.aboutAuthor.name}</a>
      </p>
      <p className={styles.authorLine}>{s.aboutAuthor.line}</p>
      <p className={styles.mono}>
        <a className={styles.tocLink} href={TELEGRAM_URL} target="_blank" rel="noopener">
          Telegram
        </a>
        {' · '}
        <a className={styles.tocLink} href={d.blog.courseUrl}>
          ai.synergify.com
        </a>
      </p>
    </aside>
  )
}
