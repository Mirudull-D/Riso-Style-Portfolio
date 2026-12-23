import { useEffect, useRef, useState } from 'react'
import Elastic from '../components/Elastic'
import { links } from '../data/content'
import { MOTION_OK, gsap, reduced, useGSAP } from '../lib/motion'
import './Contact.css'

const topics = ['A job', 'A project', 'A collaboration', 'Just hello']

/* The name fills the foot of the page. Letters stand up tall under the pointer. */
function BigName() {
  const ref = useRef(null)
  useEffect(() => {
    if (reduced()) return
    const el = ref.current
    const letters = [...el.children]
    const set = letters.map((l) => gsap.quickTo(l, 'scaleY', { duration: 0.6, ease: 'power3' }))
    const move = (e) => {
      const b = el.getBoundingClientRect()
      const x = (e.clientX - b.left) / b.width
      letters.forEach((l, i) => {
        const mid = (l.offsetLeft + l.offsetWidth / 2) / b.width
        set[i](0.55 + 0.45 * Math.exp(-((mid - x) ** 2) / 0.025))
      })
    }
    const leave = () => set.forEach((s) => s(1))
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    el.addEventListener('pointercancel', leave)
    return () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
      el.removeEventListener('pointercancel', leave)
      gsap.killTweensOf(letters)
    }
  }, [])
  return <div className="bigname" ref={ref} aria-hidden="true">{[...'Mirudull'].map((c, i) => <span key={i}>{c}</span>)}</div>
}

export default function Contact() {
  const root = useRef(null)
  const [state, setState] = useState('')
  const [copied, setCopied] = useState(false)

  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      gsap.from('.letter', { y: 140, rotate: 4, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top 90%', end: 'top 10%', scrub: 0.6 } })
      gsap.from('.bigname', { yPercent: 60, ease: 'none', scrollTrigger: { trigger: root.current, start: 'bottom bottom+=40%', end: 'bottom bottom', scrub: 0.4 } })
    })
  }, { scope: root })

  // No server behind this form: it writes the email, the visitor's own mail app sends it.
  const submit = (e) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const body = `Hi Miru,\n\n${f.get('message')}\n\n${f.get('name')}\n${f.get('email')}`
    window.location.href = `mailto:${links.email}?subject=${encodeURIComponent(`${f.get('topic')}, from ${f.get('name')}`)}&body=${encodeURIComponent(body)}`
    setState('Your mail app should open with this written out. Press send there.')
  }
  const copy = () => navigator.clipboard.writeText(links.email).then(() => {
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }, () => setState(`Copying was blocked. The address is ${links.email}`))

  return (
    <section className="contact" id="contact" ref={root}>
      <div className="contact-main">
        <div className="contact-lead">
          <Elastic className="title" text="Let's build something" />
          <p>I'm always open to new opportunities and collaborations. Drop a message and let's turn your idea into reality.</p>
          <button className="mail" onClick={copy} aria-label={`Copy email address ${links.email}`}>
            <span>{links.email}</span><b aria-live="polite">{copied ? 'Copied' : 'Copy'}</b>
          </button>
          <nav aria-label="Elsewhere">
            <a href={links.github} target="_blank" rel="noopener noreferrer">GitHub</a>
            <a href={links.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          </nav>
        </div>
        <form className="letter" onSubmit={submit}>
          <fieldset>
            <legend>What's it about?</legend>
            {topics.map((t, i) => <label key={t}><input type="radio" name="topic" value={t} defaultChecked={i === 0} /><span>{t}</span></label>)}
          </fieldset>
          <div className="field"><input id="c-name" name="name" required placeholder=" " autoComplete="name" /><label htmlFor="c-name">Your name</label></div>
          <div className="field"><input id="c-email" name="email" type="email" required placeholder=" " autoComplete="email" /><label htmlFor="c-email">Your email</label></div>
          <div className="field"><textarea id="c-msg" name="message" required rows={4} placeholder=" " data-lenis-prevent /><label htmlFor="c-msg">Your message</label></div>
          <button className="btn" type="submit">Write the email</button>
          <p aria-live="polite">{state}</p>
        </form>
      </div>
      <footer>
        <p>© {new Date().getFullYear()} D Mirudull</p>
        <p>Built with intention in Chennai, India</p>
        <a href="#top">Back to top</a>
      </footer>
      <BigName />
    </section>
  )
}
