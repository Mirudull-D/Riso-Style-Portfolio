import { useRef } from 'react'
import Elastic from '../components/Elastic'
import { experience } from '../data/content'
import { MOTION_OK, gsap, useGSAP } from '../lib/motion'
import './Experience.css'

const span = (from) => {
  const d = new Date(`1 ${from}`)
  const now = new Date()
  const m = (now.getFullYear() - d.getFullYear()) * 12 + now.getMonth() - d.getMonth() + 1
  const y = Math.floor(m / 12)
  return [y && `${y} yr`, m % 12 && `${m % 12} mo`].filter(Boolean).join(' ')
}

export default function Experience() {
  const root = useRef(null)
  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      gsap.utils.toArray('.job').forEach((j) => {
        gsap.fromTo(j, { '--fill': '0%' }, { '--fill': '100%', ease: 'none', scrollTrigger: { trigger: j, start: 'top 75%', end: 'top 25%', scrub: 0.5 } })
        gsap.from(j.querySelector('.job-time'), { xPercent: -40, opacity: 0, ease: 'none', scrollTrigger: { trigger: j, start: 'top 95%', end: 'top 45%', scrub: 0.5 } })
      })
    })
  }, { scope: root })

  return (
    <section className="exp" id="experience" ref={root}>
      <Elastic className="title" text="Experience" />
      {experience.map((e) => (
        <article className="job" key={e.company} data-tone={e.tone}>
          <div className="job-time"><b>{span(e.from)}</b><p>{e.from} to {e.to.toLowerCase()}</p></div>
          <div>
            <h3>{e.company}</h3>
            <p className="job-role">{e.role}</p>
            <p>{e.desc}</p>
            <ul className="tags">{e.tags.map((t) => <li key={t}>{t}</li>)}</ul>
          </div>
        </article>
      ))}
    </section>
  )
}
