import { describe, it, expect } from 'vitest'
import { langSwitchTarget } from './lang-switch'

describe('langSwitchTarget', () => {
  it('home ↔ home goes as a full document load (the cover function must re-decide)', () => {
    expect(langSwitchTarget('/')).toEqual({ href: '/ru/', label: 'RU', isEn: true, document: true })
    expect(langSwitchTarget('/ru/')).toEqual({ href: '/', label: 'EN', isEn: false, document: true })
    expect(langSwitchTarget('/ru')).toEqual({ href: '/', label: 'EN', isEn: false, document: true })
  })
  it('hidden cover path points at the twin home, never at another hidden path', () => {
    expect(langSwitchTarget('/cover/trend-adweek-2026-09/')).toEqual({ href: '/ru/', label: 'RU', isEn: true, document: true })
    expect(langSwitchTarget('/ru/cover/trend-adweek-2026-09/')).toEqual({ href: '/', label: 'EN', isEn: false, document: true })
  })
  it('other pages keep client-side navigation to the mirrored route', () => {
    expect(langSwitchTarget('/blog/x/')).toEqual({ href: '/ru/blog/x/', label: 'RU', isEn: true, document: false })
    expect(langSwitchTarget('/ru/store/')).toEqual({ href: '/store/', label: 'EN', isEn: false, document: false })
  })
})
