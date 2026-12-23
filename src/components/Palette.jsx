import { useEffect, useMemo, useRef, useState } from 'react'
import { links, nav, projects } from '../data/content'
import { toggleTheme } from '../lib/store'
import './Palette.css'

/* Ctrl/Cmd+K. A native modal dialog, so focus trapping and Esc come for free. */
export default function Palette({ onClose, onEgg }) {
  const dialog = useRef(null)
  const [q, setQ] = useState('')
  const [at, setAt] = useState(0)
  const [note, setNote] = useState('')

  useEffect(() => {
    const d = dialog.current
    d.showModal()
    return () => d.close()
  }, [])

  const items = useMemo(() => {
    const goto = (hash) => () => { window.location.hash = hash }
    const visit = (url) => () => window.open(url, '_blank', 'noopener')
    return [
      ...projects.map((p) => ({ name: p.name, kind: 'Project', tone: p.tone, words: p.tags.join(' '), run: goto(`/work/${p.slug}`) })),
      ...nav.map((n) => ({ name: n.label, kind: 'Section', run: goto(n.id) })),
      { name: 'Copy email address', kind: 'Action', words: 'contact hire', stay: true, run: () => navigator.clipboard.writeText(links.email).then(() => setNote('Copied'), () => setNote(links.email)) },
      { name: 'Switch theme', kind: 'Action', words: 'dark light invert', run: () => toggleTheme() },
      { name: 'GitHub', kind: 'Link', run: visit(links.github) },
      { name: 'LinkedIn', kind: 'Link', run: visit(links.linkedin) },
      { name: 'Make it rain', kind: 'Do not', words: 'egg', run: () => onEgg('rain') },
      { name: 'Break the page', kind: 'Do not', words: '404 egg', run: () => onEgg('404') },
    ]
  }, [onEgg])

  const hits = items.filter((i) => q.toLowerCase().split(/\s+/).every((w) => `${i.name} ${i.kind} ${i.words ?? ''}`.toLowerCase().includes(w)))
  const pick = (i) => {
    if (!i) return
    if (!i.stay) onClose()
    i.run()
  }
  const move = (n) => {
    const next = (n + hits.length) % hits.length
    setAt(next)
    document.getElementById(`cmd-${next}`)?.scrollIntoView({ block: 'nearest' })
  }
  const onKey = (e) => {
    if (e.key === 'Enter') { e.preventDefault(); pick(hits[at]) }
    if (!hits.length) return
    if (e.key === 'ArrowDown') { e.preventDefault(); move(at + 1) }
    if (e.key === 'ArrowUp') { e.preventDefault(); move(at - 1) }
  }

  return (
    <dialog className="cmd" ref={dialog} aria-label="Search and commands" onCancel={(e) => { e.preventDefault(); onClose() }} onClick={(e) => e.target === e.currentTarget && onClose()} data-lenis-prevent>
      <div className="cmd-box">
        <div className="cmd-top">
          <input autoFocus value={q} onChange={(e) => { setQ(e.target.value); setAt(0) }} onKeyDown={onKey} placeholder="Where to?" role="combobox" aria-expanded="true" aria-controls="cmd-list" aria-activedescendant={hits.length ? `cmd-${at}` : undefined} aria-label="Search" autoComplete="off" spellCheck="false" />
          <button onClick={onClose}>Esc</button>
        </div>
        <ul id="cmd-list" role="listbox" aria-label="Results">
          {hits.map((i, n) => (
            <li key={i.name} id={`cmd-${n}`} role="option" aria-selected={n === at} data-tone={i.tone ?? 'lime'} onPointerMove={() => setAt(n)} onClick={() => pick(i)}>
              <span>{i.name}</span><small aria-live="polite">{i.stay && note ? note : i.kind}</small>
            </li>
          ))}
          {!hits.length && <li className="cmd-none">Nothing called that. Try a project or a tool, like Prisma.</li>}
        </ul>
      </div>
    </dialog>
  )
}
