import { Check } from 'lucide-react'
import { paquetes, personalizado, type Paquete } from '../config/paquetes'
import { proyectos } from '../config/portafolio'
import { medio, sitio } from '../config/sitio'
import { medir } from '../lib/analitica'
import { mensajes } from '../lib/contacto'
import { revelar, useEscena } from '../lib/movimiento'
import { Boton, EnlaceWhatsApp, IconoWhatsApp, useAcciones } from '../ui/piezas'

const minis = proyectos.filter((p) => p.permiso !== 'pendiente')
const condiciones = (p: Paquete) => ([['Precio', p.precio], ['Duración máxima por video', p.duracionMaxima], ['Revisiones', p.revisiones], ['Entrega', p.entrega]] as const).filter(([, v]) => v)

export function Paquetes() {
  const { cotizar } = useAcciones()
  const ref = useEscena<HTMLElement>(revelar)
  return (
    <section id="paquetes" ref={ref} className="seccion">
      <div className="marco">
        <div className="grid gap-6 lg:grid-cols-[1.7fr_1fr] lg:items-end">
          <h2 className="titular" data-corte>ELIGE EL PAQUETE IDEAL PARA TU CONTENIDO.</h2>
          <p className="parrafo lg:pb-2">Contrata los videos que necesitas, sin suscripciones ni compromisos.</p>
        </div>
        <div className="paquetes">
          {paquetes.map((p) => (
            <article key={p.id} className={`paquete ${p.recomendado ? 'es-pro' : ''}`}>
              <div className="flex min-h-7 items-center justify-between gap-2">
                <h3 className="text-[13px] font-bold tracking-[.03em]">{p.nombre}</h3>
                {p.recomendado && <span className="bg-negro px-2.5 py-1 text-[12px] font-semibold text-lima">Recomendado</span>}
              </div>
              <p className="paquete-cantidad"><span>{p.videos}</span> {p.videos === 1 ? 'VIDEO' : 'VIDEOS'}</p>
              {/* La cantidad se ve: un cuadro vertical por cada video del paquete */}
              <div className="paquete-cuadros" aria-hidden="true">
                {Array.from({ length: 12 }, (_, i) => i < p.videos ? <img key={i} src={medio(`p/${minis[i % minis.length].id}/mini.webp`)} alt="" width={36} height={64} loading="lazy" style={{ transitionDelay: `${i * 22}ms` }} /> : <i key={i} />)}
              </div>
              <p className="paquete-ideal">{p.ideal}</p>
              <ul className="mt-5 grid gap-2.5 text-[15px]">{p.incluye.map((t) => <li key={t} className="flex gap-2.5"><Check size={18} strokeWidth={2.6} className="mt-0.5 shrink-0 text-(--marca)" aria-hidden="true" />{t}</li>)}</ul>
              {condiciones(p).length > 0 && <dl className="mt-5 grid gap-1 text-[14px]">{condiciones(p).map(([k, v]) => <div key={k} className="flex justify-between gap-4"><dt className="opacity-75">{k}</dt><dd className="font-semibold">{v}</dd></div>)}</dl>}
              {p.adicionales.length > 0 && <p className="mt-4 text-[14px] opacity-80">Adicionales: {p.adicionales.join(', ')}</p>}
              <div className="mt-auto pt-8">
                <Boton tono={p.recomendado ? 'negro' : 'linea'} className="w-full" onClick={() => { medir('seleccionar_paquete', { paquete: p.nombre, videos: p.videos }); cotizar({ paquete: p.nombre, cantidad: p.videos === 1 ? '1 video' : `${p.videos} videos`, mensaje: mensajes.paquete(p.videos) }) }}>{p.boton}</Boton>
                {sitio.formulario && <EnlaceWhatsApp origen={`paquete-${p.id}`} mensaje={mensajes.paquete(p.videos)} className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 text-[14px] font-medium underline-offset-4 hover:underline"><IconoWhatsApp size={17} /> Preguntar por WhatsApp</EnlaceWhatsApp>}
              </div>
            </article>
          ))}
        </div>
        <article className="personalizado">
          <div><h3 className="text-[clamp(1.6rem,3vw,2.5rem)] font-bold leading-[1.02] tracking-[-.045em] font-sora">{personalizado.nombre}</h3><p className="mt-3 text-gris">{personalizado.ideal}</p></div>
          <ul className="grid gap-x-8 gap-y-2.5 text-[15px] sm:grid-cols-2">{personalizado.incluye.map((t) => <li key={t} className="flex gap-2.5"><Check size={18} strokeWidth={2.6} className="mt-0.5 shrink-0 text-lima" aria-hidden="true" />{t}</li>)}</ul>
          <Boton className="max-xl:w-full" onClick={() => { medir('seleccionar_paquete', { paquete: 'Personalizado' }); cotizar({ paquete: personalizado.nombre, cantidad: 'Proyecto personalizado', mensaje: mensajes.personalizado }) }}>{personalizado.boton}</Boton>
        </article>
      </div>
    </section>
  )
}
