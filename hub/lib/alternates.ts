import { localeBase, type PathLocale } from './locale-path'

/** Canonical and hreflang for a page that exists in both languages. `path` is the English one. */
export const alternatesFor = (locale: PathLocale, path: string) => ({
  canonical: `${localeBase(locale)}${path}`,
  languages: { en: path, ru: `${localeBase('ru')}${path}`, 'x-default': path },
})
