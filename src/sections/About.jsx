import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react'
import Elastic from '../components/Elastic'
import Notebook from '../components/Notebook'
import { about, links } from '../data/content'
import { useDark } from '../lib/store'
import { MOTION_OK, gsap, useGSAP } from '../lib/motion'
import './About.css'

const Calendar = lazy(() => import('react-github-calendar').then((m) => ({ default: m.GitHubCalendar })))

class Guard extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}

/* As many recent weeks as fit: about four months on a phone, the whole year on a desktop. */
function Graph() {
  const box = useRef(null)
  const dark = useDark()
  const [width, setWidth] = useState(0)
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setWidth(Math.floor(e.contentRect.width)))
    ro.observe(box.current)
    return () => ro.disconnect()
  }, [])

  const phone = width < 560
  const weeks = phone ? 17 : Math.min(53, Math.floor((width + 4) / 19))
  const size = phone ? Math.floor((width + 4) / weeks) - 4 : 15
  const recent = (days) => {
    if (weeks >= 53 || !days.length) return days
    const last = new Date(`${days.at(-1).date}T00:00:00Z`).getUTCDay() // weeks start on Sunday
    return days.slice(-((weeks - 1) * 7 + last + 1))
  }
  const total = weeks >= 53 ? '{{count}} contributions in the last year' : `{{count}} contributions in the last ${Math.round(weeks / 4.35)} months`
  return (
    <div className="graph-x" ref={box}>
      {width > 0 && (
        <Calendar username="Mirudull-D" colorScheme={dark ? 'dark' : 'light'} transformData={recent} labels={{ totalCount: total }} blockSize={size} blockMargin={4} blockRadius={5} fontSize={14} showColorLegend={!phone} errorMessage="The graph did not load. Try again in a minute."
          theme={{ light: ['#E6E6E3', '#C8D0FF', '#8F9DFF', '#5468FF', '#2B45FF'], dark: ['#2A2A30', '#4C5B22', '#7A9430', '#A7CB40', '#CDF451'] }} />
      )}
    </div>
  )
}

function Clock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])
  const time = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(now)
  const hour = Number(time.slice(0, 2))
  const note = hour < 1 || hour >= 22 ? 'Dosa hunt starts soon' : hour < 4 ? 'Probably out for dosa' : hour < 8 ? 'Probably asleep' : 'Probably building'
  return (
    <div className="tile clock" data-tone="orange">
      <p>Chennai, right now</p>
      <time>{time.slice(0, 5)}<small>{time.slice(5)}</small></time>
      <p>{note}</p>
    </div>
  )
}

export default function About() {
  const root = useRef(null)

  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      gsap.fromTo('.lead span', { opacity: 0.14 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: '.lead', start: 'top 82%', end: 'bottom 52%', scrub: 0.4 } })
      gsap.from('.tile', { y: 90, scale: 0.94, stagger: 0.07, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.tiles', start: 'top 86%' } })
    })
  }, { scope: root })

  const fallback = <p>The graph did not load. <a href={links.github} target="_blank" rel="noopener noreferrer">See it on GitHub</a></p>
  return (
    <section className="about" id="about" ref={root}>
      <Elastic className="title" text="I build things" />
      <p className="lead">{about.statement.split(' ').map((w, i) => <span key={i}>{w} </span>)}</p>
      <div className="tiles">
        <div className="tile story">{about.body.map((b) => <p key={b}>{b}</p>)}</div>
        <Clock />
        <Notebook />
        {about.stats.map(([n, l], i) => <div key={l} className="tile stat" data-tone={i ? 'pink' : 'lilac'}><b>{n}</b><p>{l}</p></div>)}
        <div className="tile graph">
          <h3>Lately on GitHub</h3>
          <Guard fallback={fallback}>
            <Suspense fallback={<p>Loading the graph</p>}>
              <Graph />
            </Suspense>
          </Guard>
        </div>
      </div>
    </section>
  )
}
