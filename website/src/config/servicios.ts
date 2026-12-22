export interface Servicio { n: string; nombre: string; texto: string; muestra: string[] }
/** `muestra` lista ids del portafolio por preferencia: se usa el primero que tenga permiso de publicación. */
export const servicios: Servicio[] = [
  { n: '01', nombre: 'Edición vertical', texto: 'Videos profesionales adaptados a Instagram Reels, TikTok, Facebook Reels y YouTube Shorts.', muestra: ['autos-mas-rapidos'] },
  { n: '02', nombre: 'Motion graphics', texto: 'Textos, estadísticas, gráficas y conceptos transformados en elementos visuales animados.', muestra: ['tu-mejor-ano'] },
  { n: '03', nombre: 'Animación 2D', texto: 'Ilustraciones y recursos animados personalizados para explicar ideas y contar historias.', muestra: ['relampago'] },
  { n: '04', nombre: 'Animación 3D', texto: 'Visualizaciones tridimensionales para contenido educativo, comercial y profesional.', muestra: ['del-plano-a-la-casa'] },
  { n: '05', nombre: 'Marca personal', texto: 'Ediciones que ayudan a profesionistas y empresarios a proyectar una identidad visual consistente.', muestra: ['de-mensajes-a-clientes', 'pareja-sana'] },
  { n: '06', nombre: 'Subtítulos dinámicos', texto: 'Subtítulos personalizados, sincronizados y diseñados para mejorar la experiencia de visualización.', muestra: ['motor-sin-aceite'] },
  { n: '07', nombre: 'Contenido educativo', texto: 'Transformación de información compleja en contenido visual comprensible.', muestra: ['cerebro-dormir'] },
  { n: '08', nombre: 'Edición publicitaria', texto: 'Videos diseñados para comunicar productos, servicios y propuestas comerciales.', muestra: ['family-fighters'] },
]
