import { useEffect, useRef } from 'react'
import { proyectos } from '../config/portafolio'
import { medio } from '../config/sitio'
import molar from '../config/molar.json'
import { conexionLenta, reducido, useEscena, revelar } from '../lib/movimiento'
import { Boton, Previa, useAcciones } from '../ui/piezas'

const ROTULOS: [keyof typeof molar.anclas, string, 'izq' | 'der'][] = [
  ['esmalte', 'Esmalte', 'der'], ['dentina', 'Dentina', 'izq'], ['pulpa', 'Pulpa', 'izq'], ['encia', 'Encía', 'der'], ['hueso', 'Hueso', 'der'], ['nervio', 'Nervio y vasos', 'izq'],
]
const CORTE = molar.inicioCorte
const ABIERTO = CORTE + 33 // cuadro en que el corte anatómico ya está separado

/** El scroll gira el molar, lo abre y enciende los rótulos. Los cuadros y los puntos anatómicos salen del render original. */
function Molar() {
  const pista = useRef<HTMLDivElement>(null), lienzo = useRef<HTMLCanvasElement>(null), caja = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const c = lienzo.current!, ctx = c.getContext('2d')!, quieto = reducido()
    const salto = innerWidth < 768 || conexionLenta() ? 2 : 1
    const imgs: (HTMLImageElement | undefined)[] = []
    let ultimo = -1, raf = 0, objetivo = 0, actual = 0, cargado = false, visible = false
    const ruta = (i: number) => medio(`molar/${String(i).padStart(3, '0')}.webp`)
    const pintar = (f: number) => {
      const i = Math.round(f)
      let im: HTMLImageElement | undefined
      for (let d = 0; d < molar.total && !im; d++) im = [imgs[i - d], imgs[i + d]].find((x) => x?.complete && x.naturalWidth)
      if (!im) return
      ctx.clearRect(0, 0, c.width, c.height); ctx.drawImage(im, 0, 0)
      caja.current!.querySelectorAll<HTMLElement>('[data-rotulo]').forEach((el, n) => {
        const pts = molar.anclas[el.dataset.rotulo as keyof typeof molar.anclas]
        const [x, y] = pts[Math.max(0, Math.min(pts.length - 1, i - CORTE))]
        const on = i >= ABIERTO + n * 4
        el.classList.toggle('es-visible', on)
        el.style.top = `${y * 100}%`
        el.style.setProperty('--x', String((el.dataset.lado === 'izq' ? x : 1 - x) * 100))
      })
    }
    const cargar = () => {
      if (cargado) return; cargado = true
      const indices = quieto ? [molar.total - 1] : Array.from({ length: Math.ceil(molar.total / salto) }, (_, k) => Math.min(molar.total - 1, k * salto))
      // Primero un barrido grueso para que el scroll responda de inmediato; después el detalle.
      ;[...indices.filter((_, k) => k % 6 === 0), ...indices.filter((_, k) => k % 6)].forEach((i) => {
        const im = new Image(); im.decoding = 'async'; im.src = ruta(i); imgs[i] = im
        im.onload = () => { if (ultimo < 0 || Math.abs(i - ultimo) < 4) { ultimo = -1; pide() } }
      })
      if (quieto) objetivo = actual = molar.total - 1
    }
    const cuadro = () => {
      raf = 0
      if (!quieto) {
        const b = pista.current!.getBoundingClientRect()
        objetivo = Math.max(0, Math.min(1, -b.top / (b.height - innerHeight) / 0.88)) * (molar.total - 1)
      }
      actual += (objetivo - actual) * 0.22
      if (Math.abs(objetivo - actual) < 0.05) actual = objetivo
      if (Math.abs(actual - ultimo) > 0.2 || ultimo < 0) { pintar(actual); ultimo = actual }
      if (visible && actual !== objetivo) pide()
    }
    const pide = () => { raf ||= requestAnimationFrame(cuadro) }
    const cerca = new IntersectionObserver(([e]) => { if (e.isIntersecting) { cargar(); cerca.disconnect() } }, { rootMargin: '120% 0px' })
    const vis = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) pide() })
    cerca.observe(pista.current!); vis.observe(pista.current!)
    addEventListener('scroll', pide, { passive: true })
    return () => { cerca.disconnect(); vis.disconnect(); removeEventListener('scroll', pide); cancelAnimationFrame(raf) }
  }, [])
  const { cotizar } = useAcciones()
  return (
    <div ref={pista} className="molar-pista">
      <div className="molar-fijo">
        <div className="marco molar-marco">
          <div className="relative z-10 max-w-[38rem]">
            <h2 className="titular titular-medio">TU CONOCIMIENTO MERECE SER VISTO Y ENTENDIDO.</h2>
            <p className="parrafo mt-5">Ayudamos a profesionistas de la salud a transformar conceptos complejos en contenido visual atractivo, profesional y fácil de comprender.</p>
            <Boton className="mt-7 max-lg:hidden" onClick={() => cotizar({ servicio: 'Animación médica u odontológica', mensaje: 'Hola, me interesa crear videos para mi consultorio con LeadMotion. Me gustaría recibir una cotización.' })}>QUIERO VIDEOS PARA MI CONSULTORIO</Boton>
          </div>
          <div ref={caja} className="molar-caja" role="img" aria-label="Animación 3D de un molar que gira y se abre para mostrar esmalte, dentina, pulpa, encía, hueso, nervio y vasos">
            <canvas ref={lienzo} width={molar.ancho} height={molar.alto} />
            {ROTULOS.map(([k, t, lado]) => <span key={k} data-rotulo={k} data-lado={lado} className="rotulo"><i />{t}</span>)}
          </div>
        </div>
      </div>
    </div>
  )
}

