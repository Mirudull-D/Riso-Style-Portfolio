import { useRef, useState } from 'react'

const lanes = ['Placed', 'Preparing', 'Ready', 'Completed']
const menu = ['Masala dosa', 'Filter coffee', 'Pongal', 'Idli × 2', 'Parotta', 'Lime soda']

export default function ServeSync() {
  const [orders, setOrders] = useState([
    { id: 41, dish: 'Masala dosa', lane: 2 },
    { id: 42, dish: 'Filter coffee', lane: 1 },
    { id: 43, dish: 'Pongal', lane: 0 },
  ])
  const [log, setLog] = useState([{ k: 0, t: 'Kitchen is open' }])
  const next = useRef(44)
  const key = useRef(1)

  const say = (t, bad) => {
    const k = key.current++
    setLog((l) => [{ k, t, bad }, ...l].slice(0, 4))
  }
  const place = () => {
    const id = next.current++
    const dish = menu[id % menu.length]
    setOrders((o) => [...o.filter((x) => x.lane < 3 || x.id > id - 5), { id, dish, lane: 0 }])
    say(`Order ${id} saved: customer, items and total together`)
  }
  const push = (o) => {
    if (o.lane === 3) return
    setOrders((all) => all.map((x) => (x.id === o.id ? { ...x, lane: x.lane + 1 } : x)))
    say(`Order ${o.id}: ${lanes[o.lane]} → ${lanes[o.lane + 1]}`)
  }
  const fail = () => say(`Order ${next.current}: an item failed, everything rolled back`, true)

  return (
    <div className="demo serve">
      <div className="serve-lanes">
        {lanes.map((l, i) => (
          <div key={l}>
            <h3>{l}</h3>
            {orders.filter((o) => o.lane === i).map((o) => (
              <button key={`${o.id}-${i}`} className="ticket" disabled={i === 3} onClick={() => push(o)} aria-label={`Order ${o.id}, ${o.dish}, ${l}${i < 3 ? `. Move to ${lanes[i + 1]}` : ''}`}>
                <b>{o.id}</b>{o.dish}
              </button>
            ))}
          </div>
        ))}
      </div>
      <div className="serve-foot">
        <div>
          <button className="btn" onClick={place}>Place an order</button>
          <button className="btn ghost" onClick={fail}>Break one</button>
        </div>
        <ul aria-live="polite">{log.map((l) => <li key={l.k} className={l.bad ? 'bad' : ''}>{l.t}</li>)}</ul>
      </div>
    </div>
  )
}
