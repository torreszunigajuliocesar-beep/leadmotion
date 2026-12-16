# Despliegue y conexión

**Estado actual:** el contacto es solo por WhatsApp. Las secciones 2 y 3 (base de datos y n8n) hacen falta únicamente si activas el formulario con `FORMULARIO = true` en `website/src/config/sitio.ts`.

## 1. Datos del sitio
Copia `website/.env.example` a `website/.env.local` y llena lo que tengas. Completa correo, redes y aviso de privacidad en `website/src/config/sitio.ts`. `npm run pendientes` dice qué falta.

## 2. Base de datos
Sirve cualquier PostgreSQL 13 o superior (Supabase, Neon o el de tu servidor). Ejecuta `automation/esquema.sql` una vez: crea `prospectos`, su historial de estados y las restricciones. La tabla queda cerrada a la API pública.

Estados: Nuevo, Contactado, Cotización enviada, En negociación, Cliente confirmado, Proyecto en edición, Proyecto entregado, No interesado. Se cambian editando la columna `estado`; cada cambio queda en `prospectos_historial`.

## 3. n8n
1. **Workflows > Import from file** y elige `automation/flujo-n8n.json`.
2. Nodo **Formulario del sitio**: en *Allowed Origins* escribe la dirección exacta de tu página, por ejemplo `https://usuario.github.io` (sin ruta ni diagonal final).
3. Nodos **Guardar prospecto** y **Marcar aviso enviado**: elige tu credencial de Postgres.
4. Nodo **Aviso por Telegram**: crea un bot con @BotFather y guarda el token como credencial de n8n, nunca en el sitio. Escríbele un mensaje al bot para que pueda responderte.
5. Nodo **Destinos**: escribe el `chat_id`, el correo que recibe y el remitente.
6. Nodo **Aviso por correo**: elige tu credencial SMTP. Si no vas a usar correo, desactívalo.
7. Activa el flujo, copia la *Production URL* del webhook y ponla en `VITE_WEBHOOK_URL`.

8. Haz un envío real antes de anunciar: este flujo todavía no se ha ejecutado en un n8n en marcha.

Orden del flujo: recibe, valida otra vez en el servidor (campo trampa, tiempo mínimo, formato y consentimiento), guarda y **solo entonces** confirma a la página. Después avisa por Telegram y correo. Si un aviso falla, el prospecto ya está guardado y `telegram_en` queda vacío para encontrarlo.

Si cambias `validar.js`, ejecuta `node automation/construir.mjs` y vuelve a importar.

## 4. GitHub Pages

**Publicado en** https://torreszunigajuliocesar-beep.github.io/leadmotion/ desde la rama `gh-pages`. Para actualizarlo: `npm run publicar` dentro de `website`. La dirección se toma de `VITE_SITE_URL` en `website/.env.local`.

Lo siguiente es una alternativa, por si prefieres publicar con GitHub Actions:

El flujo `.github/workflows/deploy.yml` solo corre cuando tú lo inicias.

1. Crea el repositorio con el contenido de `LEADMOTION/`. `.gitignore` deja fuera los masters, el inventario y los videos de personas sin autorización. Revisa `git status` antes del primer commit.
2. **Settings > Pages > Source: GitHub Actions.**
3. **Settings > Secrets and variables > Actions > Variables:** `VITE_SITE_URL`, `VITE_WHATSAPP`, `VITE_WEBHOOK_URL` y, si los usas, `VITE_GA_ID`, `VITE_META_PIXEL_ID`, `VITE_MEDIA_URL`.
4. **Actions > Publicar sitio > Run workflow.**

GitHub Pages en un repositorio privado requiere un plan de pago; en uno público, todo lo que subas es visible.

## 5. Hostinger o dominio propio
Ejecuta `npm run build` con `VITE_SITE_URL` definido y sube el contenido de `website/dist/` a `public_html`. No necesita Node en el servidor. Activa HTTPS. Las rutas son relativas, así que funciona en la raíz o en una subcarpeta.

Al cambiar de dominio actualiza `VITE_SITE_URL`, vuelve a compilar y cambia *Allowed Origins* en n8n.

## 6. CDN de videos (opcional)
El sitio pesa unos 110 MB, casi todo video que se descarga solo al reproducirse. Si crece el tráfico, sube `website/public/media/` a un CDN con soporte de rangos y CORS y define `VITE_MEDIA_URL`. No hay nada contratado.

## 7. Medición
Con `VITE_GA_ID` o `VITE_META_PIXEL_ID` aparece un aviso y los scripts se cargan solo si la persona acepta. Sin ellos no hay aviso ni rastreo.

## Lista final
- [ ] `npm run pendientes` sin faltantes importantes
- [ ] `npm test` sin fallas
- [ ] Envío real desde el celular: aparece en la base, en Telegram y en el correo
- [ ] WhatsApp abre con el número correcto
- [ ] Vista previa del enlace al compartirlo en WhatsApp
- [ ] Aviso de privacidad revisado
