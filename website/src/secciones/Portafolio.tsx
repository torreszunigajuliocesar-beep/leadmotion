import { useLayoutEffect, useRef, useState } from 'react'
import { categorias, proyectos, type Categoria } from '../config/portafolio'
import { motor, reducido, revelar, useEscena } from '../lib/movimiento'
import { Boton, Previa, useAcciones } from '../ui/piezas'

const PRIMEROS = 8
const tiempo = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
const usarEfecto = typeof window === 'undefined' ? () => {} : useLayoutEffect

export function Portafolio() {
  const { abrirProyecto } = useAcciones()
  const [cat, setCat] = useState<Categoria | 'Todos'>('Todos'), [todo, setTodo] = useState(false)
  const rejilla = useRef<HTMLUListElement>(null), posiciones = useRef(new Map<string, DOMRect>())
  const disponibles = categorias.filter((c) => proyectos.some((p) => p.categorias.includes(c)))
  const filtrados = cat === 'Todos' ? proyectos : proyectos.filter((p) => p.categorias.includes(cat))
  const visibles = cat === 'Todos' && !todo ? filtrados.slice(0, PRIMEROS) : filtrados
  const ref = useEscena<HTMLElement>(revelar)

  const foto = () => { posiciones.current = new Map([...rejilla.current!.children].map((e) => [(e as HTMLElement).dataset.id!, e.getBoundingClientRect()])) }
  // Transición de filtros (técnica FLIP): lo que permanece se desliza a su sitio, lo nuevo entra por corte.
  usarEfecto(() => {
    if (!posiciones.current.size || reducido()) return
    // La rejilla cambió de alto: las animaciones ligadas al scroll deben recalcular su posición.
    void motor().then((m) => m.ScrollTrigger.refresh())
    ;[...rejilla.current!.children].forEach((n, i) => {
      const e = n as HTMLElement, a = posiciones.current.get(e.dataset.id!), b = e.getBoundingClientRect()
      const ops = { duration: 620, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' as const }
      if (a) e.animate([{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px)` }, { transform: 'none' }], ops)
      else e.animate([{ clipPath: 'inset(100% 0 0 0)', transform: 'translateY(40px)' }, { clipPath: 'inset(0)', transform: 'none' }], { ...ops, delay: Math.min(i, 8) * 35 })
    })
  }, [cat, todo])
  const filtrar = (c: Categoria | 'Todos') => { if (c !== cat) { foto(); setCat(c) } }

  return (
    <section id="trabajo" ref={ref} className="seccion">
      <div className="marco">
        <div className="grid gap-6 lg:grid-cols-[1.7fr_1fr] lg:items-end">
          <h2 className="titular" data-corte>NUESTRO TRABAJO HABLA POR NOSOTROS.</h2>
          <p className="parrafo lg:pb-2">Diferentes ideas. Diferentes estilos. Un mismo compromiso con la calidad.</p>
        </div>
        <div className="filtros" role="group" aria-label="Filtrar portafolio por categoría">
          {(['Todos', ...disponibles] as const).map((c) => <button key={c} type="button" aria-pressed={cat === c} onClick={() => filtrar(c)}>{c}</button>)}
        </div>
        <p className="sr-only" aria-live="polite">{visibles.length} proyectos en {cat}</p>
        <ul ref={rejilla} className="rejilla">
          {visibles.map((p) => (
            <li key={p.id} data-id={p.id}>
              <button type="button" className="tarjeta" onClick={() => abrirProyecto(p.id, filtrados.map((x) => x.id))}>
                <Previa p={p} />
                <span className="tarjeta-pie"><span className="tarjeta-nombre">{p.nombre}</span><span className="tarjeta-datos"><span>{p.categorias[0]}</span><span>{tiempo(p.seg)}</span></span></span>
                <span className="sr-only">, ver video</span>
              </button>
            </li>
          ))}
        </ul>
        {cat === 'Todos' && !todo && filtrados.length > PRIMEROS && (
          <div className="mt-12 flex justify-center"><Boton tono="linea" flecha={false} onClick={() => { foto(); setTodo(true) }}>VER LOS {filtrados.length} PROYECTOS</Boton></div>
        )}
      </div>
    </section>
  )
}