const TIRA = ['respiracion-bucal', 'cerebro-dormir', 'analisis-facial', 'por-que-sentimos-miedo', 'pareja-sana']
export function Salud() {
  const { abrirProyecto, cotizar } = useAcciones()
  const ref = useEscena<HTMLElement>(revelar)
  const lista = TIRA.flatMap((id) => proyectos.find((p) => p.id === id) ?? [])
  return (
    <section id="salud" ref={ref} className="bg-carbon">
      <Molar />
      <div className="marco pb-24 pt-4 lg:grid lg:grid-cols-[1fr_2.1fr] lg:gap-16 lg:pb-36 lg:pt-16">
        <div>
          <p className="text-[clamp(1.35rem,2vw,1.75rem)] font-medium leading-snug tracking-[-.02em]">Del corte anatómico al consejo en casa: piezas para redes, para la sala de espera y para explicar un tratamiento.</p>
          <ul className="mt-8 grid gap-2.5 text-gris">
            {['Anatomía dental y cortes 3D', 'Procedimientos paso a paso', 'Recursos educativos para pacientes', 'Especialistas a cámara con gráficos', 'Psicología y bienestar animados'].map((t) => <li key={t} className="flex gap-3"><span className="mt-[.6em] h-[3px] w-4 shrink-0 bg-lima" />{t}</li>)}
          </ul>
          <Boton className="mt-9 lg:hidden" onClick={() => cotizar({ servicio: 'Animación médica u odontológica', mensaje: 'Hola, me interesa crear videos para mi consultorio con LeadMotion. Me gustaría recibir una cotización.' })}>QUIERO VIDEOS PARA MI CONSULTORIO</Boton>
        </div>
        <ul className="tira max-lg:mt-12">
          {lista.map((p) => <li key={p.id}><button type="button" className="tarjeta" onClick={() => abrirProyecto(p.id, lista.map((x) => x.id))}><Previa p={p} /><span className="tarjeta-pie"><span className="tarjeta-nombre">{p.nombre}</span></span><span className="sr-only">, ver video</span></button></li>)}
        </ul>
      </div>
    </section>
  )
}
