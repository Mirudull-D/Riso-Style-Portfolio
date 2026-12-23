import { useEffect, useRef } from 'react'
import { BALLS, createGlass } from '../lib/glass'
import { isDark, subscribeTheme } from '../lib/store'
import { gsap, reduced } from '../lib/motion'
import './Hero.css'

/* The headline is painted on a hidden 2D canvas and shown through the glass shader. */
function paint(cv, w, h, dpr) {
  cv.width = Math.round(w * dpr)
  cv.height = Math.round(h * dpr)
  const c = cv.getContext('2d')
  const dark = isDark()
  c.setTransform(dpr, 0, 0, dpr, 0, 0)
  c.fillStyle = dark ? '#0C0C0E' : '#F1F1EF'
  c.fillRect(0, 0, w, h)
  const pad = Math.min(56, Math.max(18, w * 0.034))
  const tall = w / h < 0.8
  const face = (s) => `800 ${tall ? 'condensed' : 'expanded'} ${s}px "Mona Sans", "Segoe UI", sans-serif`
  c.letterSpacing = '0px'
  c.font = face(100)
  const unit = c.measureText('builds').width / 100 + 0.2
  const size = Math.max(40, Math.min((w - pad * 2) / unit, (h - (tall ? 330 : 210)) / 1.62))
  c.font = face(size)
  c.fillStyle = dark ? '#F1F1EF' : '#0C0C0E'
  c.textBaseline = 'alphabetic'
  const base = tall ? h - 225 : h - 118
  c.fillText('Miru', pad - size * 0.07, base - size * 0.84)
  c.fillText('builds', pad - size * 0.05, base)
  c.fillStyle = '#FF4A1C'
  c.beginPath()
  c.arc(pad + (unit - 0.095) * size, base - size * 0.1, size * 0.105, 0, 7)
  c.fill()
}

const SEEDS = [
  // orbit x, orbit y, speed, phase, radius
  [0, 0, 0, 0, 0.33],
  [0.42, 0.34, 0.31, 0.4, 0.3],
  [0.55, 0.3, 0.23, 2.2, 0.2],
  [0.34, 0.5, 0.27, 3.9, 0.24],
  [0.66, 0.42, 0.19, 5.1, 0.13],
  [0.5, 0.55, 0.35, 1.3, 0.1],
]

