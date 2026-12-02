import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { nextTheme, themeButtonText } from './theme-cycle'

describe('theme cycle (one button instead of light/dark/system)', () => {
  it('cycles light → dark → system → light', () => {
    expect(nextTheme('light')).toBe('dark')
    expect(nextTheme('dark')).toBe('system')
    expect(nextTheme('system')).toBe('light')
  })
  it('treats an unknown or missing value as system, so the first click gives light', () => {
    expect(nextTheme(undefined)).toBe('light')
    expect(nextTheme('weird')).toBe('light')
  })
  it('names the current theme and what a click does, in both locales', () => {
    const ru = themeButtonText('ru', 'dark')
    expect(ru.glyph).toBe('🌙')
    expect(ru.label).toContain('Тёмная')
    expect(ru.label).toContain('Системная')
    const en = themeButtonText('en', 'system')
    expect(en.glyph).toBe('🖥️')
    expect(en.label).toContain('System')
    expect(en.label).toContain('Light')
  })
  it('hub and blog copies stay byte-identical', () => {
    const root = join(__dirname, '..', '..')
    expect(readFileSync(join(root, 'blog', 'lib', 'theme-cycle.ts'), 'utf8')).toBe(readFileSync(join(root, 'hub', 'lib', 'theme-cycle.ts'), 'utf8'))
  })
})
