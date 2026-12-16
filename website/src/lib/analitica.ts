import { sitio } from '../config/sitio'

export type Evento = 'clic_whatsapp' | 'reproducir_portafolio' | 'seleccionar_servicio' | 'seleccionar_paquete' | 'iniciar_formulario' | 'solicitud_recibida'
type Ventana = Window & { dataLayer?: unknown[]; gtag?: (...a: unknown[]) => void; fbq?: ((...a: unknown[]) => void) & { queue?: unknown[]; callMethod?: (...a: unknown[]) => void; loaded?: boolean; version?: string; push?: unknown } }

const CLAVE = 'lm-consentimiento'
export const requiereConsentimiento = Boolean(sitio.analytics || sitio.pixel)
const leer = () => { try { return localStorage.getItem(CLAVE) } catch { return null } }
export const consentimiento = () => leer() as 'si' | 'no' | null

let cargado = false
export function cargarMedicion() {
  if (cargado || consentimiento() !== 'si') return
  cargado = true
  const w = window as Ventana
  const script = (src: string) => { const s = document.createElement('script'); s.async = true; s.src = src; document.head.append(s) }
  if (sitio.analytics) {
    w.dataLayer = w.dataLayer || []
    // gtag exige el objeto `arguments`, no un arreglo
    w.gtag = function () { w.dataLayer!.push(arguments) } // eslint-disable-line prefer-rest-params
    w.gtag('js', new Date()); w.gtag('config', sitio.analytics)
    script(`https://www.googletagmanager.com/gtag/js?id=${sitio.analytics}`)
  }
  if (sitio.pixel) {
    const f = function (...a: unknown[]) { if (f.callMethod) f.callMethod(...a); else f.queue!.push(a) } as NonNullable<Ventana['fbq']>
    f.queue = []; f.loaded = true; f.version = '2.0'; f.push = f; w.fbq = f
    script('https://connect.facebook.net/en_US/fbevents.js')
    f('init', sitio.pixel); f('track', 'PageView')
  }
}
export function decidir(v: 'si' | 'no') {
  try { localStorage.setItem(CLAVE, v) } catch { /* almacenamiento bloqueado */ }
  if (v === 'si') cargarMedicion()
}

const META: Partial<Record<Evento, string>> = { solicitud_recibida: 'Lead', clic_whatsapp: 'Contact', iniciar_formulario: 'InitiateCheckout' }
export function medir(evento: Evento, datos: Record<string, string | number> = {}) {
  window.dispatchEvent(new CustomEvent('lm:evento', { detail: { evento, ...datos } }))
  if (!cargado) return
  const w = window as Ventana
  w.gtag?.('event', evento, datos)
  if (META[evento]) w.fbq?.('track', META[evento], datos); else w.fbq?.('trackCustom', evento, datos)
}
