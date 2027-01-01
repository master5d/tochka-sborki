// Line ids and shapes, separate from lib/lines.ts: that file reads the blog manifest from
// disk, and this one is imported by the client component.
export const LINE_IDS = ['road', 'practice', 'school', 'voice', 'agents', 'shelves'] as const
export type LineId = (typeof LINE_IDS)[number]

export interface Line { id: LineId; name: string; text: string }

export interface Station {
  key: string
  lines: LineId[]
  title: string
  note?: string
  kind: string
  href?: string
  /** 'next' and 'now' go first, then months, newest on top. */
  when: 'next' | 'now' | string
  label: string
  /** True when the row above shows the same label: hidden for the eye, kept for a screen reader. */
  repeat: boolean
}
