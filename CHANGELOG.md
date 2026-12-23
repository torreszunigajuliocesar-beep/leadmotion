# Cambios

## 1.5.0, 22 de diciembre de 2026

- Cinco videos sobre cómo trabaja el estudio, ambientados en la propia página: «Así trabajamos», «Te escuchamos», «Tu objetivo dirige la edición», «Tú revisas» y «Tú apruebas». Están en la sección del proceso, fuera del portafolio.
- `showreel/pagina.mjs`, `showreel/src/Pagina.tsx` y `escenas3d/audio_pagina.py` los generan.

## 1.4.0, 22 de diciembre de 2026

- Cinco clips en el estilo propio «Papel vivo»: café, avión, viaje, mente y papeleo. Todos son piezas de muestra.
- Categoría nueva en el portafolio: Animación en papel.
- `escenas3d/papel.py` (motor del estilo), `audio_papel.py` (sonido sincronizado) y `montar_papel.sh`.

## 1.3.0, 22 de diciembre de 2026

- Tres piezas 3D de muestra del estudio: «Del plano a la casa», «Por dentro de un reductor» y «Una sala, tres propuestas».
- Categoría nueva en el portafolio: Arquitectura e ingeniería.
- `escenas3d/`: escenas de Blender en Python, música original y montaje automático.

## 1.2.0, 16 de diciembre de 2026

- Se publican tres videos a cámara y el antes y después, con autorización confirmada por el dueño.
- Se publica «Análisis facial».
- Corregido: al filtrar el portafolio, algunos títulos de más abajo tardaban en aparecer.

## 1.1.0, 15 de diciembre de 2026

- Publicada en GitHub Pages: https://torreszunigajuliocesar-beep.github.io/leadmotion/
- `npm run publicar` para actualizarla.
- Contacto directo por WhatsApp: todos los botones de cotizar abren la conversación con su mensaje escrito.
- Formulario apagado con `FORMULARIO = false`. El código y el flujo de n8n se conservan.

## 1.0.0, 15 de diciembre de 2026

Primera versión completa.

### Incluye
- Logotipo, isotipo e icono originales.
- Portafolio recuperado: 17 proyectos y un antes y después; 13 publicables y el resto a la espera de autorización.
- Showreel de 34 segundos con música original, en horizontal y vertical.
- Landing de una página: portada, showreel, portafolio con filtros, salud, antes y después, 8 servicios, beneficios, paquetes, proceso y formulario.
- WhatsApp con mensajes según la sección, medición con consentimiento, SEO y datos estructurados.
- Flujo de n8n, esquema de PostgreSQL y publicación manual en GitHub Pages.

### Corregido durante las pruebas
- Desborde horizontal en móvil que sacaba el menú de la pantalla.
- Imágenes iniciales con ruta absoluta, que habrían fallado en GitHub Pages.
- Foco que se perdía al cerrar un proyecto en pantallas táctiles.
- Letras recortadas en los títulos del showreel y molar cortado en el borde del cuadro.
- Botón flotante encima de los campos del formulario.

### Resultados medidos (equipo local, Chrome)
| Prueba | Resultado |
|---|---|
| Navegador, escritorio y móvil (`npm test`) | 44 de 44 |
| Validación, Telegram y base de datos | 8 de 8 |
| Lighthouse móvil, 3 corridas | 100 rendimiento, 100 accesibilidad, 100 prácticas, 100 SEO |
| Lighthouse escritorio | 100 en las cuatro |
| LCP móvil simulado | 1.5 a 1.7 s |

**Sin probar:** el flujo no se ha ejecutado dentro de un n8n en marcha. Se comprobó su código de validación y su SQL contra un PostgreSQL embebido, y que todos los nodos, versiones y parámetros existen en `n8n-nodes-base` 3.6.3. Tampoco se han enviado mensajes reales de Telegram ni correos.

Son mediciones de laboratorio contra un servidor local; en internet variarán según el hosting.
