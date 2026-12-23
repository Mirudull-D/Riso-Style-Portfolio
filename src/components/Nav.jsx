import { useEffect, useRef, useState } from 'react'
import { links, nav } from '../data/content'
import { toggleTheme, useDark } from '../lib/store'
import { pauseScroll, resumeScroll, scrollToId } from '../lib/motion'
import './Nav.css'

export default function Nav({ route, onPalette }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(null)
  const [hidden, setHidden] = useState(false)
  const [pill, setPill] = useState(null)
  const dark = useDark()
  const burger = useRef(null)
  const list = useRef(null)

  // Hide on the way down, return on the way up.
  useEffect(() => {
    let last = window.scrollY
    const on = () => {
      const y = window.scrollY
      if (Math.abs(y - last) < 8) return
      setHidden(y > last && y > 240)
      last = y
    }
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  useEffect(() => {
    if (route !== 'home') return
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    document.querySelectorAll('main > section[id]').forEach((s) => io.observe(s))
    return () => {
      io.disconnect()
      setActive(null)
    }
  }, [route])

  // The highlight slides to whichever link is hovered, else the current section.
  const slide = (id) => {
    const a = list.current?.querySelector(`[data-id="${id}"]`)
    setPill(a ? { left: a.offsetLeft, width: a.offsetWidth } : null)
  }
  useEffect(() => {
    const a = list.current.querySelector(`[data-id="${active}"]`)
    const id = requestAnimationFrame(() => setPill(a ? { left: a.offsetLeft, width: a.offsetWidth } : null))
    return () => cancelAnimationFrame(id)
  }, [active])

  useEffect(() => {
    if (!open) return
    pauseScroll()
    const esc = (e) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      burger.current?.focus()
    }
    window.addEventListener('keydown', esc)
    return () => {
      resumeScroll()
      window.removeEventListener('keydown', esc)
    }
  }, [open])

  const go = (e, id) => {
    setOpen(false)
    // Same hash as now fires no hashchange, so scroll by hand.
    if (route === 'home' && window.location.hash === `#${id}`) {
      e.preventDefault()
      resumeScroll()
      scrollToId(id)
    }
  }

  return (
    <header className={`nav ${open ? 'open' : ''} ${hidden && !open ? 'away' : ''}`}>
      <a className="nav-name" href="#top" onClick={(e) => go(e, 'top')}>Mirudull</a>
      <nav id="menu" aria-label="Main" ref={list} onPointerLeave={() => slide(active)}>
        <span className="nav-pill" style={pill ? { ...pill, opacity: 1 } : { opacity: 0 }} aria-hidden="true" />
        {nav.map((n) => (
          <a key={n.id} data-id={n.id} className={active === n.id ? 'on' : ''} aria-current={active === n.id ? 'true' : undefined} href={`#${n.id}`} onPointerEnter={() => slide(n.id)} onClick={(e) => go(e, n.id)}>{n.label}</a>
        ))}
        {links.resume && <a data-id="resume" href={links.resume} target="_blank" rel="noopener noreferrer" onPointerEnter={() => slide('resume')}>Resume</a>}
      </nav>
      <div className="nav-tools">
        <button className="nav-cmd" onClick={onPalette} aria-label="Search and commands"><kbd>Ctrl K</kbd>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></svg>
        </button>
        <button className="nav-theme" onClick={(e) => { const b = e.currentTarget.getBoundingClientRect(); toggleTheme(b.left + b.width / 2, b.top + b.height / 2) }} aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}><i /></button>
        <button ref={burger} className="burger" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="menu" aria-label={open ? 'Close menu' : 'Open menu'}><i /><i /></button>
      </div>
    </header>
  )
}
