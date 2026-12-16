/**
 * CONFIGURACIÓN GENERAL DE LEADMOTION
 * Lo que está en `null` es un dato pendiente: la página funciona sin él y nunca lo inventa.
 * `npm run pendientes` imprime la lista de lo que falta.
 */
const env = import.meta.env

/** Solo dígitos con lada internacional: '52' + 10 dígitos. También se puede dar con VITE_WHATSAPP. */
const WHATSAPP = '526624133358' as string | null

/** false: sin formulario, todos los botones de cotizar abren WhatsApp. true: vuelve el formulario (necesita VITE_WEBHOOK_URL). */
const FORMULARIO = false as boolean

export const sitio = {
  nombre: 'LeadMotion',
  formulario: FORMULARIO || env.VITE_FORMULARIO === 'si',
  descriptor: 'Creative Video Studio',

  whatsapp: (env.VITE_WHATSAPP as string | undefined) || WHATSAPP,
  correo: null as string | null,
  redes: {
    instagram: null as string | null,
    tiktok: null as string | null,
    facebook: null as string | null,
    youtube: null as string | null,
  },

  /** Aviso de privacidad: completar antes de publicar. */
  privacidad: {
    responsable: null as string | null,
    domicilio: null as string | null,
    correo: null as string | null,
    actualizado: null as string | null,
  },

  /** Variables de entorno (.env.local o secretos del despliegue). */
  webhook: (env.VITE_WEBHOOK_URL as string | undefined) || null,
  analytics: (env.VITE_GA_ID as string | undefined) || null,
  pixel: (env.VITE_META_PIXEL_ID as string | undefined) || null,
  /** Base de los videos: relativa para que funcione en una subruta (GitHub Pages), o la URL de un CDN. */
  medios: (env.VITE_MEDIA_URL as string | undefined) || './media/',
}

/** Modo de revisión: `npm run dev` y `npm run build:revision`. Muestra también los trabajos sin autorización. */
export const REVISION = env.DEV || env.MODE === 'revision'

export const medio = (ruta: string) => sitio.medios.replace(/\/?$/, '/') + ruta
