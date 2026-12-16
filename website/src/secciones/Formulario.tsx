import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowRight, CircleAlert, CircleCheck, LoaderCircle } from 'lucide-react'
import { servicios } from '../config/servicios'
import { REVISION } from '../config/sitio'
import { medir } from '../lib/analitica'
import { cantidades, enviar, validar, type Datos, type Errores, type Resultado } from '../lib/prospecto'
import { EnlaceWhatsApp, IconoWhatsApp, useAcciones } from '../ui/piezas'

const vacio: Datos = { nombre: '', empresa: '', whatsapp: '', correo: '', red: '', servicio: '', cantidad: '', duracion: '', descripcion: '', presupuesto: '', consentimiento: false }
const opciones = [...servicios.map((s) => s.nombre), 'Animación médica u odontológica', 'Aún no lo sé, necesito orientación']
const duraciones = ['Menos de 30 segundos', '30 a 60 segundos', '1 a 3 minutos', 'Más de 3 minutos', 'Aún no lo sé']

export function Formulario() {
  const { seleccion, abrirPrivacidad } = useAcciones()
  const [d, setD] = useState<Datos>(vacio), [err, setErr] = useState<Errores>({}), [estado, setEstado] = useState<'libre' | 'enviando' | Resultado['tipo']>('libre')
  const [folio, setFolio] = useState(''), [paquete, setPaquete] = useState<string | null>(null)
  const form = useRef<HTMLFormElement>(null), trampa = useRef<HTMLInputElement>(null), inicio = useRef(0), aviso = useRef<HTMLDivElement>(null), ocupado = useRef(false)

  useEffect(() => {
    if (!seleccion.servicio && !seleccion.cantidad) return
    setD((x) => ({ ...x, servicio: seleccion.servicio ?? x.servicio, cantidad: seleccion.cantidad ?? x.cantidad }))
    if (seleccion.cantidad) setPaquete(seleccion.paquete ?? null)
    setErr((e) => ({ ...e, ...(seleccion.servicio ? { servicio: undefined } : {}), ...(seleccion.cantidad ? { cantidad: undefined } : {}) }))
  }, [seleccion])
  useEffect(() => { if (!['libre', 'enviando'].includes(estado)) aviso.current?.focus() }, [estado])

  const poner = <K extends keyof Datos>(k: K, v: Datos[K]) => {
    if (!inicio.current) { inicio.current = Date.now(); medir('iniciar_formulario') }
    if (k === 'cantidad') setPaquete(null)
    setD((x) => ({ ...x, [k]: v })); if (err[k]) setErr((e) => ({ ...e, [k]: undefined }))
    if (estado !== 'enviando') setEstado('libre')
  }
  const salir = (k: keyof Datos) => { if (!d[k]) return; setErr((e) => ({ ...e, [k]: validar(d)[k] })) }
  const mandar = async (ev: FormEvent) => {
    ev.preventDefault()
    if (ocupado.current) return
    const e = validar(d); setErr(e)
    const primero = Object.keys(e)[0]
    if (primero) { const el = form.current!.querySelector<HTMLElement>(`[name="${primero}"]`); el?.focus(); return }
    ocupado.current = true; setEstado('enviando')
    const r = await enviar(d, paquete, trampa.current?.value ?? '', inicio.current || Date.now())
    ocupado.current = false
    if (r.tipo === 'ok') { setFolio(r.folio); medir('solicitud_recibida', { servicio: d.servicio, cantidad: d.cantidad }) }
    setEstado(r.tipo)
  }
  const campo = (k: 'nombre' | 'empresa' | 'whatsapp' | 'correo' | 'red' | 'presupuesto', etiqueta: string, extra: React.InputHTMLAttributes<HTMLInputElement> = {}, opcional = false) => (
    <div className="campo">
      <label htmlFor={`f-${k}`}>{etiqueta}{opcional && <span> (opcional)</span>}</label>
      <input id={`f-${k}`} name={k} value={d[k]} onChange={(e) => poner(k, e.target.value)} onBlur={() => salir(k)} aria-invalid={!!err[k]} aria-describedby={err[k] ? `e-${k}` : undefined} aria-required={!opcional} {...extra} />
      <Error k={k} />
    </div>
  )
  const Error = ({ k }: { k: keyof Datos }) => (err[k] ? <p id={`e-${k}`} className="campo-error"><CircleAlert size={15} className="mt-[.2em] shrink-0" aria-hidden="true" />{err[k]}</p> : null)
  const resumen = `Hola, soy ${d.nombre} (${d.empresa}). Me interesa: ${d.servicio}, ${d.cantidad}, duración ${d.duracion.toLowerCase()}. ${d.descripcion}`

  return (
    <section id="cotizar" className="bg-lima text-negro">
      <div className="marco grid gap-12 py-20 lg:grid-cols-[1fr_1.25fr] lg:gap-16 lg:py-32">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <h2 className="titular titular-medio">HAGAMOS ALGO EXTRAORDINARIO.</h2>
          <p className="mt-6 max-w-[30rem] text-[18px] font-medium leading-relaxed">Cuéntanos qué contenido necesitas y preparemos una propuesta personalizada.</p>
          <EnlaceWhatsApp origen="formulario" mensaje={seleccion.mensaje} className="mt-8 inline-flex min-h-11 items-center gap-2.5 text-[16px] font-semibold underline decoration-2 underline-offset-4"><IconoWhatsApp /> Prefiero escribir por WhatsApp</EnlaceWhatsApp>
        </div>
        {estado === 'ok' ? (
          <div ref={aviso} tabIndex={-1} role="status" className="panel-form flex min-h-[26rem] flex-col justify-center outline-none">
            <CircleCheck size={52} className="text-lima" aria-hidden="true" />
            <h3 className="mt-6 font-sora text-[clamp(1.7rem,3vw,2.6rem)] font-bold leading-tight tracking-[-.04em]">Recibimos tu solicitud.</h3>
            <p className="parrafo mt-3">Gracias, {d.nombre.split(' ')[0]}. Te escribiremos al {d.whatsapp} con una propuesta para tu proyecto. Tu folio es <b className="break-all text-white">{folio.slice(0, 8).toUpperCase()}</b>.</p>
            <button type="button" className="mt-8 self-start underline underline-offset-4" onClick={() => { setD(vacio); setEstado('libre'); inicio.current = 0 }}>Enviar otra solicitud</button>
          </div>
        ) : (
          <form ref={form} className="panel-form" noValidate onSubmit={mandar} aria-label="Solicitud de cotización">
            <div className="grid gap-x-5 gap-y-6 sm:grid-cols-2">
              {campo('nombre', 'Nombre completo', { autoComplete: 'name', maxLength: 100 })}
              {campo('empresa', 'Profesión o empresa', { autoComplete: 'organization', maxLength: 120 })}
              {campo('whatsapp', 'Número de WhatsApp', { type: 'tel', inputMode: 'tel', autoComplete: 'tel', maxLength: 22 })}
              {campo('correo', 'Correo electrónico', { type: 'email', inputMode: 'email', autoComplete: 'email', maxLength: 120 }, true)}
              <div className="campo sm:col-span-2">
                <label htmlFor="f-servicio">Tipo de servicio</label>
                <select id="f-servicio" name="servicio" value={d.servicio} onChange={(e) => poner('servicio', e.target.value)} aria-invalid={!!err.servicio} aria-describedby={err.servicio ? 'e-servicio' : undefined} aria-required><option value="" disabled>Elige una opción</option>{opciones.map((o) => <option key={o}>{o}</option>)}</select>
                <Error k="servicio" />
              </div>
              <fieldset className="campo sm:col-span-2" aria-describedby={err.cantidad ? 'e-cantidad' : undefined}>
                <legend>Cantidad de videos requeridos</legend>
                <div className="fichas">{cantidades.map((c) => <label key={c}><input type="radio" name="cantidad" value={c} checked={d.cantidad === c} onChange={() => poner('cantidad', c)} /><span>{c}</span></label>)}</div>
                {paquete && <p className="mt-2 text-[14px] text-gris">Paquete seleccionado: <span className="text-white">{paquete}</span></p>}
                <Error k="cantidad" />
              </fieldset>
              <div className="campo sm:col-span-2">
                <label htmlFor="f-duracion">Duración aproximada de cada video</label>
                <select id="f-duracion" name="duracion" value={d.duracion} onChange={(e) => poner('duracion', e.target.value)} aria-invalid={!!err.duracion} aria-describedby={err.duracion ? 'e-duracion' : undefined} aria-required><option value="" disabled>Elige una opción</option>{duraciones.map((o) => <option key={o}>{o}</option>)}</select>
                <Error k="duracion" />
              </div>
              <div className="campo sm:col-span-2">
                <label htmlFor="f-descripcion">Descripción del proyecto</label>
                <textarea id="f-descripcion" name="descripcion" rows={4} maxLength={1500} value={d.descripcion} onChange={(e) => poner('descripcion', e.target.value)} onBlur={() => salir('descripcion')} aria-invalid={!!err.descripcion} aria-describedby={err.descripcion ? 'e-descripcion' : 'a-descripcion'} aria-required />
                {!err.descripcion && <p id="a-descripcion" className="mt-2 text-[14px] text-gris">De qué hablas, para quién es y si ya tienes grabaciones.</p>}
                <Error k="descripcion" />
              </div>
              {campo('red', 'Red social', { maxLength: 120, autoCapitalize: 'none' }, true)}
              {campo('presupuesto', 'Presupuesto aproximado', { maxLength: 60 }, true)}
            </div>
            <div className="trampa" aria-hidden="true"><label>No llenar<input ref={trampa} name="sitio_web" tabIndex={-1} autoComplete="off" /></label></div>
            <div className="campo mt-7">
              <label className="casilla"><input type="checkbox" name="consentimiento" checked={d.consentimiento} onChange={(e) => poner('consentimiento', e.target.checked)} aria-invalid={!!err.consentimiento} aria-describedby={err.consentimiento ? 'e-consentimiento' : undefined} />
                <span>Autorizo el tratamiento de mis datos para recibir esta cotización, según el <button type="button" className="underline underline-offset-4" onClick={(e) => { e.preventDefault(); abrirPrivacidad() }}>aviso de privacidad</button>.</span></label>
              <Error k="consentimiento" />
            </div>
            <button type="submit" className="boton boton-lima mt-8 w-full !min-h-15 text-[16px]" disabled={estado === 'enviando'} aria-busy={estado === 'enviando'}>
              {estado === 'enviando' ? <><LoaderCircle size={20} className="animate-spin" /> Enviando tu solicitud</> : <><span>SOLICITAR MI COTIZACIÓN</span><span className="boton-flecha" aria-hidden="true"><ArrowRight size={18} strokeWidth={2.4} /><ArrowRight size={18} strokeWidth={2.4} /></span></>}
            </button>
            {['duplicado', 'sin-conexion', 'error'].includes(estado) && (
              <div ref={aviso} tabIndex={-1} role="alert" className="mt-5 border-l-[3px] border-lima bg-white/5 p-4 text-[15px] leading-relaxed outline-none">
                {estado === 'duplicado' && 'Ya recibimos esta misma solicitud hace poco, así que no la enviamos de nuevo. Si cambió algo, edita la descripción y vuelve a enviarla.'}
                {estado === 'error' && 'No pudimos confirmar el envío. Tus datos siguen aquí: inténtalo de nuevo en un momento.'}
                {estado === 'sin-conexion' && <>Tu solicitud no se envió: el formulario todavía no está conectado.{REVISION && ' Falta VITE_WEBHOOK_URL en .env.local (ver documentation/DEPLOYMENT.md).'}</>}
                <EnlaceWhatsApp origen="formulario-respaldo" mensaje={resumen} className="mt-3 flex items-center gap-2 font-semibold text-lima"><IconoWhatsApp size={18} /> Enviar estos datos por WhatsApp</EnlaceWhatsApp>
              </div>
            )}
          </form>
        )}
      </div>
    </section>
  )
}
