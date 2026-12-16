/**
 * PAQUETES POR CANTIDAD (sin suscripciones ni cobros recurrentes)
 * Los campos en `null` no se muestran en la página. Al llenarlos aparecen solos en la tarjeta.
 */
export interface Paquete {
  id: string
  nombre: string
  videos: number
  ideal: string
  incluye: string[]
  boton: string
  recomendado?: boolean
  /** Texto libre, por ejemplo 'Desde $0,000 MXN'. */
  precio: string | null
  /** Duración máxima por video. */
  duracionMaxima: string | null
  revisiones: string | null
  entrega: string | null
  adicionales: string[]
}
const pendiente = { precio: null, duracionMaxima: null, revisiones: null, entrega: null, adicionales: [] as string[] }

export const paquetes: Paquete[] = [
  {
    id: 'individual', nombre: 'VIDEO INDIVIDUAL', videos: 1, boton: 'COTIZAR 1 VIDEO',
    ideal: 'Ideal para probar nuestros servicios o desarrollar un proyecto específico.',
    incluye: ['Edición vertical', 'Cortes dinámicos', 'Subtítulos personalizados', 'Corrección de color', 'Tratamiento de audio', 'Exportación en Full HD'],
    ...pendiente,
  },
  {
    id: 'starter', nombre: 'LEADMOTION STARTER', videos: 4, boton: 'COTIZAR 4 VIDEOS',
    ideal: 'Ideal para profesionistas que desean comenzar a crear contenido de calidad.',
    incluye: ['Edición profesional', 'Subtítulos dinámicos', 'Transiciones', 'Corrección de color', 'Diseño visual personalizado', 'Exportación Full HD'],
    ...pendiente,
  },
  {
    id: 'pro', nombre: 'LEADMOTION PRO', videos: 8, boton: 'COTIZAR 8 VIDEOS', recomendado: true,
    ideal: 'Ideal para marcas personales y negocios que buscan desarrollar una identidad audiovisual profesional.',
    incluye: ['Edición vertical avanzada', 'Subtítulos dinámicos', 'Motion graphics básicos', 'Recursos visuales personalizados', 'Diseño sonoro', 'Identidad visual consistente', 'Exportación Full HD'],
    ...pendiente,
  },
  {
    id: 'studio', nombre: 'LEADMOTION STUDIO', videos: 12, boton: 'COTIZAR 12 VIDEOS',
    ideal: 'Ideal para empresas y profesionistas que necesitan un volumen mayor de contenido.',
    incluye: ['Edición profesional avanzada', 'Motion graphics', 'Recursos animados', 'Animaciones 2D según el alcance acordado', 'Identidad visual personalizada', 'Diseño sonoro', 'Exportación Full HD'],
    ...pendiente,
  },
]

export const personalizado = {
  nombre: 'PROYECTOS PERSONALIZADOS',
  ideal: 'Para clientes con necesidades específicas.',
  incluye: ['Animaciones 3D', 'Animaciones médicas y odontológicas', 'Motion graphics avanzados', 'Producción publicitaria', 'Videos educativos', 'Paquetes de cantidades personalizadas'],
  boton: 'SOLICITAR COTIZACIÓN PERSONALIZADA',
}
