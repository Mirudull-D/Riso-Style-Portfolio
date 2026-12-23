import { useEffect, useRef } from 'react'
import Elastic from '../components/Elastic'
import { projects } from '../data/content'
import { demos } from '../demos'
import { gsap, useGSAP } from '../lib/motion'
import './Work.css'

/* Four cards that stack as you scroll. Each one holds a working demo of the project. */
export default function Work() {
  const root = useRef(null)

  // Small screens: a card can be taller than the screen, so each one needs its own height to know
  // where to stick. It scrolls until its last line shows, then holds while the next slides over.
  useEffect(() => {
    const ro = new ResizeObserver((es) => es.forEach((e) => e.target.parentElement.style.setProperty('--h', `${e.target.offsetHeight}px`)))
    root.current.querySelectorAll('.card-in').forEach((c) => ro.observe(c))
    return () => ro.disconnect()
  }, [])

  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add('(max-width: 999px) and (prefers-reduced-motion: no-preference)', () => {
      const cards = gsap.utils.toArray('.card')
      cards.slice(0, -1).forEach((c, i) => {
        gsap.to(c.firstElementChild, { scale: 0.92, transformOrigin: '50% 100%', ease: 'none', scrollTrigger: { trigger: cards[i + 1], start: 'top bottom', end: 'top top+=14', scrub: true } })
      })
    })
    mm.add('(min-width: 1000px) and (min-height: 680px) and (prefers-reduced-motion: no-preference)', () => {
      const cards = gsap.utils.toArray('.card')
      cards.forEach((c, i) => {
        if (i === cards.length - 1) return
        gsap.to(c.firstElementChild, {
          scale: 0.9, rotate: i % 2 ? 1.6 : -1.6, ease: 'none',
          scrollTrigger: { trigger: cards[i + 1], start: 'top bottom', end: 'top top+=90', scrub: true },
        })
      })
      gsap.utils.toArray('.card .demo').forEach((d) => {
        gsap.from(d, { yPercent: 28, rotate: 5, ease: 'none', scrollTrigger: { trigger: d.closest('.card'), start: 'top bottom', end: 'top 15%', scrub: 0.6 } })
      })
    })
  }, { scope: root })

  return (
    <section className="work" id="work" ref={root}>
      <Elastic className="title" text="Work you can poke" />
      {projects.map((p) => {
        const Demo = demos[p.slug]
        return (
          <article className="card" key={p.slug}>
            <div className="card-in" data-tone={p.tone}>
              <div className="card-copy">
                <h3>{p.name}</h3>
                <p className="card-line">{p.line}</p>
                <a className="btn" href={`#/work/${p.slug}`} aria-label={`How ${p.name} works`}>How it works</a>
              </div>
              <Demo />
            </div>
          </article>
        )
      })}
    </section>
  )
}
