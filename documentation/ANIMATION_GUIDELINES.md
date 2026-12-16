# Guía de animación

**Regla:** cada movimiento explica algo, orienta o muestra el oficio. Si se quita y no se pierde nada, sobra.

| Momento | Qué comunica | Técnica |
|---|---|---|
| Portada | Estás dentro del portafolio | Cilindro cóncavo de videos en CSS 3D; gira con el tiempo, el scroll y el arrastre |
| Showreel | Entrada a la pieza principal | Recorte que se abre con el scroll (ScrollTrigger) |
| Filtros | Qué se quedó y qué cambió | FLIP con la API de animaciones del navegador |
| Molar | Podemos explicar algo complejo | 95 cuadros WebP ligados al scroll y rótulos anclados a puntos reales del render |
| Antes y después | El valor de la edición | Deslizador con una demostración automática que se detiene al tocarlo |
| Beneficios | Ritmo de lectura | Cada renglón se entinta al llegar al centro |
| Proceso | Qué pasa en cada paso | Hojas apiladas con una escena cada una; solo se anima la visible |

## Límites
- Entradas de 500 a 950 ms. Respuesta a una acción: menos de 300 ms.
- Se animan solo `transform`, `opacity` y `clip-path`.
- GSAP se descarga cuando el navegador está libre. El contenido es visible aunque nunca cargue.
- Los videos se pausan fuera de pantalla. Con ahorro de datos o red lenta se usa 480p y no hay video en la portada.
- `prefers-reduced-motion`: sin reproducción automática, sin fijar secciones, molar en su cuadro final con rótulos.

## Showreel
34 segundos a 120 BPM, con cortes al pulso. Música original sintetizada en `showreel/preparar.py`, sin muestras de terceros. Solo usa producciones propias. Para cambiarlo: edita `showreel/src/Raiz.tsx` y ejecuta `bash showreel/exportar.sh`.
