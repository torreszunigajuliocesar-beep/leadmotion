import { createContext, useContext, useEffect, useRef, useState, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { ArrowRight } from 'lucide-react'
import type { Proyecto } from '../config/portafolio'
import { REVISION, medio } from '../config/sitio'
import { enlaceWhatsApp } from '../lib/contacto'
import { medir } from '../lib/analitica'
import { reducido, tactil, useVisible } from '../lib/movimiento'

export interface Seleccion { paquete?: string; servicio?: string; cantidad?: string; mensaje: string }
interface Acciones {
  seleccion: Seleccion
  cotizar: (s?: Partial<Seleccion>) => void
  abrirProyecto: (id: string, lista?: string[]) => void
  abrirPrivacidad: () => void
  avisoWhatsApp: (mensaje: string) => void
}
export const Contexto = createContext<Acciones>(null!)
export const useAcciones = () => useContext(Contexto)

type BotonProps = { tono?: 'lima' | 'linea' | 'negro' | 'blanco'; flecha?: boolean; children: ReactNode; href?: string } & ButtonHTMLAttributes<HTMLButtonElement> & AnchorHTMLAttributes<HTMLAnchorElement>
/** Botón magnético: el contenedor sigue al cursor unos píxeles; en táctil y movimiento reducido queda fijo. */
export function Boton({ tono = 'lima', flecha = true, children, href, className = '', ...r }: BotonProps) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || reducido() || tactil()) return
    const mover = (e: PointerEvent) => {
      const b = el.getBoundingClientRect()
      el.style.setProperty('--mx', `${(e.clientX - b.left - b.width / 2) * 0.14}px`)
      el.style.setProperty('--my', `${(e.clientY - b.top - b.height / 2) * 0.22}px`)
    }
    const soltar = () => { el.style.setProperty('--mx', '0px'); el.style.setProperty('--my', '0px') }
    el.addEventListener('pointermove', mover); el.addEventListener('pointerleave', soltar)
    return () => { el.removeEventListener('pointermove', mover); el.removeEventListener('pointerleave', soltar) }
  }, [])
  const dentro = <><span>{children}</span>{flecha && <span className="boton-flecha" aria-hidden="true"><ArrowRight size={18} strokeWidth={2.4} /><ArrowRight size={18} strokeWidth={2.4} /></span>}</>
  const c = `boton boton-${tono} ${className}`
  return href
    ? <a ref={ref as never} href={href} className={c} {...r}>{dentro}</a>
    : <button ref={ref as never} type="button" className={c} {...r}>{dentro}</button>
}

export const IconoWhatsApp = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" /></svg>
)

/** Enlace real a WhatsApp. Sin número configurado: en revisión muestra el mensaje, en producción no aparece. */
export function EnlaceWhatsApp({ mensaje, className, children, origen }: { mensaje: string; className?: string; children: ReactNode; origen: string }) {
  const { avisoWhatsApp } = useAcciones()
  const url = enlaceWhatsApp(mensaje)
  if (url) return <a href={url} target="_blank" rel="noopener" className={className} onClick={() => medir('clic_whatsapp', { origen })}>{children}</a>
  if (!REVISION) return null
  return <button type="button" className={className} onClick={() => avisoWhatsApp(mensaje)}>{children}</button>
}

/** Miniatura que se convierte en video al pasar el cursor o, en celular, al quedar centrada. */
export function Previa({ p, auto = false, className = '', tam = 'mini' }: { p: Pick<Proyecto, 'id' | 'permiso'>; auto?: boolean; className?: string; tam?: 'mini' | 'poster' }) {
  const ref = useRef<HTMLDivElement>(null), vid = useRef<HTMLVideoElement>(null)
  const [viva, setViva] = useState(false), [lista, setLista] = useState(false), [toca, setToca] = useState(false)
  useEffect(() => setToca(tactil()), [])
  useVisible(ref, (v) => { if ((auto || toca) && !reducido()) setViva(v); else if (!v) setViva(false) }, auto ? 0.3 : 0.85)
  useEffect(() => {
    const v = vid.current
    if (!v) return
    if (viva) v.play().catch(() => {}); else v.pause()
  }, [viva])
  const hover = !auto && !toca
  return (
    <div ref={ref} className={`previa ${className}`} onPointerEnter={hover ? () => setViva(true) : undefined} onPointerLeave={hover ? () => setViva(false) : undefined}>
      <img src={medio(`p/${p.id}/${tam}.webp`)} alt="" width={360} height={640} loading="lazy" decoding="async" />
      {(viva || lista) && <video ref={vid} src={medio(`p/${p.id}/previa.mp4`)} muted loop playsInline autoPlay preload="none" tabIndex={-1} aria-hidden="true" onPlaying={() => setLista(true)} className={lista && viva ? 'es-visible' : ''} />}
      {p.permiso === 'pendiente' && <span className="sello">Pendiente de autorización</span>}
    </div>
  )
}
