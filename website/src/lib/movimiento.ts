import { useEffect, useRef, type RefObject } from 'react'

export const reducido = () => matchMedia('(prefers-reduced-motion: reduce)').matches
export const tactil = () => matchMedia('(hover: none), (pointer: coarse)').matches
type Red = { saveData?: boolean; effectiveType?: string }
export const conexionLenta = () => {
  const c = (navigator as Navigator & { connection?: Red }).connection
  return Boolean(c?.saveData || (c?.effectiveType && /2g|3g/.test(c.effectiveType)))
}
export const enReposo = (fn: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 2500 }) : setTimeout(fn, 400))

let carga: Promise<{ gsap: typeof import('gsap').gsap; ScrollTrigger: typeof import('gsap/ScrollTrigger').ScrollTrigger }> | null = null
/** GSAP se descarga después de pintar la página: nunca bloquea el primer render. */
export function motor() {
  carga ??= Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([g, s]) => {
    g.gsap.registerPlugin(s.ScrollTrigger)
    return { gsap: g.gsap, ScrollTrigger: s.ScrollTrigger }
  })
  return carga
}

type Escena = (g: Awaited<ReturnType<typeof motor>>, raiz: HTMLElement) => void | (() => void)
export function useEscena<T extends HTMLElement>(escena: Escena): RefObject<T | null> {
  const ref = useRef<T>(null)
  useEffect(() => {
    if (reducido() || !ref.current) return
    let ctx: { revert: () => void } | null = null, vivo = true
    const raiz = ref.current
    enReposo(() => { if (vivo) void motor().then((m) => { if (vivo) ctx = m.gsap.context(() => escena(m, raiz), raiz) }) })
    return () => { vivo = false; ctx?.revert() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return ref
}

/** Entrada por corte: el bloque sube detrás de una máscara. Solo actúa en lo que todavía está debajo del viewport. */
export function revelar({ gsap }: Awaited<ReturnType<typeof motor>>, raiz: HTMLElement) {
  raiz.querySelectorAll<HTMLElement>('[data-corte]').forEach((el) => {
    if (el.getBoundingClientRect().top < innerHeight) return
    gsap.from(el.children.length && el.dataset.corte === 'hijos' ? el.children : el, {
      y: 46, clipPath: 'inset(0 0 100% 0)', duration: 0.95, ease: 'expo.out', stagger: 0.07, clearProps: 'clipPath,transform',
      scrollTrigger: { trigger: el, start: 'top 88%' },
    })
  })
}

/** Reproduce un elemento de video solo mientras está en pantalla. */
export function useVisible(ref: RefObject<HTMLElement | null>, cb: (v: boolean) => void, umbral = 0.35) {
  const fn = useRef(cb); fn.current = cb
  useEffect(() => {
    if (!ref.current) return
    const o = new IntersectionObserver(([e]) => fn.current(e.isIntersecting), { threshold: umbral })
    o.observe(ref.current); return () => o.disconnect()
  }, [ref, umbral])
}
