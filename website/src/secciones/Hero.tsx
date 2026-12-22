import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowDown } from 'lucide-react'
import { proyectos } from '../config/portafolio'
import { medio } from '../config/sitio'
import { conexionLenta, reducido } from '../lib/movimiento'
import { Boton, useAcciones } from '../ui/piezas'

const PASO = 16 // grados entre tarjetas
const ORDEN = ['un-libro-un-viaje', 'de-mensajes-a-clientes', 'del-plano-a-la-casa', 'lo-que-hay-dentro', 'cerebro-dormir', 'por-dentro-de-un-reductor', 'una-hoja-un-cafe', 'autos-mas-rapidos', 'la-idea-que-despega', 'una-sala-tres-propuestas', 'relampago', 'carita-de-perro', 'anatomia-molar', 'sumar-del-1-al-10', 'family-fighters', 'luma', 'respiracion-bucal', 'tu-mejor-ano', 'por-que-sentimos-miedo']
const grados = (i: number, n: number, giro: number) => { const v = n * PASO; return ((((i * PASO + giro + v / 2) % v) + v) % v) - v / 2 }
const lugar = (a: number) => `rotateY(${(-a).toFixed(2)}deg) translateZ(calc(var(--radio) * -1))`

/** El visitante está dentro de un cilindro de videos verticales: los laterales quedan cerca, el centro se aleja. */
function Cilindro() {
  const { abrirProyecto } = useAcciones()
  const lista = useMemo(() => ORDEN.flatMap((id) => proyectos.find((p) => p.id === id) ?? []).slice(0, 12), [])
  const escena = useRef<HTMLDivElement>(null), tarjetas = useRef<(HTMLDivElement | null)[]>([])
  const [videos, setVideos] = useState(false)
  const arrastre = useRef(0)

  useEffect(() => {
    const raiz = escena.current!
    const quieto = reducido()
    let giro = 0, vel = 0, prevY = scrollY, activo = true, raf = 0, antes = performance.now(), px = 0, inclina = 0, sostener = false, ultX = 0
    const chico = innerWidth < 768
    const limite = conexionLenta() ? 0 : chico ? 10 : 46
    const pintar = () => {
      tarjetas.current.forEach((el, i) => {
        if (!el) return
        const a = grados(i, lista.length, giro)
        el.style.transform = lugar(a)
        el.style.visibility = Math.abs(a) > 74 ? 'hidden' : 'visible'
        const v = el.querySelector('video')
        if (v) { if (activo && Math.abs(a) < limite) { if (v.paused) v.play().catch(() => {}) } else if (!v.paused) v.pause() }
      })
    }
    const cuadro = (t: number) => {
      const dt = Math.min(50, t - antes) / 1000; antes = t
      const dy = scrollY - prevY; prevY = scrollY
      vel += dy * 0.06; vel *= Math.exp(-3.2 * dt)
      if (!sostener) giro += (-3.1 + vel * -3) * dt
      inclina += (px - inclina) * Math.min(1, dt * 4)
      raiz.style.setProperty('--inclina', `${inclina.toFixed(2)}deg`)
      pintar()
      raf = activo ? requestAnimationFrame(cuadro) : 0
    }
    const cursor = (e: PointerEvent) => { if (e.pointerType === 'mouse') px = (e.clientX / innerWidth - 0.5) * -5 }
    const baja = (e: PointerEvent) => { sostener = true; ultX = e.clientX; arrastre.current = 0 }
    const mueve = (e: PointerEvent) => { if (!sostener) return; const d = e.clientX - ultX; ultX = e.clientX; arrastre.current += Math.abs(d); giro += d * 0.075; vel = -d * 0.5; if (quieto) pintar() }
    const sube = () => { sostener = false }
    raiz.addEventListener('pointerdown', baja); addEventListener('pointermove', mueve); addEventListener('pointerup', sube); addEventListener('pointercancel', sube)
    const o = new IntersectionObserver(([e]) => {
      activo = e.isIntersecting
      if (activo && !raf && !quieto) { antes = performance.now(); prevY = scrollY; raf = requestAnimationFrame(cuadro) }
      if (!activo) pintar()
    })
    let espera = 0
    if (!quieto) {
      addEventListener('pointermove', cursor); o.observe(raiz)
      if (limite) { const listo = () => { espera = window.setTimeout(() => setVideos(true), chico ? 1800 : 500) }; if (document.readyState === 'complete') listo(); else addEventListener('load', listo, { once: true }) }
    }
    return () => {
      cancelAnimationFrame(raf); clearTimeout(espera); o.disconnect(); removeEventListener('pointermove', cursor)
      raiz.removeEventListener('pointerdown', baja); removeEventListener('pointermove', mueve); removeEventListener('pointerup', sube); removeEventListener('pointercancel', sube)
    }
  }, [lista])

  return (
    <div ref={escena} className="cilindro" aria-hidden="true">
      <div className="cilindro-giro">
        {lista.map((p, i) => {
          const a = grados(i, lista.length, 0)
          return (
            <div key={p.id} ref={(el) => { tarjetas.current[i] = el }} className="cilindro-tarjeta" style={{ transform: lugar(a), visibility: Math.abs(a) > 74 ? 'hidden' : 'visible' }}
              onClick={() => { if (arrastre.current < 8) abrirProyecto(p.id) }}>
              <img src={medio(`p/${p.id}/inicio.webp`)} alt="" width={360} height={640} draggable={false} decoding="async" loading={Math.abs(a) > 50 ? 'lazy' : 'eager'} />
              {videos && <video src={medio(`p/${p.id}/previa.mp4`)} muted loop playsInline preload="none" tabIndex={-1} />}
            </div>
          )
        })}
      </div>
    </div>
  )
}

const P = ({ children, i, c = '' }: { children: string; i: number; c?: string }) => <span className="palabra"><span className={c} style={{ animationDelay: `${i * 70}ms` }}>{children}</span></span>

export function Hero() {
  const { cotizar } = useAcciones()
  return (
    <section id="inicio" className="hero">
      <div className="marco relative z-10 w-full">
        <p className="mb-4 text-[13px] font-semibold tracking-[.08em] text-gris lg:mb-6">CREATIVE VIDEO STUDIO</p>
        <div className="lg:flex lg:items-end lg:justify-between lg:gap-10">
          <h1 className="titular-hero">
            <span className="block"><P i={0}>TÚ</P> <P i={1}>GRABAS.</P></span>{' '}
            <span className="sm:block"><span className="max-sm:block"><P i={2}>NOSOTROS</P></span> <P i={3}>HACEMOS</P></span>{' '}
            <span className="sm:block"><P i={4}>QUE</P> <span className="max-sm:block"><P i={5} c="text-lima">DESTAQUES.</P></span></span>
          </h1>
          <div className="mt-6 max-w-[34rem] lg:mt-0 lg:max-w-[21rem] lg:pb-3">
            <p className="text-[17px] leading-relaxed text-white/85">Edición profesional, motion graphics y animaciones que transforman tus ideas en contenido extraordinario.</p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row lg:flex-col">
              <Boton onClick={() => cotizar()}>COTIZAR MIS VIDEOS</Boton>
              <Boton tono="linea" flecha={false} href="#trabajo">VER PORTAFOLIO</Boton>
            </div>
          </div>
        </div>
      </div>
      <Cilindro />
      <a href="#showreel" className="baja" aria-label="Seguir hacia el showreel"><ArrowDown size={20} /></a>
    </section>
  )
}
