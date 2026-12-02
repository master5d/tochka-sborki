'use client'
// SHARED CHROME — identical copies live in hub/ and blog/ (hub/lib/about-menu.test.ts guards drift). Keep in sync.
import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { aboutMenu, aboutMenuLinks } from '@/lib/about-menu'
import styles from './about-menu.module.css'

/** Header "About / О нас" mega-menu: Team + Company columns and a Book card.
 *  Opens on hover, on tap/click and on keyboard (Enter/Space on the button); Esc
 *  or an outside click closes it. Plain <a>: pages live in another Next app on the
 *  same origin, so client routing would not know them. */
export function AboutMenu() {
  const pathname = usePathname() || '/'
  const locale = pathname === '/en' || pathname.startsWith('/en/') ? 'en' : 'ru'
  const m = aboutMenu(locale)
  const links = aboutMenuLinks(locale)
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const mouse = useRef(false) // курсор над меню: клик не должен закрывать то, что открыл hover
  const [animateIn, setAnimateIn] = useState(false) // открыто мышью (не тачем и не клавиатурой): только тогда играет menuIn

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    const onDown = (e: MouseEvent | TouchEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('touchstart', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('touchstart', onDown)
    }
  }, [open])

  return (
    <div
      ref={root}
      className={styles.root}
      onPointerEnter={e => {
        if (e.pointerType !== 'mouse') return // тач: hover-событие приходит перед click и сломало бы toggle
        mouse.current = true
        setAnimateIn(true)
        setOpen(true)
      }}
      onPointerLeave={e => {
        if (e.pointerType !== 'mouse') return
        mouse.current = false
        setOpen(false)
      }}
      onBlur={e => {
        if (!root.current?.contains(e.relatedTarget as Node | null)) setOpen(false)
      }}
    >
      <button
        type="button"
        className={styles.trigger}
        aria-expanded={open}
        onClick={e => {
          const byMouse = (e.nativeEvent as PointerEvent).pointerType === 'mouse'
          setAnimateIn(byMouse)
          if (mouse.current && e.detail > 0) setOpen(true)
          else setOpen(o => !o)
        }}
      >
        {m.label}
        <span aria-hidden="true" className={styles.caret}>▾</span>
      </button>

      {open && (
        <div className={animateIn ? `${styles.panel} ${styles.panelIn}` : styles.panel} tabIndex={-1}>
          <div className={styles.col}>
            <p className={styles.colTitle}>{m.team.title}</p>
            <p className={styles.person}>{m.team.name}</p>
            <p className={styles.role}>{m.team.role}</p>
            <a className={styles.button} href={links.team}>{m.team.cta}</a>
          </div>

          <div className={styles.col}>
            <p className={styles.colTitle}>{m.company.title}</p>
            <ul className={styles.list}>
              {links.company.map(l => (
                <li key={l.href}>
                  <a className={styles.link} href={l.href}>{l.label}</a>
                </li>
              ))}
            </ul>
          </div>

          <a className={styles.card} href={links.book}>
            <span className={styles.cardTitle}>{m.book.title}</span>
            <span className={styles.cardNote}>{m.book.note}</span>
            <span className={styles.cardCta}>{m.book.cta}</span>
          </a>
        </div>
      )}
    </div>
  )
}
