# Sistema de diseño

Los valores viven en `website/src/estilos.css`.

## Principios
1. **La obra primero.** Los videos aportan color y movimiento; la interfaz es negra, plana y sin adornos.
2. **Esquinas rectas.** Solo son circulares los controles de reproducción, flechas y cierre.
3. **Dos cambios de luz.** Beneficios (blanco) y Formulario (lima) son las únicas secciones que rompen el negro.
4. **Móvil primero.** Todo se diseñó a 390 px y se amplió. Se prueba desde 320 hasta 1920 px.
5. **Sin relleno.** No hay contadores, logotipos de clientes ni testimonios porque no existen datos comprobables.

## Escala
- Titular de portada: de `2.5rem` a `7.6rem`. Titular de sección: de `2.15rem` a `5.5rem`. Texto: 17 px, interlineado 1.62.
- Contenedor de 1680 px con margen de 20 a 72 px. Separación vertical de sección: 80 a 168 px.
- Curva única: `cubic-bezier(.16, 1, .3, 1)`.

## Componentes
| Componente | Regla |
|---|---|
| Botón | Lima: acción principal. Línea: secundaria. Blanco: dentro de tarjetas. Negro: sobre lima. Altura mínima 44 px. |
| Tarjeta de proyecto | 9:16, sin marco. Reproduce al pasar el cursor; en táctil, al quedar centrada. |
| Paquete | El número es el héroe y se dibuja un cuadro vertical por cada video. Pro va en lima. |
| Campo | Borde de 2 px, 54 px de alto, 16 px de texto (evita el zoom de iOS). El error se lee bajo el campo. |
| Comparador | Un solo archivo con ambas versiones lado a lado: nunca se desfasan. Se opera con teclado. |

## Accesibilidad
Contraste AA, foco visible de 3 px, diálogo nativo con Escape y retorno de foco, formulario con errores asociados y alternativa estática con movimiento reducido. Se verifica con axe en `npm test`.

## Referencias estudiadas
De estos estudios se tomaron principios, no diseños, textos ni recursos:

| Sitio | Principio |
|---|---|
| [Buck](https://buck.co), [Giant Ant](https://giantant.ca) | La interfaz casi desaparece; el trabajo manda |
| [MVSM](https://mvsm.com), [Ordinary Folk](https://ordinaryfolk.co) | Posicionamiento en una sola frase y retículas irregulares |
| [Lusion](https://lusion.co), [Active Theory](https://activetheory.net) | Un momento tridimensional memorable con propósito |
| [Trionn](https://trionn.com), [Unseen Studio](https://unseen.co) | Tipografía grande, ritmo de claro y oscuro, llamada a la acción siempre a la mano |
