import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { proyectos, videosProceso } from '../config/portafolio'
import { REVISION, medio, sitio } from '../config/sitio'
import { cargarMedicion, consentimiento, decidir, medir, requiereConsentimiento } from '../lib/analitica'
import { conexionLenta } from '../lib/movimiento'
import { Boton, EnlaceWhatsApp, IconoWhatsApp, useAcciones } from './piezas'

function Dialogo({ abierto, cerrar, titulo, className = '', children }: { abierto: boolean; cerrar: () => void; titulo: string; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current!
    if (abierto && !d.open) { d.showModal(); document.documentElement.style.overflow = 'hidden' }
    if (!abierto && d.open) d.close()
    return () => { document.documentElement.style.overflow = '' }
  }, [abierto])
  return (
    <dialog ref={ref} aria-label={titulo} className={`dialogo ${className}`} onClose={cerrar} onClick={(e) => { if (e.target === ref.current) cerrar() }}>
      {abierto && <><button type="button" className="redondo dialogo-cerrar" aria-label="Cerrar" onClick={cerrar}><X size={20} /></button>{children}</>}
    </dialog>
  )
}

export function Visor({ id, lista, ir, cerrar }: { id: string | null; lista: string[]; ir: (id: string) => void; cerrar: () => void }) {
  const { cotizar } = useAcciones()
  const delProceso = videosProceso.find((x) => x.id === id), p = delProceso ?? proyectos.find((x) => x.id === id)
  const i = id ? lista.indexOf(id) : -1
  const otro = (s: number) => ir(lista[(i + s + lista.length) % lista.length])
  const contado = useRef('')
  useEffect(() => {
    if (!id) return
    const t = (e: KeyboardEvent) => { if ((e.target as HTMLElement).tagName === 'VIDEO') return; if (e.key === 'ArrowRight') otro(1); if (e.key === 'ArrowLeft') otro(-1) }
    addEventListener('keydown', t); return () => removeEventListener('keydown', t)
  })
  return (
    <Dialogo abierto={!!p} cerrar={cerrar} titulo={p?.nombre ?? 'Proyecto'} className="visor">
      {p && (
        <div className="visor-rejilla">
          <div className="visor-video">
            <video key={p.id} src={medio(`p/${p.id}/${conexionLenta() ? 480 : 720}.mp4`)} poster={medio(`p/${p.id}/poster.webp`)} controls autoPlay playsInline loop preload="metadata" onPlay={() => { if (contado.current !== p.id) { contado.current = p.id; medir('reproducir_portafolio', { proyecto: p.id }) } }} />
          </div>
          <div className="visor-info">
            <p className="text-[15px] text-gris">{p.categorias.join(', ')}</p>
            <h2 className="mt-3 font-sora text-[clamp(1.8rem,3.6vw,3.2rem)] font-bold leading-[1.02] tracking-[-.045em]">{p.nombre}</h2>
            <p className="parrafo mt-5">{p.texto}</p>
            {p.tecnicas.length > 0 && <><h3 className="mt-8 text-[15px] font-semibold">Técnicas utilizadas</h3>
            <ul className="mt-3 flex flex-wrap gap-2">{p.tecnicas.map((t) => <li key={t} className="border border-white/20 px-3 py-1.5 text-[14px]">{t}</li>)}</ul></>}
            {p.permiso === 'pendiente' && <p className="mt-6 border-l-[3px] border-lima pl-4 text-[14px] text-gris">Solo visible en revisión: falta la autorización de la persona que aparece.</p>}
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Boton onClick={() => { cerrar(); cotizar({ mensaje: delProceso ? 'Hola, vi cómo trabajan en LeadMotion y quiero contarles mi idea para recibir una cotización.' : `Hola, vi el proyecto «${p.nombre}» en el portafolio de LeadMotion y me interesa algo parecido. Me gustaría recibir una cotización.` }) }}>{delProceso ? 'CONTAR MI IDEA' : 'QUIERO ALGO ASÍ'}</Boton>
              {lista.length > 1 && <div className="flex gap-2"><button type="button" className="redondo" aria-label={delProceso ? 'Video anterior' : 'Proyecto anterior'} onClick={() => otro(-1)}><ChevronLeft size={20} /></button><button type="button" className="redondo" aria-label={delProceso ? 'Video siguiente' : 'Proyecto siguiente'} onClick={() => otro(1)}><ChevronRight size={20} /></button></div>}
            </div>
          </div>
        </div>
      )}
    </Dialogo>
  )
}

