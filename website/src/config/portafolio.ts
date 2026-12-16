import { REVISION } from './sitio'

export const categorias = ['Marca personal', 'Odontología y salud', 'Motion graphics', 'Animación 2D', 'Animación 3D', 'Publicidad', 'Contenido educativo'] as const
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
  { id: 'anatomia-molar', nombre: 'Anatomía de un molar', categorias: ['Odontología y salud', 'Animación 3D', 'Contenido educativo'], tecnicas: ['Modelado 3D', 'Corte anatómico', 'Rótulos anclados'], seg: 17, permiso: 'propio', texto: 'Un molar que gira, se abre y muestra esmalte, dentina y pulpa con rótulos que siguen cada estructura.' },
  { id: 'respiracion-bucal', nombre: 'Respiración bucal en niños', categorias: ['Odontología y salud', 'Animación 3D', 'Contenido educativo'], tecnicas: ['Personaje 3D', 'Diagramas animados', 'Subtítulos dinámicos', 'Diseño sonoro'], seg: 68, permiso: 'propio', texto: 'Pieza de muestra para una clínica: tres señales que un padre puede reconocer en casa. El paciente es un personaje 3D.' },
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
  { id: 'de-mensajes-a-clientes', nombre: 'De mensajes a clientes', categorias: ['Marca personal', 'Motion graphics'], tecnicas: ['Edición a cámara', 'Pantalla dividida', 'Motion graphics', 'Color y audio'], seg: 40, permiso: 'pendiente', texto: 'Una toma con el celular convertida en pieza de marca personal, con gráficos que siguen el argumento.' },
  { id: 'el-cliente-barato', nombre: 'El cliente barato', categorias: ['Marca personal', 'Motion graphics'], tecnicas: ['Edición a cámara', 'Ilustración animada', 'Subtítulos dinámicos'], seg: 78, permiso: 'pendiente', texto: 'Parte de una serie de diez videos con la misma identidad visual de principio a fin.' },
  { id: 'sistema-de-prospeccion', nombre: 'Un sistema de prospección', categorias: ['Marca personal'], tecnicas: ['Edición a cámara', 'Rótulos animados', 'Subtítulos dinámicos'], seg: 66, permiso: 'pendiente', texto: 'Presentador a cámara con rótulos que resumen cada idea sin tapar el rostro.' },
  { id: 'analisis-facial', nombre: 'Análisis facial', categorias: ['Odontología y salud', 'Motion graphics'], tecnicas: ['Rastreo de puntos', 'Trazos animados', 'Subtítulos dinámicos'], seg: 32, permiso: 'pendiente', texto: 'Proporciones del rostro dibujadas sobre una fotografía para explicar una valoración de ortodoncia.' },
]

const orden = ['de-mensajes-a-clientes']
export const proyectos = todos
  .filter((p) => REVISION || p.permiso !== 'pendiente')
  .sort((a, b) => Number(orden.includes(b.id) && REVISION) - Number(orden.includes(a.id) && REVISION))

/** El comparador usa la grabación de un cliente: cambiar a 'autorizado' cuando exista el permiso por escrito. */
export const permisoComparador: Proyecto['permiso'] = 'pendiente'
export const comparadorVisible = REVISION || (permisoComparador as string) !== 'pendiente'
