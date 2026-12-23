import { useCallback, useEffect, useRef, useState } from 'react'
import Loader from './components/Loader'
import Nav from './components/Nav'
import Palette from './components/Palette'
import Rain from './components/Rain'
import Home from './pages/Home'
import Project from './pages/Project'
import { projects } from './data/content'
import { toggleTheme } from './lib/store'
import { ScrollTrigger, gsap, pauseScroll, reduced, resumeScroll, scrollToId, scrollToY, startScroll } from './lib/motion'
import './components/Shell.css'

/* Routes live in the hash so the site works on any static host:
   #work  -> a section of the home page      #/work/bnpl -> a project page */
const readRoute = () => {
  const m = window.location.hash.match(/^#\/work\/([\w-]+)$/)
  return m && projects.some((p) => p.slug === m[1]) ? m[1] : 'home'
}
const readSection = () => (/^#[a-z]+$/.test(window.location.hash) ? window.location.hash.slice(1) : null)

// Settled by the hero (or right away on a project page) once it has something to show.
let heroReady
const hero = new Promise((r) => { heroReady = r })
const fonts = Promise.all(['600 80px "Mona Sans"', '800 expanded 80px "Mona Sans"'].map((f) => document.fonts.load(f).catch(() => {})))
const ready = Promise.all([hero, fonts])

export default function App() {
  const [route, setRoute] = useState(readRoute)
  const [phase, setPhase] = useState('loading') // loading, opening, done
  const [palette, setPalette] = useState(false)
  const [raining, setRaining] = useState(false)
  const [broken, setBroken] = useState(false)
  const wipe = useRef(null)
  const shown = useRef(route)
  const homeY = useRef(0)

  useEffect(startScroll, [])

  useEffect(() => {
    window.history.scrollRestoration = 'manual'
    if (readRoute() !== 'home') heroReady()
    pauseScroll()
    ready.then(() => {
      ScrollTrigger.refresh()
      const s = readSection()
      if (s) scrollToId(s, true)
    })
  }, [])

  const onOpen = useCallback(() => {
    setPhase('opening')
    resumeScroll()
  }, [])
  const onLoaded = useCallback(() => setPhase('done'), [])

  // Page change: a panel in the project's colour rises, the page swaps behind it.
  useEffect(() => {
    let tl
    const onHash = () => {
      const next = readRoute()
      if (next === shown.current) {
        const s = readSection()
        if (s) scrollToId(s)
        return
      }
      if (shown.current === 'home') homeY.current = window.scrollY
      shown.current = next
      const swap = () => {
        setRoute(next)
        requestAnimationFrame(() => requestAnimationFrame(() => {
          ScrollTrigger.refresh()
          const s = readSection()
          if (next !== 'home') scrollToY(0, true)
          else if (s) scrollToId(s, true)
          else scrollToY(homeY.current, true)
        }))
      }
      if (reduced()) return swap()
      const el = wipe.current
      const p = projects.find((x) => x.slug === next)
      el.dataset.tone = p?.tone ?? 'orange'
      el.firstChild.textContent = p?.name ?? 'Mirudull'
      tl?.kill()
      tl = gsap.timeline()
        .set(el, { visibility: 'visible' })
        .fromTo(el, { clipPath: 'inset(100% 0% 0% 0% round 60px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 0.7, ease: 'expo.inOut' })
        .fromTo(el.firstChild, { yPercent: 120, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.5, ease: 'power3.out' }, 0.35)
        .add(swap)
        .to(el.firstChild, { yPercent: -120, opacity: 0, duration: 0.4, ease: 'power3.in' }, '+=0.25')
        .to(el, { clipPath: 'inset(0% 0% 100% 0% round 60px)', duration: 0.7, ease: 'expo.inOut' }, '<0.1')
        .set(el, { visibility: 'hidden' })
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    const p = projects.find((x) => x.slug === route)
    document.title = p ? `${p.name} · Mirudull` : 'Mirudull Portfolio'
  }, [route])

  useEffect(() => {
    document.documentElement.classList.toggle('broken', broken)
  }, [broken])

  useEffect(() => {
    if (!palette) return
    pauseScroll()
    return resumeScroll
  }, [palette])

  const egg = useCallback((name) => {
    if (name === 'invert') toggleTheme()
    if (name === '404') setBroken(true)
    if (name === 'rain') setRaining(true)
  }, [])

  // Ctrl/Cmd+K opens the palette. Typing INVERT, 404 or RAIN outside a field still does what it did.
  useEffect(() => {
    let buf = ''
    let timer
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPalette((x) => !x)
        return
      }
      if (e.ctrlKey || e.metaKey || e.altKey || e.key.length > 1 || e.target.closest?.('input, textarea')) return
      buf = (buf + e.key.toLowerCase()).slice(-6)
      const hit = ['invert', '404', 'rain'].find((w) => buf.endsWith(w))
      if (hit) {
        egg(hit)
        buf = ''
      }
      clearTimeout(timer)
      timer = setTimeout(() => { buf = '' }, 2000)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      clearTimeout(timer)
    }
  }, [egg])

  const openPalette = useCallback(() => setPalette(true), [])
  const closePalette = useCallback(() => setPalette(false), [])
  const stopRain = useCallback(() => setRaining(false), [])

  return (
    <>
      <Nav route={route} onPalette={openPalette} />
      {route === 'home' ? <Home started={phase !== 'loading'} onReady={heroReady} /> : <Project key={route} slug={route} />}
      {palette && <Palette onClose={closePalette} onEgg={egg} />}
      {raining && <Rain onDone={stopRain} />}
      {broken && <button className="btn fix" autoFocus onClick={() => setBroken(false)}>404. Put it back</button>}
      <div className="wipe" ref={wipe} aria-hidden="true"><b /></div>
      {phase !== 'done' && <Loader ready={ready} onOpen={onOpen} onDone={onLoaded} />}
    </>
  )
}
