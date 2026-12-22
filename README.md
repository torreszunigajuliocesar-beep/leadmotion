# LeadMotion, Creative Video Studio

Landing page para captar clientes de paquetes de video. «Tú grabas. Nosotros hacemos que destaques.»

**En línea:** https://torreszunigajuliocesar-beep.github.io/leadmotion/

## Verla en tu computadora

```powershell
cd website
npm install
npm run dev
```

| Comando (dentro de `website`) | Qué hace |
|---|---|
| `npm run dev` | Desarrollo. Muestra también los trabajos sin autorización, con su sello. |
| `npm run build:revision` y `npm run preview:revision` | Versión interna completa en http://localhost:4174, marcada como no indexable. |
| `npm run build` y `npm run preview` | Versión publicable en http://localhost:4173. Excluye y borra lo que no tiene permiso. |
| `npm run publicar` | Compila la versión pública y actualiza la página en internet. |
| `npm run pendientes` | Lista de datos que faltan. |
| `npm test` | Pruebas de navegador en escritorio y móvil (requiere Chrome). |
| `node pruebas/contacto.mjs` | Comprueba que cada botón abre WhatsApp (con `npm run preview:revision` abierto). |
| `node pruebas/automatizacion.mjs` | Pruebas de validación, formato de Telegram y base de datos. |
| `node pruebas/lighthouse.mjs` | Lighthouse (con `npm run preview` abierto en otra terminal). |

## Dónde se edita cada cosa

| Quiero cambiar | Archivo |
|---|---|
| WhatsApp, correo, redes, aviso de privacidad | `website/src/config/sitio.ts` |
| Encender o apagar el formulario | `FORMULARIO` en `website/src/config/sitio.ts` (hoy apagado: todo va a WhatsApp) |
| Paquetes, precios, revisiones, entrega | `website/src/config/paquetes.ts` |
| Servicios | `website/src/config/servicios.ts` |
| Proyectos, textos y permisos | `website/src/config/portafolio.ts` |
| Webhook, medición, URL del sitio, CDN | `website/.env.local` (copiar de `.env.example`) |

Un valor en `null` es un dato pendiente: la página funciona sin él y no lo inventa.

## Carpetas

- `website/` sitio (React, TypeScript, Vite, Tailwind, GSAP)
- `automation/` flujo de n8n, validación y esquema de la base de datos
- `branding/` logotipo, isotipo e icono en SVG
- `portfolio/` copias maestras por categoría (los originales no se tocaron)
- `escenas3d/` piezas 3D para profesionistas: `bash cola.sh escena` renderiza en Blender y `bash montar.sh escena` agrega títulos y música. Clips de papel: `papel_*.py`, `audio_papel.py` y `montar_papel.sh`
- `showreel/` proyecto Remotion del showreel y su música original
- `documentation/` guías

`portfolio` y `showreel` son enlaces a `D:\LEADMOTION\`, porque el disco C: estaba lleno. Se usan igual que cualquier carpeta.

## Guías

[Marca](documentation/BRAND_GUIDELINES.md) · [Diseño](documentation/DESIGN_SYSTEM.md) · [Animación](documentation/ANIMATION_GUIDELINES.md) · [Marketing](documentation/MARKETING_STRATEGY.md) · [Despliegue y n8n](documentation/DEPLOYMENT.md) · [Agentes](AGENTS.md) · [Cambios](CHANGELOG.md)
