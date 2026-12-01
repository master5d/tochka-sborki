// The lab loop as a text plate: question → agent → gate → journal → next question.
// Text, not an image: it reads in both themes and costs no request.
const LOOP = String.raw`.----------.  .-------.  .------.
| QUESTION |->| AGENT |->| GATE |
'----------'  '-------'  '--+---'
     ^                      |
     |     .---------.      |
     '-----| JOURNAL |<-----'
           '---------'`

interface Props {
  title: string
  tag: string
  command: string
  steps: [string, string, string]
}

export function AsciiPlate({ title, tag, command, steps }: Props) {
  const cmd = command.endsWith('_') ? command.slice(0, -1) : command
  return (
    <figure className="nl-plate" aria-label={`${title}: ${steps.join(' → ')}`}>
      <div className="nl-plate__bar">
        <span className="nl-label">{title}</span>
        <span className="nl-label nl-label--accent">{tag}</span>
      </div>
      <pre aria-hidden="true">{LOOP}</pre>
      <div className="nl-plate__cmd" aria-hidden="true">
        {cmd}
        <span className="nl-cursor">_</span>
      </div>
      <div className="nl-plate__steps">
        {steps.map((s, i) => (
          <span key={s} className="nl-label">
            {String(i + 1).padStart(2, '0')} {s}
          </span>
        ))}
      </div>
    </figure>
  )
}
