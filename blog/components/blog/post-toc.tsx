'use client'

import { useEffect, useRef, useState } from 'react'
import { activeSectionId, buildToc, type TocItem } from '@/lib/blog-shell'
import styles from './blog-shell.module.css'

/**
 * «На странице»: после монтирования собирает h2 внутри `containerId`, проставляет им id
 * и рисует якоря. Меньше двух заголовков — блока нет (оглавление из одного пункта бесполезно).
 */
export function PostToc({ containerId, label }: { containerId: string; label: string }) {
  const [items, setItems] = useState<TocItem[]>([])
  const [active, setActive] = useState<string | null>(null)
  const listRef = useRef<HTMLUListElement>(null)

  useEffect(() => {
    const root = document.getElementById(containerId)
    if (!root) return
    const heads = Array.from(root.querySelectorAll('h2')).filter(h => (h.textContent ?? '').trim() !== '')
    const taken = new Set(Array.from(document.querySelectorAll('[id]')).map(e => e.id))
    const toc = buildToc(heads.map(h => h.textContent ?? ''), taken)
    heads.forEach((h, i) => {
      if (!h.id) h.id = toc[i].id
    })
    setItems(toc.map((t, i) => ({ id: heads[i].id, text: t.text })))
  }, [containerId])

  // активный раздел: последний заголовок выше линии чтения (чуть ниже липкой шапки)
  useEffect(() => {
    if (items.length < 2) return
    let raf = 0
    const update = () => {
      raf = 0
      const tops = items
        .map(t => ({ id: t.id, el: document.getElementById(t.id) }))
        .filter((t): t is { id: string; el: HTMLElement } => t.el !== null)
        .map(t => ({ id: t.id, top: t.el.getBoundingClientRect().top }))
      setActive(activeSectionId(tops, 120))
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [items])

  // подсвеченный пункт всегда виден в прокручиваемом списке (скроллим список, не страницу)
  useEffect(() => {
    const list = listRef.current
    const el = list?.querySelector<HTMLElement>('[aria-current="location"]')
    if (!list || !el) return
    if (el.offsetTop < list.scrollTop || el.offsetTop + el.offsetHeight > list.scrollTop + list.clientHeight) {
      list.scrollTop = el.offsetTop - list.clientHeight / 2
    }
  }, [active])

  if (items.length < 2) return null

  return (
    <nav className={styles.box} aria-label={label}>
      <p className={styles.boxLabel}>{label}</p>
      <ul className={styles.tocList} ref={listRef}>
        {items.map(t => (
          <li key={t.id}>
            <a
              className={t.id === active ? `${styles.tocLink} ${styles.tocLinkActive}` : styles.tocLink}
              href={`#${t.id}`}
              aria-current={t.id === active ? 'location' : undefined}
            >
              {t.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
