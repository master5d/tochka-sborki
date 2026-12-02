import type { FaqItem } from '@/lib/posts'
import styles from './blog-shell.module.css'

/** FAQ в конце поста: аккордеон на <details> (без JS). Пусто — секции нет.
 *  Рендерится внутри #post-body, поэтому h2 попадает в «На странице». */
export function PostFaq({ faq, label }: { faq: FaqItem[]; label: string }) {
  if (faq.length === 0) return null
  return (
    <section className={styles.faq} aria-labelledby="faq">
      <h2 id="faq" className={styles.faqTitle}>{label}</h2>
      {faq.map((item, i) => (
        <details key={`${i}-${item.q}`} className={styles.faqItem}>
          <summary className={styles.faqQ}>{item.q}</summary>
          <p className={styles.faqA}>{item.a}</p>
        </details>
      ))}
    </section>
  )
}
