'use client'
import { useEffect, useRef, useState } from 'react'
import { loopAssets, shouldPlayLoop } from '@/lib/hero-loop'

const currentTheme = (): 'light' | 'dark' =>
  document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'

/** Декоративная петля за hero. Постер (CSS-фон дня/ночи) рисуется сразу и держит кадр;
 *  видео монтируется после `load`, только если shouldPlayLoop. Кнопка паузы — WCAG 2.2.2. */
export function HeroLoop({ pauseLabel, playLabel }: { pauseLabel: string; playLabel: string }) {
  const [active, setActive] = useState(false)
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  const [paused, setPaused] = useState(false)
  const video = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    const start = () => {
      const ok = shouldPlayLoop({
        reduceMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        saveData: !!conn?.saveData,
        width: window.innerWidth,
      })
      if (!ok) return
      setTheme(currentTheme())
      setActive(true)
    }
    if (document.readyState === 'complete') start()
    else window.addEventListener('load', start, { once: true })
    const mo = new MutationObserver(() => setTheme(currentTheme()))
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => {
      window.removeEventListener('load', start)
      mo.disconnect()
    }
  }, [])

  const a = loopAssets(theme)
  const toggle = () => {
    const v = video.current
    if (!v) return
    if (v.paused) {
      v.play().then(() => setPaused(false)).catch(() => setPaused(true)) // политика автоплея/энергосбережения может отказать
    } else { v.pause(); setPaused(true) }
  }

  return (
    <>
      <div className="nl-hero__loop" aria-hidden="true">
        <div className="nl-loop__poster nl-loop__poster--day" />
        <div className="nl-loop__poster nl-loop__poster--night" />
        {active && (
          <video
            key={a.src}
            ref={video}
            className="nl-loop__video"
            src={a.src}
            poster={a.poster}
            muted
            loop
            playsInline
            autoPlay={!paused}
            preload={paused ? 'none' : 'auto'}
          />
        )}
      </div>
      {active && (
        <button type="button" className="nl-loop__toggle" onClick={toggle}>
          {paused ? playLabel : pauseLabel}
        </button>
      )}
    </>
  )
}
