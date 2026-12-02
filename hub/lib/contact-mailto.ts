// Pure helper (no node imports) so the client contact form can use it without pulling lib/about into the browser bundle.
export const EMAIL = 'sasha@mamaev.coach'

export interface ContactValues { name: string; email: string; company: string; topic: string; message: string }

/** Contact form has no backend (static export): it composes a mailto draft for the owner. */
export function buildContactMailto(v: ContactValues, subject: string): string {
  const lines = [`Name: ${v.name}`, `Email: ${v.email}`, v.company.trim() ? `Company: ${v.company}` : '', '', v.message]
  const body = lines.filter((l, i) => l !== '' || i === 3).join('\n')
  const subj = v.topic.trim() ? `${subject}: ${v.topic}` : subject
  const q = new URLSearchParams({ subject: subj, body })
  return `mailto:${EMAIL}?${q.toString().replace(/\+/g, '%20')}`
}
