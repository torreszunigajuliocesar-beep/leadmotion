# Guía para agentes y colaboradores

## Reglas que no se negocian
1. No modificar ni borrar los archivos originales de los proyectos. Se trabaja con copias en `portfolio/`.
2. No inventar trabajos, clientes, testimonios, métricas, precios, plazos ni números de contacto. Dato desconocido = `null` en la configuración.
3. No prometer viralidad, seguidores ni ventas. No hacer afirmaciones médicas.
4. No publicar a personas o marcas de clientes sin permiso escrito. `permiso: 'pendiente'` las deja fuera de `npm run build`.
5. Nada de tokens en el frontend. Todo lo que empieza con `VITE_` es público.
6. No hablar de suscripciones ni mensualidades. Se venden cantidades de videos.
7. No publicar el sitio ni contratar servicios sin autorización expresa del dueño.

## Roles
| Rol | Responsable de | Archivos |
|---|---|---|
| Dirección creativa | Coherencia de marca y copys | `branding/`, `documentation/BRAND_GUIDELINES.md` |
| Diseño de interfaz | Componentes, móvil, accesibilidad | `website/src/estilos.css`, `website/src/ui/` |
| Desarrollo | Secciones, rendimiento, SEO | `website/src/`, `website/scripts/construir.mjs` |
| Motion | Showreel, secuencias, transiciones | `showreel/`, `escenas3d/`, `website/scripts/secuencia_molar.py` |
| Portafolio | Selección, compresión, permisos | `portfolio/fuentes.json`, `website/src/config/portafolio.ts` |
| Automatización | Webhook, base, avisos | `automation/` |
| Calidad | Pruebas antes de entregar | `website/pruebas/` |

En la primera versión todos los roles se hicieron en una sola sesión.

## Antes de dar algo por terminado
`npm run build`, `npm test`, `node pruebas/automatizacion.mjs` y revisión visual a 390 y 1440 px. Reportar los números reales.

## Agregar un proyecto al portafolio
1. Copia el video a `portfolio/<categoría>/` y agrega su registro en `portfolio/fuentes.json`.
2. Ejecuta `python website/scripts/procesar_media.py`: genera 720p, 480p, vista previa y portadas.
3. Agrega la ficha en `website/src/config/portafolio.ts` con su `permiso` real.

## Detalles que ya costaron tiempo
- Los textos `.sr-only` dentro de un carrusel necesitan que el carrusel tenga `position: relative`; si no, ensanchan la página en móvil.
- Las rutas de medios deben ser relativas (`./media/`). Con `/media/` fallan en GitHub Pages.
- `automation/flujo-n8n.json` se genera: edita `validar.js` y ejecuta `node automation/construir.mjs`.
