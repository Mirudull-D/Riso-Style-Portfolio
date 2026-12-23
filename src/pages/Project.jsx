import { useRef } from 'react'
import Elastic from '../components/Elastic'
import { projects } from '../data/content'
import { demos } from '../demos'
import { MOTION_OK, gsap, useGSAP } from '../lib/motion'
import './Project.css'

export default function Project({ slug }) {
  const root = useRef(null)
  const n = projects.findIndex((p) => p.slug === slug)
  const p = projects[n]
  const next = projects[(n + 1) % projects.length]
  const Demo = demos[slug]

  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      gsap.utils.toArray('.step').forEach((s) => {
        gsap.from(s.children, { y: 70, opacity: 0, stagger: 0.1, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: s, start: 'top 85%' } })
      })
      gsap.fromTo('.next b', { fontStretch: '75%' }, { fontStretch: '125%', ease: 'none', scrollTrigger: { trigger: '.next', start: 'top bottom', end: 'bottom bottom', scrub: 0.5 } })
    })
  }, { scope: root })

  return (
    <main className="project" ref={root}>
      <section className="p-top" data-tone={p.tone}>
        <a className="p-back" href="#work">All work</a>
        <Elastic as="h1" className="title" text={p.name} />
        <div className="p-intro">
          <p>{p.desc}</p>
          <div>
            <ul className="tags">{p.tags.map((t) => <li key={t}>{t}</li>)}</ul>
            <a className="btn" href={p.github} target="_blank" rel="noopener noreferrer">Read the code on GitHub</a>
          </div>
        </div>
      </section>
      <section className="p-demo" data-tone={p.tone}>
        <div>
          <h2>{p.demoTitle}</h2>
          <p>{p.demoHint}</p>
        </div>
        <Demo />
      </section>
      <section className="p-steps">
        {p.steps.map(([t, d]) => <article className="step" key={t}><h2>{t}</h2><p>{d}</p></article>)}
      </section>
      <section className="p-figure" data-tone={p.tone}><b>{p.figure[0]}</b><p>{p.figure[1]}</p></section>
      <a className="next" href={`#/work/${next.slug}`} data-tone={next.tone}><span>Next project</span><b>{next.name}</b></a>
    </main>
  )
}
