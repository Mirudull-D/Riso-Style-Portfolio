import { useEffect, useRef, useState } from 'react'

const PENS = [['Orange', '#FF4A1C'], ['Blue', '#2B45FF'], ['Black', '#0C0C0E']]

/* A dot-grid page anyone can draw on. Strokes get thinner as the hand speeds up. */
export default function Notebook() {
  const ref = useRef(null)
  const pen = useRef(null)
  const [ink, setInk] = useState(0)
  const [used, setUsed] = useState(false)

  useEffect(() => {
    const cv = ref.current
    const ro = new ResizeObserver(() => {
      const d = Math.min(window.devicePixelRatio || 1, 2)
      const w = Math.round(cv.clientWidth * d)
      const h = Math.round(cv.clientHeight * d)
      if (cv.width === w && cv.height === h) return
      const old = document.createElement('canvas')
      old.width = cv.width
      old.height = cv.height
      if (cv.width && cv.height) old.getContext('2d').drawImage(cv, 0, 0)
      cv.width = w
      cv.height = h
      if (old.width && old.height) cv.getContext('2d').drawImage(old, 0, 0)
    })
    ro.observe(cv)
    return () => ro.disconnect()
  }, [])

  const at = (e) => {
    const b = ref.current.getBoundingClientRect()
    return [((e.clientX - b.left) / b.width) * ref.current.width, ((e.clientY - b.top) / b.height) * ref.current.height]
  }
  const down = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    pen.current = { p: at(e), w: 9 }
    setUsed(true)
  }
  const move = (e) => {
    if (!pen.current) return
    const c = ref.current.getContext('2d')
    c.strokeStyle = PENS[ink][1]
    c.lineCap = 'round'
    const points = e.nativeEvent.getCoalescedEvents?.() ?? []
    for (const ev of points.length ? points : [e]) {
      const q = at(ev)
      const { p } = pen.current
      const w = pen.current.w + (Math.max(3, 13 - Math.hypot(q[0] - p[0], q[1] - p[1]) * 0.35) - pen.current.w) * 0.25
      c.lineWidth = w
      c.beginPath()
      c.moveTo(...p)
      c.lineTo(...q)
      c.stroke()
      pen.current = { p: q, w }
    }
  }
  const up = () => { pen.current = null }

  return (
    <div className="tile book">
      <canvas ref={ref} aria-label="Dot-grid page you can draw on" role="img" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
      {!used && <p className="book-hint">My notebook. Draw something.</p>}
      <div className="book-pens">
        {PENS.map(([n, c], i) => <button key={n} aria-label={`${n} pen`} aria-pressed={i === ink} style={{ '--pen': c }} onClick={() => setInk(i)} />)}
        <button className="book-clear" disabled={!used} onClick={() => { ref.current.getContext('2d').clearRect(0, 0, ref.current.width, ref.current.height); setUsed(false) }}>Clear</button>
      </div>
    </div>
  )
}
