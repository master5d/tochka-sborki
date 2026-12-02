// SHARED CHROME — identical copies live in hub/ and blog/ (test: hub/lib/theme-cycle.test.ts).
// One header button cycles light → dark → system instead of three separate buttons.
export type ThemeChoice = 'light' | 'dark' | 'system'

const ORDER: ThemeChoice[] = ['light', 'dark', 'system']
const GLYPH: Record<ThemeChoice, string> = { light: '☀️', dark: '🌙', system: '🖥️' }
const NAME: Record<'ru' | 'en', Record<ThemeChoice, string>> = {
  ru: { light: 'Светлая', dark: 'Тёмная', system: 'Системная' },
  en: { light: 'Light', dark: 'Dark', system: 'System' },
}

/** Theme a click switches to. Unknown or missing counts as "system", so the first click gives light. */
export function nextTheme(current: string | undefined): ThemeChoice {
  const found = ORDER.indexOf(current as ThemeChoice)
  const i = found === -1 ? ORDER.indexOf('system') : found
  return ORDER[(i + 1) % ORDER.length]
}

/** Glyph and accessible label: the current theme and what the next click does. */
export function themeButtonText(locale: 'ru' | 'en', current: string | undefined): { glyph: string; label: string } {
  const cur = ORDER.includes(current as ThemeChoice) ? (current as ThemeChoice) : 'system'
  const n = NAME[locale]
  const head = locale === 'en' ? 'Theme' : 'Тема'
  const then = locale === 'en' ? 'click for' : 'нажмите —'
  return { glyph: GLYPH[cur], label: `${head}: ${n[cur]} (${then} ${n[nextTheme(cur)]})` }
}
