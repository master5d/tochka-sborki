'use client'

import { useState, type CSSProperties, type FormEvent } from 'react'
import { buildContactMailto, type ContactValues } from '@/lib/contact-mailto'

// No backend (static export): submit composes a mailto draft. Tokens only.

interface Field {
  name: ContactValues extends infer V ? keyof V & string : never
  label: string
  required: boolean
  options?: string[]
  placeholder?: string
}

const input: CSSProperties = {
  width: '100%',
  padding: '0.6rem 0.75rem',
  fontFamily: 'inherit',
  fontSize: 'var(--text-base)',
  color: 'var(--text-primary)',
  background: 'var(--bg-surface)',
  border: '1px solid var(--border-color)',
  borderRadius: 'var(--radius)',
}
const label: CSSProperties = { display: 'block', marginBottom: '0.3rem', fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }
const submit: CSSProperties = {
  padding: '0.65rem 1.2rem',
  fontFamily: 'var(--font-mono)',
  fontSize: 'var(--text-sm)',
  fontWeight: 700,
  color: 'var(--text-on-accent)',
  background: 'var(--text-accent)',
  border: 0,
  borderRadius: 'var(--radius)',
  cursor: 'pointer',
}

export function ContactForm({ fields, submitLabel, subject, note }: { fields: Field[]; submitLabel: string; subject: string; note: string }) {
  const [values, setValues] = useState<ContactValues>({ name: '', email: '', company: '', topic: '', message: '' })
  const set = (k: keyof ContactValues) => (e: { target: { value: string } }) => setValues(v => ({ ...v, [k]: e.target.value }))

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    window.location.href = buildContactMailto(values, subject)
  }

  return (
    <form onSubmit={onSubmit} style={{ display: 'grid', gap: '1rem' }}>
      {fields.map(f => {
        const id = `contact-${f.name}`
        return (
          <div key={f.name}>
            <label htmlFor={id} style={label}>
              {f.label}
              {f.required ? ' *' : ''}
            </label>
            {f.options ? (
              <select id={id} value={values[f.name]} onChange={set(f.name)} required={f.required} style={input}>
                <option value="">{f.placeholder}</option>
                {f.options.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            ) : f.name === 'message' ? (
              <textarea id={id} value={values.message} onChange={set('message')} required={f.required} rows={5} style={{ ...input, resize: 'vertical' }} />
            ) : (
              <input id={id} type={f.name === 'email' ? 'email' : 'text'} value={values[f.name]} onChange={set(f.name)} required={f.required} autoComplete={f.name === 'email' ? 'email' : f.name === 'name' ? 'name' : 'off'} style={input} />
            )}
          </div>
        )
      })}
      <div>
        <button type="submit" style={submit}>{submitLabel}</button>
        <p style={{ margin: '0.6rem 0 0', fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>{note}</p>
      </div>
    </form>
  )
}
