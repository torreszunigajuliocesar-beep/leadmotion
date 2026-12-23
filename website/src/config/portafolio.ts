import { REVISION } from './sitio'

export const categorias = ['Marca personal', 'Odontología y salud', 'Animación en papel', 'Arquitectura e ingeniería', 'Motion graphics', 'Animación 2D', 'Animación 3D', 'Publicidad', 'Contenido educativo'] as const
export type Categoria = (typeof categorias)[number]

/**
 * permiso: 'propio'     producción del estudio, se publica.
 *          'autorizado' el cliente dio permiso por escrito, se publica.
 *          'pendiente'  aparece una persona o marca de cliente sin permiso registrado. Solo se ve en modo
 *                       revisión; `npm run build` la excluye y borra sus archivos del resultado.
 */
export interface Proyecto {
  id: string; nombre: string; categorias: Categoria[]; tecnicas: string[]; texto: string; seg: number
  permiso: 'propio' | 'autorizado' | 'pendiente'
}

const todos: Proyecto[] = [
  { id: 'una-hoja-un-cafe', nombre: 'Una hoja, un café', categorias: ['Animación en papel', 'Animación 3D', 'Publicidad'], tecnicas: ['Hoja que se transforma', 'Teatro de papel', 'Stop motion digital', 'Sonido sincronizado'], seg: 12, permiso: 'propio', texto: 'Pieza de muestra para cafeterías y restaurantes: una hoja se enrolla, se vuelve vaso y termina en un café servido.' },
  { id: 'la-idea-que-despega', nombre: 'La idea que despega', categorias: ['Animación en papel', 'Animación 3D', 'Publicidad', 'Motion graphics'], tecnicas: ['Papel que se dobla', 'Parallax', 'Stop motion digital', 'Sonido sincronizado'], seg: 12, permiso: 'propio', texto: 'Pieza de muestra para emprendedores: una bola de papel se alisa, se dobla en avión y vuela sobre la ciudad.' },
  { id: 'un-libro-un-viaje', nombre: 'Un libro, un viaje', categorias: ['Animación en papel', 'Animación 3D', 'Publicidad'], tecnicas: ['Libro desplegable', 'Capas de papel', 'Stop motion digital', 'Sonido sincronizado'], seg: 12, permiso: 'propio', texto: 'Pieza de muestra para agencias de viajes y hoteles: un libro se abre y levanta una playa completa.' },
  { id: 'lo-que-hay-dentro', nombre: 'Lo que hay dentro', categorias: ['Animación en papel', 'Animación 3D', 'Odontología y salud'], tecnicas: ['Papel por capas', 'Profundidad real', 'Stop motion digital', 'Sonido sincronizado'], seg: 12, permiso: 'propio', texto: 'Pieza de muestra para psicología y bienestar: las capas se abren una a una y dentro crece un jardín.' },
  { id: 'del-papeleo-al-orden', nombre: 'Del papeleo al orden', categorias: ['Animación en papel', 'Animación 3D', 'Publicidad', 'Motion graphics'], tecnicas: ['Papeles en vuelo', 'Rótulos de papel', 'Stop motion digital', 'Sonido sincronizado'], seg: 12, permiso: 'propio', texto: 'Pieza de muestra para contadores y abogados: decenas de hojas sueltas terminan ordenadas en tres pilas.' },
  { id: 'del-plano-a-la-casa', nombre: 'Del plano a la casa', categorias: ['Arquitectura e ingeniería', 'Animación 3D', 'Publicidad'], tecnicas: ['Modelado 3D', 'Construcción animada', 'Iluminación de día a noche', 'Música original'], seg: 17, permiso: 'propio', texto: 'Pieza de muestra para arquitectos e inmobiliarias: el plano se dibuja, los muros suben, entran los materiales y se encienden las luces.' },
  { id: 'una-sala-tres-propuestas', nombre: 'Una sala, tres propuestas', categorias: ['Arquitectura e ingeniería', 'Animación 3D', 'Publicidad'], tecnicas: ['Modelado 3D', 'Cambio de materiales', 'Iluminación de día a noche', 'Diseño sonoro'], seg: 17, permiso: 'propio', texto: 'Pieza de muestra para interioristas: la sala se amuebla sola y un barrido de luz cambia toda la paleta en segundos.' },
  { id: 'anatomia-molar', nombre: 'Anatomía de un molar', categorias: ['Odontología y salud', 'Animación 3D', 'Contenido educativo'], tecnicas: ['Modelado 3D', 'Corte anatómico', 'Rótulos anclados'], seg: 17, permiso: 'propio', texto: 'Un molar que gira, se abre y muestra esmalte, dentina y pulpa con rótulos que siguen cada estructura.' },
  { id: 'respiracion-bucal', nombre: 'Respiración bucal en niños', categorias: ['Odontología y salud', 'Animación 3D', 'Contenido educativo'], tecnicas: ['Personaje 3D', 'Diagramas animados', 'Subtítulos dinámicos', 'Diseño sonoro'], seg: 68, permiso: 'propio', texto: 'Pieza de muestra para una clínica: tres señales que un padre puede reconocer en casa. El paciente es un personaje 3D.' },
  { id: 'por-dentro-de-un-reductor', nombre: 'Por dentro de un reductor', categorias: ['Arquitectura e ingeniería', 'Animación 3D', 'Contenido educativo'], tecnicas: ['Modelado mecánico', 'Despiece animado', 'Rótulos anclados', 'Diseño sonoro'], seg: 17, permiso: 'propio', texto: 'Pieza de muestra para ingenieros y fabricantes: un reductor planetario 4:1 se desarma, muestra cómo engrana y vuelve a cerrar.' },
  { id: 'family-fighters', nombre: 'Family Fighters', categorias: ['Publicidad', 'Animación 2D'], tecnicas: ['Animación de personajes', 'Guion publicitario', 'Voz y efectos'], seg: 21, permiso: 'propio', texto: 'Anuncio de 21 segundos para un videojuego personalizado: una abuela, una chancla y una revancha.' },
  { id: 'cerebro-dormir', nombre: '¿Tu cerebro se apaga al dormir?', categorias: ['Animación 3D', 'Contenido educativo', 'Odontología y salud'], tecnicas: ['Personajes 3D', 'Iluminación', 'Voces', 'Subtítulos dinámicos'], seg: 57, permiso: 'propio', texto: 'Qué hace el cerebro mientras duermes, contado por dos personajes para verse en familia.' },
  { id: 'autos-mas-rapidos', nombre: 'Los autos más rápidos', categorias: ['Motion graphics', 'Animación 3D'], tecnicas: ['3D estilizado', 'Datos animados', 'Subtítulos dinámicos', 'Diseño sonoro'], seg: 84, permiso: 'propio', texto: 'Una clasificación de récords en la que cada cifra entra con su auto en movimiento.' },
  { id: 'luma', nombre: 'Luma, la farolita', categorias: ['Animación 2D'], tecnicas: ['Ilustración', 'Animación de personaje', 'Parallax', 'Narración'], seg: 56, permiso: 'propio', texto: 'Cuento corto sobre aprender a pedir ayuda, con una farolita que alumbra a todos menos a sí misma.' },
  { id: 'sumar-del-1-al-10', nombre: 'Sumar del 1 al 10', categorias: ['Animación 3D', 'Contenido educativo'], tecnicas: ['Personajes 3D', 'Tipografía 3D', 'Voces'], seg: 57, permiso: 'propio', texto: 'El truco de las parejas que suman once, explicado con bloques que se acomodan solos.' },
  { id: 'tu-mejor-ano', nombre: '¿Y si 2027 es tu mejor año?', categorias: ['Motion graphics', 'Animación 2D', 'Contenido educativo'], tecnicas: ['Motion graphics', 'Gráficas animadas', 'Subtítulos dinámicos'], seg: 55, permiso: 'propio', texto: 'Estudios sobre hábitos y metas convertidos en escenas que se entienden sin sonido.' },
  { id: 'carita-de-perro', nombre: 'La carita de tu perro', categorias: ['Animación 3D', 'Contenido educativo'], tecnicas: ['Personajes 3D', 'Infografía animada', 'Subtítulos dinámicos'], seg: 38, permiso: 'propio', texto: 'Por qué no puedes resistirte cuando levanta las cejas, con un perro y un lobo en 3D.' },
  { id: 'relampago', nombre: 'Relámpago', categorias: ['Animación 2D'], tecnicas: ['Ilustración', 'Animación de personaje', 'Narración'], seg: 60, permiso: 'propio', texto: 'Un avión de juguete que vuela tres metros y una historia sobre empezar aunque no salga perfecto.' },
  { id: 'motor-sin-aceite', nombre: '¿Qué le pasa a un motor sin aceite?', categorias: ['Motion graphics', 'Contenido educativo'], tecnicas: ['Visualización 3D', 'Motion graphics', 'Subtítulos dinámicos'], seg: 53, permiso: 'propio', texto: 'El interior de un motor, transparente, para ver el daño minuto a minuto.' },
  { id: 'pareja-sana', nombre: 'Tres gestos de una pareja sana', categorias: ['Motion graphics', 'Animación 2D', 'Odontología y salud'], tecnicas: ['Ilustración', 'Datos animados', 'Subtítulos dinámicos'], seg: 49, permiso: 'propio', texto: 'Psicología de pareja con metáforas visuales: un puente, una taza rota, una cuerda.' },
  { id: 'por-que-sentimos-miedo', nombre: '¿Por qué sentimos miedo?', categorias: ['Animación 3D', 'Contenido educativo', 'Odontología y salud'], tecnicas: ['Personajes 3D', 'Anatomía simplificada', 'Voces'], seg: 57, permiso: 'propio', texto: 'La amígdala, el corazón y una sombra en la pared: el miedo explicado para niños.' },
  { id: 'de-mensajes-a-clientes', nombre: 'De mensajes a clientes', categorias: ['Marca personal', 'Motion graphics'], tecnicas: ['Edición a cámara', 'Pantalla dividida', 'Motion graphics', 'Color y audio'], seg: 40, permiso: 'autorizado', texto: 'Una toma con el celular convertida en pieza de marca personal, con gráficos que siguen el argumento.' },
  { id: 'el-cliente-barato', nombre: 'El cliente barato', categorias: ['Marca personal', 'Motion graphics'], tecnicas: ['Edición a cámara', 'Ilustración animada', 'Subtítulos dinámicos'], seg: 78, permiso: 'autorizado', texto: 'Parte de una serie de diez videos con la misma identidad visual de principio a fin.' },
  { id: 'sistema-de-prospeccion', nombre: 'Un sistema de prospección', categorias: ['Marca personal'], tecnicas: ['Edición a cámara', 'Rótulos animados', 'Subtítulos dinámicos'], seg: 66, permiso: 'autorizado', texto: 'Presentador a cámara con rótulos que resumen cada idea sin tapar el rostro.' },
  { id: 'analisis-facial', nombre: 'Análisis facial', categorias: ['Odontología y salud', 'Motion graphics'], tecnicas: ['Rastreo de puntos', 'Trazos animados', 'Subtítulos dinámicos'], seg: 32, permiso: 'autorizado', texto: 'Proporciones del rostro dibujadas sobre una fotografía para explicar una valoración de ortodoncia.' },
]

