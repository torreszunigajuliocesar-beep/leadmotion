import { sitio } from '../config/sitio'

export interface Datos {
  nombre: string; empresa: string; whatsapp: string; correo: string; red: string; servicio: string
  cantidad: string; duracion: string; descripcion: string; presupuesto: string; consentimiento: boolean
}
export type Errores = Partial<Record<keyof Datos, string>>
export const cantidades = ['1 video', '4 videos', '8 videos', '12 videos', 'Más de 12 videos', 'Proyecto personalizado'] as const

export function validar(d: Datos): Errores {
  const e: Errores = {}
  if (d.nombre.trim().length < 3) e.nombre = 'Escribe tu nombre completo.'
  if (d.empresa.trim().length < 2) e.empresa = 'Cuéntanos tu profesión o el nombre de tu empresa.'
  const tel = d.whatsapp.replace(/\D/g, '')
  if (tel.length < 10 || tel.length > 15) e.whatsapp = 'Escribe tu número a 10 dígitos, con lada.'
  if (d.correo.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.correo.trim())) e.correo = 'Revisa el correo: falta algo como nombre@dominio.com.'
  if (!d.servicio) e.servicio = 'Elige el servicio que más se acerque.'
  if (!d.cantidad) e.cantidad = 'Elige cuántos videos necesitas.'
  if (!d.duracion) e.duracion = 'Elige una duración aproximada.'
  if (d.descripcion.trim().length < 10) e.descripcion = 'Cuéntanos un poco más: con una o dos frases basta.'
  if (!d.consentimiento) e.consentimiento = 'Necesitamos tu autorización para poder contactarte.'
  return e
}

const CAMPOS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid', 'ttclid'] as const
const leer = (a: Storage, k: string) => { try { return a.getItem(k) } catch { return null } }
const guardar = (a: Storage, k: string, v: string) => { try { a.setItem(k, v) } catch { /* bloqueado */ } }

/** Guarda la primera fuente de la visita: los anuncios llegan con parámetros que se pierden al navegar. */
export function registrarFuente() {
  if (leer(sessionStorage, 'lm-fuente')) return
  const q = new URLSearchParams(location.search)
  const utm = Object.fromEntries(CAMPOS.flatMap((k) => (q.get(k) ? [[k, q.get(k)!.slice(0, 200)]] : [])))
  let ref = ''
  try { ref = document.referrer ? new URL(document.referrer).hostname : '' } catch { /* referencia inválida */ }
  const fuente = utm.utm_source || (utm.fbclid ? 'facebook' : utm.ttclid ? 'tiktok' : utm.gclid ? 'google' : ref || 'directo')
  guardar(sessionStorage, 'lm-fuente', JSON.stringify({ fuente, utm, referencia: ref }))
}

const huella = (d: Datos) => [d.nombre, d.whatsapp.replace(/\D/g, ''), d.servicio, d.cantidad, d.descripcion].map((s) => s.trim().toLowerCase()).join('|')
const VENTANA = 24 * 60 * 60 * 1000

export type Resultado = { tipo: 'ok'; folio: string } | { tipo: 'duplicado' } | { tipo: 'sin-conexion' } | { tipo: 'error' }

/** Solo devuelve 'ok' cuando el servidor confirma que guardó el prospecto. */
export async function enviar(d: Datos, paquete: string | null, trampa: string, inicio: number): Promise<Resultado> {
  if (!sitio.webhook) return { tipo: 'sin-conexion' }
  const h = huella(d)
  const previo = JSON.parse(leer(localStorage, 'lm-enviado') || 'null') as { h: string; t: number } | null
  if (previo && previo.h === h && Date.now() - previo.t < VENTANA) return { tipo: 'duplicado' }
  // El mismo id en reintentos permite que la base de datos descarte repetidos.
  const guardado = JSON.parse(leer(sessionStorage, 'lm-intento') || 'null') as { h: string; id: string } | null
  const id = guardado?.h === h ? guardado.id : crypto.randomUUID()
  guardar(sessionStorage, 'lm-intento', JSON.stringify({ h, id }))
  const origen = JSON.parse(leer(sessionStorage, 'lm-fuente') || '{}')
  const ctrl = new AbortController(); const reloj = setTimeout(() => ctrl.abort(), 20000)
  try {
    const r = await fetch(sitio.webhook, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctrl.signal,
      body: JSON.stringify({ id, ...d, paquete, ...origen, pagina: location.origin + location.pathname, sitio_web: trampa, segundos: Math.round((Date.now() - inicio) / 1000) }),
    })
    const res = await r.json().catch(() => null) as { ok?: boolean; id?: string } | null
    if (!r.ok || !res?.ok || !res.id) return { tipo: 'error' }
    guardar(localStorage, 'lm-enviado', JSON.stringify({ h, t: Date.now() }))
    return { tipo: 'ok', folio: res.id }
  } catch { return { tipo: 'error' } } finally { clearTimeout(reloj) }
}
