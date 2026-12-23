import { useSyncExternalStore } from 'react'

/* Theme: light by default, remembered between visits. */
const subs = new Set()
let dark = false
try { dark = localStorage.getItem('theme') === 'dark' } catch { /* storage blocked */ }
document.documentElement.classList.toggle('dark', dark)

export const isDark = () => dark
export const subscribeTheme = (f) => {
  subs.add(f)
  return () => subs.delete(f)
}
export const useDark = () => useSyncExternalStore(subscribeTheme, isDark)

/** Flip the theme; the new one opens as a circle from (x, y) where the browser supports it. */
export function toggleTheme(x = window.innerWidth / 2, y = 0) {
  const apply = () => {
    dark = !dark
    document.documentElement.classList.toggle('dark', dark)
    try { localStorage.setItem('theme', dark ? 'dark' : 'light') } catch { /* storage blocked */ }
    subs.forEach((f) => f())
  }
  if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return apply()
  const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
  document.startViewTransition(apply).ready.then(() => {
    document.documentElement.animate(
      { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
      { duration: 700, easing: 'cubic-bezier(.7,0,.2,1)', pseudoElement: '::view-transition-new(root)' },
    )
  }).catch(() => {})
}