const orden = ['de-mensajes-a-clientes']
export const proyectos = todos
  .filter((p) => REVISION || p.permiso !== 'pendiente')
  .sort((a, b) => Number(orden.includes(b.id)) - Number(orden.includes(a.id)))

/** El comparador usa la grabación de un cliente. Autorizado según confirmó el dueño del estudio el 16 de diciembre de 2026. */
export const permisoComparador: Proyecto['permiso'] = 'autorizado'
export const comparadorVisible = REVISION || (permisoComparador as string) !== 'pendiente'

/** Videos que explican cómo trabaja el estudio. Van en la sección del proceso, no en el portafolio: no son trabajos. */
export type VideoProceso = Omit<Proyecto, 'categorias'> & { categorias: string[] }
const deProceso = (id: string, nombre: string, texto: string): VideoProceso => ({ id, nombre, texto, categorias: ['Nuestro proceso'], tecnicas: [], seg: 15, permiso: 'propio' })
export const videosProceso = [
  deProceso('asi-trabajamos', 'Así trabajamos', 'Te escuchamos, editamos según tu objetivo, revisas el resultado y lo apruebas o hacemos cambios.'),
  deProceso('te-escuchamos', 'Te escuchamos', 'Nos cuentas qué buscas y de ahí salen el objetivo, el tema y el estilo de tu video.'),
  deProceso('tu-objetivo-dirige', 'Tu objetivo dirige la edición', 'El mismo material cambia según lo que quieras lograr: vender, explicar o inspirar.'),
  deProceso('tu-revisas', 'Tú revisas', 'Señalas lo que quieres ajustar y el video cambia contigo.'),
  deProceso('tu-apruebas', 'Tú apruebas', 'Si algo no te convence, hacemos los cambios. Tú tienes la última palabra.'),
]
