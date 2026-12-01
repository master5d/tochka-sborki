import styles from './blog-shell.module.css'

/** Обложка 16:9: картинка при `cover`, иначе типографская (градиент токенов + метка + тема; заголовок рядом в карточке, не дублируем). */
export function PostCover({ topicLabel, cover, fallbackTitle }: { topicLabel?: string; cover?: string; fallbackTitle?: string }) {
  return (
    <div className={styles.cover}>
      {cover ? (
        // eslint-disable-next-line @next/next/no-img-element -- static export, без next/image
        <img className={styles.coverImg} src={cover} alt="" loading="lazy" />
      ) : (
        <div className={styles.coverTypo} aria-hidden="true">
          <span className={styles.coverMark}>mamaev.coach</span>
          <span className={styles.coverTopic}>{topicLabel ?? fallbackTitle ?? ''}</span>
        </div>
      )}
    </div>
  )
}
