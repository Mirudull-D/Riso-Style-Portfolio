import { useState } from 'react'
import { phases } from '../data/content'
import './Process.css'

const shapes = {
  Think: <circle cx="100" cy="100" r="78" />,
  Make: <path d="M22 22h72v72H22zM106 22h72v72h-72zM22 106h72v72H22zM106 106h72v72h-72z" />,
  Ship: <path d="M100 14 178 100h-46v86H68v-86H22z" />,
}

export default function Process() {
  const [on, setOn] = useState(0)
  return (
    <section className="process" id="process" aria-label="How I work">
      {phases.map((p, i) => (
        <article key={p.name} data-tone={p.tone} className={i === on ? 'on' : ''} onPointerEnter={(e) => e.pointerType === 'mouse' && setOn(i)}>
          <h2><button onClick={() => setOn(i)} aria-expanded={i === on} aria-controls={`phase-${i}`}>{p.name}</button></h2>
          <svg viewBox="0 0 200 200" aria-hidden="true">{shapes[p.name]}</svg>
          <p id={`phase-${i}`} inert={i !== on}>{p.desc}</p>
        </article>
      ))}
    </section>
  )
}
