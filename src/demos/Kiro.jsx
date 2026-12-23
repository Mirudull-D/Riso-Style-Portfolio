import { useEffect, useState } from 'react'

const orders = [
  { id: 'ta', say: 'Anna, 2 kg arisi, 1 litre ennai anuppunga', tab: 'Tamil', items: [['Rice', 2, 64], ['Oil', 1, 158]], reply: 'Sari! Bill ready.' },
  { id: 'hi', say: 'Bhaiya, 3 kilo cheeni aur 2 packet chai bhej do', tab: 'Hindi', items: [['Sugar', 3, 46], ['Tea', 2, 120]], reply: 'Ho gaya! Bill taiyaar hai.' },
  { id: 'en', voice: true, say: 'Five kilos of rice and one tea, please', tab: 'Voice note', items: [['Rice', 5, 64], ['Tea', 1, 120]], reply: 'Got it. Here is your bill.' },
]
const inr = (n) => `₹${n.toFixed(2)}`

export default function Kiro() {
  const [pick, setPick] = useState(0)
  const [step, setStep] = useState(3) // 0 sent, 1 typing, 2 replied, 3 billed, 4 paid
  const o = orders[pick]

  useEffect(() => {
    if (step >= 3) return
    const t = setTimeout(() => setStep(step + 1), [650, 1100, 450][step])
    return () => clearTimeout(t)
  }, [step])

  const sub = o.items.reduce((s, [, q, p]) => s + q * p, 0)
  const tax = sub * 0.05
  return (
    <div className="demo kiro">
      <div className="d-tabs" role="group" aria-label="Pick a message">
        {orders.map((x, i) => <button key={x.id} aria-pressed={i === pick} onClick={() => { setPick(i); setStep(0) }}>{x.tab}</button>)}
      </div>
      <div className="kiro-body">
        <div className="kiro-chat" aria-live="polite">
          <p key={`${pick}m`} className="me">
            {o.voice && <span className="wave" aria-hidden="true">{Array.from({ length: 22 }, (_, i) => <i key={i} style={{ height: `${25 + Math.abs(Math.sin(i * 1.7) * 75)}%`, animationDelay: `${i * 45}ms` }} />)}</span>}
            {o.say}
          </p>
          {step === 1 && <p className="typing" aria-label="Kiro is typing"><i /><i /><i /></p>}
          {step >= 2 && <p>{o.reply}</p>}
          {step >= 4 && <p>Payment received. Added to your sheet.</p>}
        </div>
        <div className={`kiro-bill ${step >= 3 ? 'in' : ''} ${step >= 4 ? 'paid' : ''}`} inert={step < 3}>
          <h3>GST invoice</h3>
          <ul>
            {o.items.map(([n, q, p]) => <li key={n}><span>{n} × {q}</span><span>{inr(q * p)}</span></li>)}
            <li className="soft"><span>CGST 2.5%</span><span>{inr(tax / 2)}</span></li>
            <li className="soft"><span>SGST 2.5%</span><span>{inr(tax / 2)}</span></li>
            <li className="sum"><span>Total</span><span>{inr(sub + tax)}</span></li>
          </ul>
          <button className="btn" disabled={step >= 4} onClick={() => setStep(4)}>{step >= 4 ? 'Paid' : 'Pay'}</button>
        </div>
      </div>
    </div>
  )
}
