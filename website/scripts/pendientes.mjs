// Lista los datos comerciales y técnicos que faltan. No bloquea la compilación.
import fs from 'node:fs'
const leer = (f) => fs.readFileSync(f, 'utf8')
const s = leer('src/config/sitio.ts'), p = leer('src/config/paquetes.ts'), v = leer('src/config/portafolio.ts')
const env = ['.env', '.env.local'].filter((f) => fs.existsSync(f)).map(leer).join('\n')
const hay = (k) => Boolean(process.env[k]) || new RegExp(`^${k}=\\S`, 'm').test(env)
const falta = []
if (/WHATSAPP = null/.test(s) && !hay('VITE_WHATSAPP')) falta.push('Número de WhatsApp (src/config/sitio.ts)')
if (/^ {2}correo: null/m.test(s)) falta.push('Correo de contacto (src/config/sitio.ts)')
if (/responsable: null|domicilio: null/.test(s)) falta.push('Datos del aviso de privacidad (src/config/sitio.ts)')
if (!hay('VITE_SITE_URL')) falta.push('VITE_SITE_URL: sin ella no hay URL canónica ni sitemap')
if (/FORMULARIO = true/.test(s) && !hay('VITE_WEBHOOK_URL')) falta.push('VITE_WEBHOOK_URL: el formulario avisa que no está conectado')
if (/precio: null/.test(p)) falta.push('Precios, duración, revisiones y entrega (src/config/paquetes.ts, opcional)')
const n = (v.match(/permiso: 'pendiente', texto/g) || []).length
const comparador = /permisoComparador[^=]*= 'pendiente'/.test(v)
if (n || comparador) falta.push(`Autorización de ${n} proyectos${comparador ? ' y del antes/después' : ''} (src/config/portafolio.ts)`)
console.log(falta.length ? `\nPendiente por configurar:\n${falta.map((x) => `  - ${x}`).join('\n')}` : '\nConfiguración completa.')
