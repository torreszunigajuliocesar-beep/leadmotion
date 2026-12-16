import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { proyectos } from '../config/portafolio'
import { servicios } from '../config/servicios'
import { mensajes } from '../lib/contacto'
import { medir } from '../lib/analitica'
import { reducido, revelar, useEscena } from '../lib/movimiento'
import { Boton, Previa, useAcciones } from '../ui/piezas'

export function Servicios() {
  const { cotizar } = useAcciones()
  const carril = useRef<HTMLUListElement>(null), [borde, setBorde] = useState<'ini' | 'fin' | ''>('ini')
  const ref = useEscena<HTMLElement>(revelar)
  useEffect(() => {
    const c = carril.current!
    const ver = () => setBorde(c.scrollLeft < 8 ? 'ini' : c.scrollLeft + c.clientWidth > c.scrollWidth - 8 ? 'fin' : '')
    c.addEventListener('scroll', ver, { passive: true }); return () => c.removeEventListener('scroll', ver)
  }, [])
  const mover = (s: number) => { const c = carril.current!; c.scrollBy({ left: s * ((c.children[0] as HTMLElement).offsetWidth + 16) * (innerWidth > 1100 ? 2 : 1), behavior: reducido() ? 'auto' : 'smooth' }) }
  return (
    <section id="servicios" ref={ref} className="seccion overflow-hidden">
      <div className="marco flex items-end justify-between gap-8">
        <h2 className="titular max-w-[17ch]" data-corte>TODO LO QUE TU CONTENIDO NECESITA PARA DESTACAR.</h2>
        <div className="hidden gap-2 pb-2 md:flex">
          <button type="button" className="redondo" aria-label="Servicios anteriores" disabled={borde === 'ini'} onClick={() => mover(-1)}><ArrowLeft size={20} /></button>
          <button type="button" className="redondo" aria-label="Servicios siguientes" disabled={borde === 'fin'} onClick={() => mover(1)}><ArrowRight size={20} /></button>
        </div>
      </div>
      <ul ref={carril} className="carril" tabIndex={0} aria-label="Servicios">
        {servicios.map((s) => {
          const p = s.muestra.flatMap((id) => proyectos.find((x) => x.id === id) ?? [])[0]
          return (
            <li key={s.n} className="servicio">
              {p && <Previa p={p} tam="poster" />}
              <div className="servicio-texto">
                <p className="servicio-n">SERVICIO {s.n}</p>
                <h3>{s.nombre}</h3>
                <p className="text-[15px] leading-relaxed text-white/80">{s.texto}</p>
                <Boton tono="blanco" className="boton-chico mt-5" aria-label={`Cotizar ${s.nombre}`} onClick={() => { medir('seleccionar_servicio', { servicio: s.nombre }); cotizar({ servicio: s.nombre, mensaje: mensajes.servicio(s.nombre) }) }}>COTIZAR</Boton>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
