import type { ReactNode } from 'react'
import { Check, Music2, Type, Video } from 'lucide-react'
import { medio } from '../config/sitio'
import { revelar, useEscena } from '../lib/movimiento'
import { videosProceso } from '../config/portafolio'
import { Previa, useAcciones } from '../ui/piezas'

const M = ({ id, c = '' }: { id: string; c?: string }) => <img src={medio(`p/${id}/mini.webp`)} alt="" width={90} height={160} loading="lazy" className={c} />

const Elige = () => (
  <div className="esc esc-elige">
    {[1, 4, 8, 12].map((n) => <div key={n} className={n === 8 ? 'es-elegido' : ''}><b>{n}</b><span>{Array.from({ length: n }, (_, i) => <i key={i} />)}</span></div>)}
    <svg className="esc-cursor" viewBox="0 0 24 24" width="34"><path d="M4 2l15 11-7 1-3.500 7z" fill="#fff" stroke="#080808" strokeWidth="1.500" /></svg>
  </div>
)
const Envia = () => (
  <div className="esc esc-envia">
    <div className="esc-celular"><Video size={30} /><span>Grabación</span></div>
    <div className="esc-ruta">{[0, 1, 2].map((i) => <i key={i} style={{ animationDelay: `${i * 0.8}s` }}><Video size={18} /></i>)}</div>
    <div className="esc-carpeta"><span /><b><em /></b></div>
  </div>
)
const Crea = () => (
  <div className="esc esc-crea">
    <div className="esc-visor"><M id="motor-sin-aceite" /></div>
    <div className="esc-pistas">
      <div><Video size={15} />{[34, 22, 40].map((w, i) => <i key={i} style={{ flexGrow: w }} />)}</div>
      <div><Type size={15} />{[16, 24, 14, 28, 12].map((w, i) => <i key={i} className="es-lima" style={{ flexGrow: w }} />)}</div>
      <div><Music2 size={15} /><svg viewBox="0 0 200 24" preserveAspectRatio="none">{Array.from({ length: 50 }, (_, i) => { const h = 4 + Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)) * 18; return <rect key={i} x={i * 4} y={Number((12 - h / 2).toFixed(2))} width="2" height={Number(h.toFixed(2))} fill="#A1A1AA" /> })}</svg></div>
      <span className="esc-aguja" />
    </div>
  </div>
)
const Recibe = () => (
  <div className="esc esc-recibe">
    {['luma', 'autos-mas-rapidos', 'cerebro-dormir', 'relampago'].map((id, i) => <div key={id} style={{ animationDelay: `${i * 0.35}s` }}><M id={id} /><i style={{ animationDelay: `${0.5 + i * 0.35}s` }}><Check size={18} strokeWidth={3} /></i></div>)}
  </div>
)
const pasos: [string, string, string, ReactNode][] = [
  ['01', 'ELIGE TU PAQUETE', 'Selecciona la cantidad de videos o solicita una cotización personalizada.', <Elige />],
  ['02', 'ENVÍANOS TUS GRABACIONES', 'Comparte tu material, referencias y objetivos.', <Envia />],
  ['03', 'NOSOTROS CREAMOS', 'Nuestro estudio transforma tus grabaciones mediante edición, animaciones y recursos visuales.', <Crea />],
  ['04', 'RECIBE TUS VIDEOS', 'Obtén tus videos profesionales listos para publicar.', <Recibe />],
]
export function Proceso() {
  const { abrirProyecto } = useAcciones()
  const ref = useEscena<HTMLElement>((m, raiz) => {
    revelar(m, raiz)
    raiz.querySelectorAll<HTMLElement>('.paso').forEach((el) => m.ScrollTrigger.create({ trigger: el, start: 'top 95%', end: 'bottom 5%', toggleClass: 'es-activo' }))
  })
  return (
    <section id="proceso" ref={ref} className="bg-carbon">
      <div className="marco seccion">
        <h2 className="titular max-w-[18ch]" data-corte>CREAR CONTENIDO PROFESIONAL NUNCA FUE TAN SENCILLO.</h2>
        <ol className="mt-14 lg:mt-20">
          {pasos.map(([n, t, d, esc], i) => (
            <li key={n} className="paso" style={{ '--i': i } as React.CSSProperties}>
              <div className="paso-texto"><span className="paso-n">{n}</span><div><h3>{t}</h3><p className="parrafo mt-3">{d}</p></div></div>
              <div className="paso-escena" aria-hidden="true">{esc}</div>
            </li>
          ))}
        </ol>
        <div className="mira">
          <div className="mira-texto">
            <h3>TÚ TIENES LA ÚLTIMA PALABRA.</h3>
            <p className="parrafo mt-4">Te escuchamos, editamos según tu objetivo y revisas el resultado. Lo apruebas o hacemos cambios.</p>
          </div>
          <ul className="mira-lista">
            {videosProceso.map((v, i) => (
              <li key={v.id}>
                <button type="button" className="tarjeta" onClick={() => abrirProyecto(v.id, videosProceso.map((x) => x.id))}>
                  <Previa p={v} tam={i ? 'mini' : 'poster'} />
                  <span className="tarjeta-pie"><span className="tarjeta-nombre">{v.nombre}</span></span>
                  <span className="sr-only">, ver video</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
