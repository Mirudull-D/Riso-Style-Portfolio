import { useEffect, useRef } from 'react'
import { gsap, reduced } from '../lib/motion'
import './Loader.css'

const WORD = 'Mirudull'

/* Plays on every load. The name widens until it fills the screen, then the
   progress line splits open and the site comes through the gap.
   `ready` resolves once the fonts are in and the hero has drawn its first frame. */
export default function Loader({ ready, onOpen, onDone }) {
  const root = useRef(null)

  useEffect(() => {
    const el = root.current
    const quick = reduced()
    const letters = [...el.querySelectorAll('.ld-word span')]
    const word = el.querySelector('.ld-word')
    const num = el.querySelector('.ld-num')
    const bar = el.querySelector('.ld-bar')
    const pad = parseFloat(getComputedStyle(el).paddingLeft)
    const hole = { l: pad, r: window.innerWidth - pad, h: 0 }
    let live = true
    let target = 0.72
    let shown = 0
    let last = performance.now()
    let raf
    let tl

    // Size the name so that it exactly fills the width once every letter is wide.
    const fit = () => {
      letters.forEach((l) => { l.style.cssText = 'font-stretch:125%;font-weight:800' })
      const now = parseFloat(getComputedStyle(word).fontSize)
      const total = letters.reduce((n, l) => n + l.getBoundingClientRect().width, 0)
      word.style.fontSize = `${Math.min((now * (window.innerWidth - pad * 2)) / total, window.innerHeight * 0.46)}px`
    }
    fit()
    document.fonts.load('800 expanded 80px "Mona Sans"').then(() => live && fit()).catch(() => {})

    const cut = () => {
      const { innerWidth: w, innerHeight: h } = window
      const t = h / 2 - hole.h
      const b = h / 2 + hole.h
      el.style.clipPath = `polygon(evenodd,0 0,${w}px 0,${w}px ${h}px,0 ${h}px,0 0,${hole.l}px ${t}px,${hole.r}px ${t}px,${hole.r}px ${b}px,${hole.l}px ${b}px,${hole.l}px ${t}px)`
    }

    const open = () => {
      onOpen()
      if (quick) return onDone()
      tl = gsap.timeline({ onComplete: onDone })
        .to(letters, { yPercent: -130, duration: 0.8, stagger: 0.03, ease: 'power3.in' }, 0)
        .to(num, { yPercent: 130, duration: 0.8, ease: 'power3.in' }, 0)
        .to('.ld-note', { opacity: 0, duration: 0.3 }, 0)
        .to(bar, { opacity: 0, duration: 0.25 }, 0.15)
        .to(hole, { h: window.innerHeight * 0.09, duration: 0.6, ease: 'power3.out', onUpdate: cut }, 0.15)
        .to(hole, { h: window.innerHeight / 2 + 2, l: 0, r: window.innerWidth, duration: 0.95, ease: 'expo.inOut', onUpdate: cut }, 0.55)
    }

    const frame = (t) => {
      const dt = Math.min(0.25, (t - last) / 1000)
      last = t
      // 0 to 100 takes about 1.5s at best, and waits at 72 while something is still loading.
      shown = Math.min(target, shown + dt * (0.42 + 0.6 * Math.sin(Math.min(1, shown) * Math.PI)))
      // Letters open from narrow to wide as the count passes them, so the name ends up edge to edge.
      letters.forEach((l, i) => {
        const f = gsap.utils.clamp(0, 1, (shown * 1.3 * letters.length - i) / 2.4)
        const e = f * f * (3 - 2 * f)
        l.style.fontStretch = `${75 + e * 50}%`
        l.style.fontWeight = Math.round(300 + e * 500)
        l.style.opacity = 0.3 + e * 0.7
      })
      bar.style.transform = `scaleX(${shown})`
      num.firstChild.textContent = Math.round(shown * 100)
      if (shown >= 1) open()
      else raf = requestAnimationFrame(frame)
    }

    const timeout = new Promise((r) => setTimeout(r, 4500)) // never hold the site hostage
    Promise.race([ready, timeout]).then(() => {
      if (!live) return
      target = 1
      if (quick) open()
    })
    if (!quick) raf = requestAnimationFrame(frame)
    return () => {
      live = false
      cancelAnimationFrame(raf)
      tl?.kill()
    }
  }, [ready, onOpen, onDone])

  return (
    <div className="ld" ref={root} role="status">
      <span className="sr">Loading</span>
      <div className="ld-word" aria-hidden="true">{[...WORD].map((c, i) => <span key={i}>{c}</span>)}</div>
      <i className="ld-bar" aria-hidden="true" />
      <div className="ld-foot" aria-hidden="true">
        <p className="ld-note">Full stack developer<br />Chennai, India</p>
        <div className="ld-clip"><div className="ld-num"><b>0</b></div></div>
      </div>
    </div>
  )
}
