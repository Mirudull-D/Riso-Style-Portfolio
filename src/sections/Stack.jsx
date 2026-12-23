import { useEffect, useRef, useState } from 'react'
import Elastic from '../components/Elastic'
import { experience, projects, stack } from '../data/content'
import { reduced } from '../lib/motion'
import './Stack.css'

const keys = stack.flatMap((s) => s.items.map((name) => ({ name, group: s.group, tone: s.tone })))
const plain = (t) => t.toLowerCase().replace(/\.js$/, '')

/* Where a tool shows up in the projects and jobs on this page. */
const usedIn = (name) =>
  [...projects, ...experience].filter((x) => x.tags.some((t) => plain(t) === plain(name))).map((x) => x.name ?? x.company)

/* The stack as a keyboard: hover, tap, or type the first letter of a tool. */
export default function Stack() {
  const root = useRef(null)
  const board = useRef(null)
  const settle = useRef(0)
  const [at, setAt] = useState(0)
  const [down, setDown] = useState(-1)
  const key = keys[at]
  const places = usedIn(key.name)

  /* On phones the board holds one group per page: swipe it, or use the tabs. */
  const page = (n) => {
    const b = board.current
    if (b.scrollWidth > b.clientWidth + 4) b.scrollTo({ left: n * b.clientWidth, behavior: reduced() ? 'auto' : 'smooth' })
  }
  const onSwipe = () => {
    clearTimeout(settle.current)
    settle.current = setTimeout(() => {
      const b = board.current
      if (!b || b.scrollWidth <= b.clientWidth + 4) return
      const group = stack[Math.round(b.scrollLeft / b.clientWidth)]?.group
      setAt((now) => (keys[now].group === group ? now : keys.findIndex((k) => k.group === group)))
    }, 90)
  }

  useEffect(() => {
    let seen = false
    let last = -1
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting }, { threshold: 0.3 })
    io.observe(root.current)
    const press = (e) => {
      if (!seen || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.key.length > 1 || document.querySelector('dialog[open]')) return
      if (e.target.closest?.('input, textarea')) return
      const hits = keys.map((k, i) => (k.name[0].toLowerCase() === e.key.toLowerCase() ? i : -1)).filter((i) => i >= 0)
      if (!hits.length) return
      last = hits.find((i) => i > last) ?? hits[0] // the same letter again moves to the next match
      setAt(last)
      setDown(last)
      page(stack.findIndex((s) => s.group === keys[last].group))
    }
    const release = () => setDown(-1)
    window.addEventListener('keydown', press)
    window.addEventListener('keyup', release)
    window.addEventListener('blur', release)
    return () => {
      io.disconnect()
      window.removeEventListener('keydown', press)
      window.removeEventListener('keyup', release)
      window.removeEventListener('blur', release)
    }
  }, [])

  const tilt = (e) => {
    if (e.pointerType !== 'mouse') return
    const b = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--tx', ((e.clientX - b.left) / b.width - 0.5).toFixed(3))
    e.currentTarget.style.setProperty('--ty', ((e.clientY - b.top) / b.height - 0.5).toFixed(3))
  }

  return (
    <section className="stack" id="stack" ref={root}>
      <Elastic className="title" text="Tech stack" />
      <div className="stack-tabs" role="group" aria-label="Tool groups">
        {stack.map((s, n) => (
          <button key={s.group} data-tone={s.tone} aria-pressed={key.group === s.group} onClick={() => { setAt(keys.findIndex((k) => k.group === s.group)); page(n) }}>{s.group}</button>
        ))}
      </div>
      <div className="readout" data-tone={key.tone} aria-live="polite">
        <strong key={key.name}>{key.name}</strong>
        <p><b>{key.group}</b>{places.length > 0 && <span>Used in {places.join(', ')}</span>}</p>
      </div>
      <div className="board-view" onPointerMove={tilt}>
        <div className="board" ref={board} onScroll={onSwipe}>
          {stack.map((s) => (
            <ul key={s.group} data-tone={s.tone} aria-label={s.group}>
              {s.items.map((name) => {
                const i = keys.findIndex((k) => k.name === name)
                return (
                  <li key={name}>
                    <button className={`${i === at ? 'on' : ''} ${i === down ? 'down' : ''}`} aria-pressed={i === at} onPointerEnter={(e) => e.pointerType === 'mouse' && setAt(i)} onFocus={() => setAt(i)} onClick={() => setAt(i)}>{name}</button>
                  </li>
                )
              })}
            </ul>
          ))}
        </div>
      </div>
    </section>
  )
}
