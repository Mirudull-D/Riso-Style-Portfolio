import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger, useGSAP)

export const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
export const MOTION_OK = '(prefers-reduced-motion: no-preference)'

let lenis = null
export function startScroll() {
  if (reduced()) return () => {}
  lenis = new Lenis({ lerp: 0.12 })
  lenis.on('scroll', ScrollTrigger.update)
  const tick = (t) => lenis?.raf(t * 1000)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
  return () => {
    gsap.ticker.remove(tick)
    lenis?.destroy()
    lenis = null
  }
}
export const pauseScroll = () => lenis?.stop()
export const resumeScroll = () => lenis?.start()

export function scrollToY(y, immediate = false) {
  if (lenis) {
    lenis.resize()
    lenis.scrollTo(y, { immediate, force: true, duration: 1.1 })
  } else window.scrollTo(0, y)
}
export function scrollToId(id, immediate = false) {
  const el = document.getElementById(id)
  if (!el) return
  // Pinned sections sit inside a spacer, so measure that instead.
  const box = el.closest('.pin-spacer') || el
  scrollToY(id === 'top' ? 0 : box.getBoundingClientRect().top + window.scrollY, immediate)
}

export { gsap, ScrollTrigger, useGSAP }
