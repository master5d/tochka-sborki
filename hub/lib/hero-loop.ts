// Правила запуска и материал hero-петли. Чистые функции — без DOM, чтобы тестировать.

export interface LoopEnv {
  reduceMotion: boolean
  saveData: boolean
  width: number
}

/** Видео играет только на широком экране без reduce и Save-Data; иначе остаётся постер. */
export function shouldPlayLoop(env: LoopEnv): boolean {
  return !env.reduceMotion && !env.saveData && env.width >= 721
}

/** Дневная петля для светлой темы, ночная для тёмной (петли мира mamaev-quest, @1x ≈ 0,58 МБ). */
export function loopAssets(theme: 'light' | 'dark'): { src: string; poster: string } {
  const t = theme === 'dark' ? 'night' : 'day'
  return {
    src: `/quest/loops/02-camp-wide-${t}@1x.mp4`,
    poster: `/quest/loops/02-camp-wide-${t}-poster.webp`,
  }
}
