// SHARED CHROME — identical copies live in hub/ and blog/ (test: hub/lib/page-motion.test.ts). Keep in sync.
// Два сквозных приёма движения: cross-fade смены темы (same-document view transition)
// и ограничение cross-document fade только переходами hub <-> blog.

/** Смена темы: если браузер умеет view transitions и нет reduce — весь экран (шапка тоже) плавно перетекает
 *  из старой темы в новую. Иначе — мгновенно, как раньше. `apply` обязан менять тему синхронно. */
export function withThemeTransition(apply: () => void): void {
  const d = document as Document & { startViewTransition?: (cb: () => void) => { finished: Promise<unknown> } }
  const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduce || typeof d.startViewTransition !== 'function') {
    apply()
    return
  }
  const root = d.documentElement
  root.classList.add('theme-switching')
  const done = () => root.classList.remove('theme-switching')
  d.startViewTransition(apply).finished.then(done, done)
}

/** Inline-скрипт для <head>: `@view-transition { navigation: auto }` включён на всём сайте, а fade нужен только при
 *  переходе между hub и блогом. На новой странице (pagereveal) переход внутри одного приложения пропускаем. */
export const PAGEREVEAL_SCRIPT =
  `addEventListener('pagereveal',function(e){var t=e.viewTransition;if(!t)return;` +
  `try{var a=navigation.activation;if(!a||!a.from)return;` +
  `var b=function(p){return /^\\/(en\\/)?blog(\\/|$)/.test(p)};` +
  `if(b(new URL(a.from.url).pathname)===b(location.pathname))t.skipTransition()}catch(_){}});`