export default function Hero({ started, onReady }) {
  const canvas = useRef(null)
  const root = useRef(null)
  const grow = useRef({ v: 0 })
  const awake = useRef(null) // starts the loop; the glass holds still while the loader covers it

  useEffect(() => {
    const cv = canvas.current
    const box = root.current
    const page = document.createElement('canvas')
    const glass = createGlass(cv)
    const still = reduced()
    let w = 0
    let h = 0
    let quality = Math.min(window.devicePixelRatio || 1, 1.5)
    let raf = 0
    let visible = true
    let last = 0
    let slow = 0
    let time = 4
    let live = true
    let go = false
    const mouse = { x: 0.6, y: 0.1, on: false }
    const pos = SEEDS.map(() => [0.6, 0, 0, 0])
    const out = new Float32Array(BALLS * 4)

    const layout = () => {
      w = box.clientWidth
      h = box.clientHeight
      if (!w || !h) return
      if (!glass) {
        paint(cv, w, h, quality)
        return
      }
      cv.width = Math.round(w * quality)
      cv.height = Math.round(h * quality)
      paint(page, w, h, Math.min(window.devicePixelRatio || 1, 2))
      glass.setPage(page)
      if (still || !go) render(0)
    }

    const render = (dt) => {
      const aspect = w / h
      const tall = aspect < 0.8
      const fit = tall ? 0.46 : Math.min(1, 0.52 + aspect * 0.3)
      const cx = aspect > 0.8 ? aspect * 0.42 : 0.05
      time += dt
      SEEDS.forEach(([ox, oy, sp, ph, r], i) => {
        const p = pos[i]
        const home = i === 0 && mouse.on
        const tx = home ? mouse.x : cx + Math.cos(time * sp * 1.3 + ph) * ox * Math.min(1, aspect)
        const ty = home ? mouse.y : tall ? 0.34 + Math.sin(time * sp + ph * 1.7) * oy * 0.75 : 0.12 + Math.sin(time * sp + ph * 1.7) * oy
        if (still) {
          p[0] = tx
          p[1] = ty
        } else {
          p[2] = (p[2] + (tx - p[0]) * dt * (home ? 34 : 7)) * (home ? 0.86 : 0.95)
          p[3] = (p[3] + (ty - p[1]) * dt * (home ? 34 : 7)) * (home ? 0.86 : 0.95)
          p[0] += p[2] * dt * 6
          p[1] += p[3] * dt * 6
        }
        out.set([p[0], p[1], Math.sin(time * 0.4 + ph) * 0.12, r * fit * (still ? 1 : Math.max(0.001, grow.current.v))], i * 4)
      })
      glass.render(out, time, isDark())
    }

    const frame = (t) => {
      raf = 0
      const gap = t - last
      last = t
      // Drop resolution on slow GPUs rather than dropping frames.
      if (gap > 24 && gap < 200) slow++
      else if (slow > 0) slow -= 0.5
      if (slow > 24 && quality > 0.6) {
        quality *= 0.8
        slow = 0
        cv.width = Math.round(w * quality)
        cv.height = Math.round(h * quality)
      }
      render(Math.min(0.033, gap / 1000))
      if (visible) raf = requestAnimationFrame(frame)
    }

    const toWorld = (e) => {
      const b = cv.getBoundingClientRect()
      return [((e.clientX - b.left - b.width / 2) / b.height) * 2, -((e.clientY - b.top - b.height / 2) / b.height) * 2]
    }
    const move = (e) => {
      ;[mouse.x, mouse.y] = toWorld(e)
      mouse.on = true
    }
    const leave = () => { mouse.on = false }
    const burst = (e) => {
      const [x, y] = toWorld(e)
      pos.forEach((p, i) => {
        if (!i) return
        const d = Math.hypot(p[0] - x, p[1] - y) || 0.1
        p[2] += ((p[0] - x) / d) * 0.7
        p[3] += ((p[1] - y) / d) * 0.7
      })
    }

    const ro = new ResizeObserver(layout)
    const wake = () => {
      if (!go || !visible || raf || !glass || still) return
      last = performance.now()
      raf = requestAnimationFrame(frame)
    }
    awake.current = () => {
      go = true
      wake()
    }
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      wake()
    })
    const lost = (e) => { e.preventDefault(); visible = false }
    const off = subscribeTheme(layout)
    document.fonts.load('800 expanded 80px "Mona Sans"').catch(() => {}).then(() => {
      if (!live) return
      ro.observe(box)
      if (glass) io.observe(box)
      requestAnimationFrame(() => requestAnimationFrame(onReady))
    })
    if (glass && !still) {
      box.addEventListener('pointermove', move, { passive: true })
      box.addEventListener('pointerleave', leave)
      box.addEventListener('pointerdown', burst)
      cv.addEventListener('webglcontextlost', lost)
    }
    return () => {
      live = false
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      off()
      box.removeEventListener('pointermove', move)
      box.removeEventListener('pointerleave', leave)
      box.removeEventListener('pointerdown', burst)
      cv.removeEventListener('webglcontextlost', lost)
    }
  }, [onReady])

  useEffect(() => {
    if (!started) return
    awake.current?.()
    const t = gsap.to(grow.current, { v: 1, duration: 2.2, delay: 0.7, ease: 'elastic.out(1, 0.55)' })
    return () => t.kill()
  }, [started])

  return (
    <section className={`hero ${started ? 'go' : ''}`} id="top" ref={root}>
      <canvas ref={canvas} aria-hidden="true" />
      <h1 className="sr">Miru builds. D Mirudull, full stack developer in Chennai.</h1>
      <div className="hero-foot">
        <p>Systems that think. Interfaces that breathe.</p>
        <p className="hero-role">Full stack developer in Chennai, open to work</p>
        <a className="btn" href="#work">See the work</a>
      </div>
    </section>
  )
}
