import { sitio } from '../config/sitio'

export const mensajes = {
  general: 'Hola, encontré el portafolio de LeadMotion y me interesa conocer sus servicios de edición de videos.',
  paquete: (videos: number) =>
    `Hola, me interesa cotizar el paquete LeadMotion de ${videos} ${videos === 1 ? 'video' : 'videos'}. Me gustaría conocer más información sobre el servicio.`,
  servicio: (nombre: string) => `Hola, me interesa el servicio de ${nombre} de LeadMotion. Me gustaría recibir una cotización.`,
  personalizado: 'Hola, me interesa cotizar un proyecto personalizado con LeadMotion. Me gustaría conocer más información sobre el servicio.',
}

const digitos = (s: string) => s.replace(/\D/g, '')
export const enlaceWhatsApp = (mensaje: string): string | null =>
  sitio.whatsapp && digitos(sitio.whatsapp).length >= 11 ? `https://wa.me/${digitos(sitio.whatsapp)}?text=${encodeURIComponent(mensaje)}` : null
