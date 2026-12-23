import { useEffect, useRef } from 'react'
import { reduced } from '../lib/motion'

/* Headline whose letters grow wider and heavier as the pointer comes near.
   They also ripple once when the headline first scrolls into view. */
export default function Elastic({ text, as: Tag = 'h2', className = '' }) {
  const ref = useRef(null)

  useEffect(() => {
    if (reduced()) return
    const el = ref.current
    const chars = [...el.querySelectorAll('.w > span')]
    const now = chars.map(() => 0)
    let raf = 0
    let mouse = null
    let wave = -1
    let waved = false

    const frame = () => {
      raf = 0
      const size = parseFloat(getComputedStyle(el).fontSize)
      const boxes = chars.map((c) => c.getBoundingClientRect())
      let busy = false
      if (wave >= 0) {
        wave += 0.022
        busy = true
        if (wave > 1.4) wave = -1
      }
      chars.forEach((c, i) => {
        const b = boxes[i]
        let to = 0
        if (mouse) {
          const d = Math.hypot(mouse[0] - b.left - b.width / 2, mouse[1] - b.top - b.height / 2)
          to = Math.max(0, 1 - d / (size * 1.5))
        }
        if (wave >= 0) to = Math.max(to, 1 - Math.abs(i / chars.length - wave) * 3.2)
        now[i] += (to - now[i]) * 0.16
        if (Math.abs(to - now[i]) > 0.004) busy = true
        c.style.fontStretch = `${(88 + now[i] * 37).toFixed(1)}%`
        c.style.fontWeight = Math.round(600 + now[i] * 300)
      })
      if (busy) wake()
    }
    const wake = () => { raf ||= requestAnimationFrame(frame) }
    const move = (e) => {
      if (e.pointerType !== 'mouse') return
      mouse = [e.clientX, e.clientY]
      wake()
    }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        window.addEventListener('pointermove', move, { passive: true })
        if (!waved) {
          waved = true
          wave = 0
          wake()
        }
      } else window.removeEventListener('pointermove', move)
    }, { threshold: 0.4 })
    io.observe(el)
    return () => {
      io.disconnect()
      window.removeEventListener('pointermove', move)
      cancelAnimationFrame(raf)
    }
  }, [text])

  return (
    <Tag className={className}>
      <span className="sr">{text}</span>
      <span className="elastic" ref={ref} aria-hidden="true">
        {text.split(' ').map((w, i) => (
          <span key={i}>{i > 0 && ' '}<span className="w">{[...w].map((c, j) => <span key={j}>{c}</span>)}</span></span>
        ))}
      </span>
    </Tag>
  )
}
