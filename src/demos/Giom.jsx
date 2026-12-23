import { useRef, useState } from 'react'

const goods = [
  { name: 'Halo lamp', price: 1890, tone: 'lime', art: <><path d="M60 178h80" /><path d="M100 178V96" /><path d="M52 96a48 48 0 0 1 96 0z" fill="var(--orange)" /></> },
  { name: 'Morning mug', price: 420, tone: 'blue', art: <><path d="M136 84h14a24 24 0 0 1 0 52h-14" /><path d="M56 66h80v78a22 22 0 0 1-22 22H78a22 22 0 0 1-22-22z" fill="var(--pink)" /></> },
  { name: 'Low stool', price: 2350, tone: 'lilac', art: <><path d="m70 96-16 84M130 96l16 84M100 96v72" /><rect x="42" y="74" width="116" height="26" rx="13" fill="var(--lime)" /></> },
  { name: 'Desk speaker', price: 3100, tone: 'orange', art: <><rect x="54" y="40" width="92" height="138" rx="20" fill="var(--lilac)" /><circle cx="100" cy="126" r="30" fill="#FFF" /><circle cx="100" cy="126" r="9" fill="#0C0C0E" /><circle cx="100" cy="70" r="12" fill="#FFF" /></> },
  { name: 'Bud vase', price: 760, tone: 'pink', art: <><path d="M100 92V44" /><circle cx="100" cy="38" r="18" fill="var(--orange)" /><path d="M88 90h24v18a38 38 0 1 1-24 0z" fill="var(--blue)" /></> },
]
const inr = (n) => `₹${n.toLocaleString('en-IN')}`

export default function Giom() {
  const [at, setAt] = useState(0)
  const [cart, setCart] = useState([])
  const [view, setView] = useState('shop') // shop, cart, done
  const [exit, setExit] = useState(0)
  const card = useRef(null)
  const drag = useRef(null)

  const choose = (keep) => {
    if (exit) return
    setExit(keep ? 1 : -1)
    card.current.style.transform = ''
    setTimeout(() => {
      if (keep) setCart((c) => (c.includes(at % goods.length) ? c : [...c, at % goods.length]))
      setAt((a) => a + 1)
      setExit(0)
    }, 300)
  }
  const down = (e) => {
    if (exit) return
    drag.current = { x: e.clientX, dx: 0 }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const move = (e) => {
    if (!drag.current) return
    const dx = (drag.current.dx = e.clientX - drag.current.x)
    card.current.style.transition = 'none'
    card.current.style.transform = `translateX(${dx}px) rotate(${dx / 14}deg)`
  }
  const up = () => {
    if (!drag.current) return
    const { dx } = drag.current
    drag.current = null
    card.current.style.transition = ''
    if (Math.abs(dx) > 70) choose(dx > 0)
    else card.current.style.transform = ''
  }

  const total = cart.reduce((s, i) => s + goods[i].price, 0)
  return (
    <div className="demo phone">
      <div className="phone-bar">
        <b>{{ shop: 'Discover', cart: 'Your cart', done: 'Orders' }[view]}</b>
        {view === 'shop' && <button onClick={() => setView('cart')}>Cart <span key={cart.length}>{cart.length}</span></button>}
        {view === 'cart' && <button onClick={() => setView('shop')}>Back</button>}
      </div>
      {view === 'shop' && (
        <>
          <div className="deck">
            {[2, 1, 0].map((n) => {
              const g = goods[(at + n) % goods.length]
              return (
                <div key={at + n} ref={n === 0 ? card : null} data-tone={g.tone} aria-hidden={n > 0} className={`good ${n === 0 && exit ? (exit > 0 ? 'keep' : 'skip') : ''}`} style={{ '--n': n }}
                  {...(n === 0 && { onPointerDown: down, onPointerMove: move, onPointerUp: up, onPointerCancel: up })}>
                  <svg viewBox="0 0 200 200" fill="none" stroke="#0C0C0E" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{g.art}</svg>
                  <p><b>{g.name}</b>{inr(g.price)}</p>
                </div>
              )
            })}
          </div>
          <div className="phone-row">
            <button className="btn ghost" onClick={() => choose(false)}>Skip</button>
            <button className="btn" onClick={() => choose(true)}>Keep</button>
          </div>
        </>
      )}
      {view === 'cart' && (
        <div className="phone-view">
          <ul>
            {cart.map((i) => <li key={i}><span>{goods[i].name}</span><span>{inr(goods[i].price)}</span><button onClick={() => setCart(cart.filter((x) => x !== i))} aria-label={`Remove ${goods[i].name}`}>×</button></li>)}
          </ul>
          {!cart.length && <p>Nothing in here yet. Swipe right on something you like.</p>}
          <button className="btn" disabled={!cart.length} onClick={() => setView('done')}>Check out {total > 0 && inr(total)}</button>
        </div>
      )}
      {view === 'done' && (
        <div className="phone-view done">
          <svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" /><path d="m30 52 14 14 28-32" /></svg>
          <h3>Order placed</h3>
          <p>{cart.length} {cart.length === 1 ? 'thing' : 'things'}, {inr(total)}</p>
          <button className="btn ghost" onClick={() => { setCart([]); setView('shop') }}>Shop again</button>
        </div>
      )}
    </div>
  )
}