export function AvisoPrivacidad({ abierto, cerrar }: { abierto: boolean; cerrar: () => void }) {
  const p = sitio.privacidad
  const dato = (v: string | null, falta: string) => v ?? (REVISION ? <mark className="bg-lima px-1 text-negro">[Pendiente: {falta}]</mark> : 'LeadMotion')
  return (
    <Dialogo abierto={abierto} cerrar={cerrar} titulo="Aviso de privacidad" className="dialogo-texto">
      <h2 className="font-sora text-3xl font-bold tracking-[-.04em]">Aviso de privacidad</h2>
      <div className="parrafo mt-6 grid gap-4 !text-[16px]">
        <p><b className="text-white">Responsable.</b> {dato(p.responsable, 'nombre del responsable')}{p.domicilio ? `, con domicilio en ${p.domicilio}` : REVISION && <>, con domicilio en {dato(null, 'domicilio')}</>}.</p>
        <p><b className="text-white">Datos que recabamos.</b> {sitio.formulario ? 'Nombre, profesión o empresa, WhatsApp, correo electrónico, red social, presupuesto y la descripción de tu proyecto. También registramos la página o el anuncio desde el que llegaste.' : 'Cuando nos escribes por WhatsApp recibimos tu nombre, tu número y lo que nos cuentes de tu proyecto. Esta página no tiene formularios.'}</p>
        <p><b className="text-white">Para qué los usamos.</b> Para contactarte, preparar tu cotización y dar seguimiento a tu solicitud. No los vendemos ni los usamos para fines distintos sin tu consentimiento.</p>
        <p><b className="text-white">Tus derechos.</b> Puedes pedir acceso, rectificación, cancelación u oposición, o retirar tu consentimiento, escribiendo {p.correo || !sitio.whatsapp ? <>a {p.correo ?? dato(null, 'correo de contacto')}</> : 'al WhatsApp de esta página'}.</p>
        {requiereConsentimiento && <p><b className="text-white">Medición.</b> Si lo aceptas, usamos herramientas de Google y Meta para medir visitas y conversiones. <button type="button" className="underline underline-offset-4" onClick={() => { decidir('no'); location.reload() }}>Retirar mi permiso</button></p>}
        {(p.actualizado || REVISION) && <p>Última actualización: {p.actualizado ?? dato(null, 'fecha')}.</p>}
      </div>
    </Dialogo>
  )
}

export function AvisoNumero({ mensaje, cerrar }: { mensaje: string | null; cerrar: () => void }) {
  return (
    <Dialogo abierto={mensaje !== null} cerrar={cerrar} titulo="WhatsApp sin configurar" className="dialogo-texto">
      <h2 className="font-sora text-2xl font-bold tracking-[-.03em]">Falta el número de WhatsApp</h2>
      <p className="parrafo mt-4 !text-[16px]">Escríbelo en <code className="text-lima">src/config/sitio.ts</code>. Este botón abrirá WhatsApp con el mensaje:</p>
      <blockquote className="mt-5 border-l-[3px] border-lima bg-white/5 p-4">{mensaje}</blockquote>
    </Dialogo>
  )
}

export function Flotante() {
  const { seleccion, cotizar } = useAcciones()
  const [oculto, setOculto] = useState(true)
  useEffect(() => {
    // En el formulario y el pie ya hay un enlace de WhatsApp: el botón se aparta para no tapar los campos.
    const vistos = new Set<Element>()
    const o = new IntersectionObserver((es) => { es.forEach((e) => (e.isIntersecting ? vistos.add(e.target) : vistos.delete(e.target))); setOculto(vistos.size > 0) }, { rootMargin: '0px 0px -25% 0px' })
    document.querySelectorAll('#cotizar, footer').forEach((e) => o.observe(e))
    return () => o.disconnect()
  }, [])
  const c = `flotante ${oculto ? 'es-oculto' : ''}`
  if (!sitio.whatsapp && !REVISION) return <button type="button" className={`${c} lg:!hidden`} onClick={() => cotizar()}><span>Cotizar</span></button>
  return <EnlaceWhatsApp origen="flotante" mensaje={seleccion.mensaje} className={c}><IconoWhatsApp size={26} /><span className="max-sm:sr-only">WhatsApp</span></EnlaceWhatsApp>
}

export function Consentimiento() {
  const [ver, setVer] = useState(false)
  useEffect(() => { if (!requiereConsentimiento) return; if (consentimiento() === null) setVer(true); else cargarMedicion() }, [])
  if (!ver) return null
  const elegir = (v: 'si' | 'no') => { decidir(v); setVer(false) }
  return (
    <div className="consentimiento" role="region" aria-label="Preferencias de medición">
      <p>¿Nos permites medir visitas con Google y Meta para mejorar la página y los anuncios?</p>
      <div className="flex gap-2"><button type="button" onClick={() => elegir('no')}>No, gracias</button><button type="button" onClick={() => elegir('si')}>Aceptar</button></div>
    </div>
  )
}
