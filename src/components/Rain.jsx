import { useEffect, useRef } from 'react'

const INKS = ['#FF4A1C', '#2B45FF', '#CDF451', '#FF9FCB', '#C8B5FF']

export default function Rain({ onDone }) {
  const ref = useRef(null)
  useEffect(() => {
    const cv = ref.current
    const ctx = cv.getContext('2d')
    cv.width = window.innerWidth
    cv.height = window.innerHeight
    ctx.lineCap = 'round'
    const drops = Array.from({ length: 170 }, (_, i) => ({ x: Math.random() * cv.width, y: -Math.random() * cv.height * 2, v: 12 + Math.random() * 18, w: 3 + Math.random() * 9, ink: INKS[i % 5] }))
    const t0 = performance.now()
    let raf
    const draw = (t) => {
      const age = t - t0
      ctx.clearRect(0, 0, cv.width, cv.height)
      for (const d of drops) {
        d.y += d.v
        if (d.y > cv.height + 120 && age < 3200) d.y = -120
        ctx.strokeStyle = d.ink
        ctx.lineWidth = d.w
        ctx.beginPath()
        ctx.moveTo(d.x, d.y)
        ctx.lineTo(d.x, d.y - d.v * 4)
        ctx.stroke()
      }
      if (age < 4800) raf = requestAnimationFrame(draw)
      else onDone()
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [onDone])
  return <canvas ref={ref} aria-hidden="true" style={{ position: 'fixed', inset: 0, zIndex: 700, pointerEvents: 'none' }} />
}
