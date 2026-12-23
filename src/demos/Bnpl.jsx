import { useState } from 'react'

const inr = (n) => `₹${n.toLocaleString('en-IN')}`
const sig = (x) => 1 / (1 + Math.exp(-x))

/* Toy stand-in for the real pipeline: same three stages, hand-picked weights. */
function decide({ amount, income, late, device }) {
  const share = amount / income
  const odd = Math.min(1, 0.12 + (device ? 0.38 : 0) + share * 0.42)
  if (odd > 0.72) return { stage: 0, verdict: 'Stopped', why: 'This looks unlike other applications, so it never reaches the credit models.', facts: [] }
  const pre = sig(2.6 - late * 0.85 - share * 2.2)
  if (pre < 0.2) return { stage: 1, verdict: 'Declined', why: 'Clear enough for the quick model to answer alone.', facts: [] }
  const facts = [
    ['Order against income', 1.5 - share * 3.4],
    ['Late payments', late === 0 ? 1.1 : -late * 0.62],
    ['Device', device ? -0.7 : 0.35],
  ]
  const p = sig(facts.reduce((s, f) => s + f[1], 0) * 0.9)
  return { stage: 2, verdict: p > 0.5 ? 'Approved' : 'Declined', why: `Chance of repaying on time: ${Math.round(p * 100)}%`, facts }
}

export default function Bnpl() {
  const [v, setV] = useState({ amount: 8000, income: 42000, late: 0, device: false })
  const set = (k) => (e) => setV({ ...v, [k]: k === 'device' ? e.target.checked : Number(e.target.value) })
  const r = decide(v)
  const good = r.verdict === 'Approved'
  const range = (k, label, text, min, max, step) => (
    <label className="d-range">
      <span>{label}<b>{text}</b></span>
      <input type="range" min={min} max={max} step={step} value={v[k]} onChange={set(k)} style={{ '--at': `${((v[k] - min) / (max - min)) * 100}%` }} />
    </label>
  )
  return (
    <div className="demo bnpl">
      <div className="bnpl-in">
        {range('amount', 'Order', inr(v.amount), 1000, 60000, 1000)}
        {range('income', 'Monthly income', inr(v.income), 12000, 150000, 2000)}
        {range('late', 'Late payments', v.late, 0, 6, 1)}
        <label className="d-switch"><input type="checkbox" checked={v.device} onChange={set('device')} /><i />New device</label>
      </div>
      <ol className="bnpl-rail" style={{ '--stage': r.stage }}>
        {['Fraud gate', 'Pre-check', 'Decision'].map((s, i) => <li key={s} className={i < r.stage ? 'ok' : i === r.stage ? (good ? 'yes' : 'no') : ''}>{s}</li>)}
      </ol>
      <div className={`bnpl-out ${good ? 'yes' : 'no'}`} aria-live="polite">
        <strong key={r.verdict}>{r.verdict}</strong>
        <p>{r.why}</p>
        <ul>
          {r.facts.map(([n, x]) => (
            <li key={n}><span>{n}</span><i><b className={x < 0 ? 'neg' : ''} style={{ width: `${Math.min(50, Math.abs(x) * 18)}%` }} /></i></li>
          ))}
        </ul>
      </div>
    </div>
  )
}
