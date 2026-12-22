// Pruebas de navegador en escritorio y móvil. Uso: npm test
// Compila una versión temporal con un número ficticio (00...) y un webhook local; no toca tu configuración.
import AxeBuilder from '@axe-core/playwright'
import { chromium } from 'playwright'
import { execSync } from 'node:child_process'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { servidor } from './servidor-prospectos.mjs'

const FICHAS = (fs.readFileSync('src/config/portafolio.ts', 'utf8').match(/^  \{ id: /gm) || []).length
const NUM = '520000000000', DIR = 'dist-prueba', BASE = '/leadmotion/' // subruta, como en GitHub Pages
if (!process.argv.includes('--sin-compilar')) execSync(`node scripts/construir.mjs --revision --salida=${DIR}`, { stdio: 'ignore', env: { ...process.env, VITE_FORMULARIO: 'si', VITE_WHATSAPP: NUM, VITE_WEBHOOK_URL: 'http://localhost:5678/prueba', VITE_GA_ID: 'G-PRUEBA', VITE_META_PIXEL_ID: '000' } })
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.mp4': 'video/mp4', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.png': 'image/png', '.webmanifest': 'application/manifest+json' }
const web = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]); if (!u.startsWith(BASE)) return r.writeHead(404).end()
  const f = path.join(DIR, u.slice(BASE.length) || 'index.html'); if (!fs.existsSync(f)) return r.writeHead(404).end()
  const t = fs.statSync(f).size, h = { 'Content-Type': tipos[path.extname(f)] || 'application/octet-stream', 'Accept-Ranges': 'bytes' }, m = /bytes=(\d+)-(\d*)/.exec(q.headers.range || '')
  if (m) { const a = +m[1], b = m[2] ? +m[2] : t - 1; r.writeHead(206, { ...h, 'Content-Range': `bytes ${a}-${b}/${t}`, 'Content-Length': b - a + 1 }); return fs.createReadStream(f, { start: a, end: b }).on('error', () => r.end()).pipe(r) }
  r.writeHead(200, { ...h, 'Content-Length': t }); fs.createReadStream(f).pipe(r)
}).listen(4180)
const URLB = `http://localhost:4180${BASE}`
const api = await servidor(5678), nav = await chromium.launch({ channel: 'chrome' })
let bien = 0; const fallas = []
for (const [modo, width, height, movil] of [['escritorio', 1440, 900, false], ['móvil', 390, 844, true]]) {
  console.log(`\n${modo}`)
  const ctx = await nav.newContext({ viewport: { width, height }, isMobile: movil, hasTouch: movil, locale: 'es-MX' })
  const ext = [], errores = []
  await ctx.route((u) => u.hostname !== 'localhost', (r) => { ext.push(r.request().url()); return r.abort() })
  await ctx.addInitScript(() => { window.__ev = []; addEventListener('lm:evento', (e) => window.__ev.push(e.detail)) })
  const p = await ctx.newPage()
  p.on('pageerror', (e) => errores.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED|500|422/.test(m.text())) errores.push(m.text()) })
  p.on('response', (r) => { if (r.status() === 404) errores.push(`404 ${r.url()}`) })
  const ok = async (t, f) => { try { await f(); bien++; console.log('  ok ', t) } catch (e) { fallas.push(`${modo}: ${t}`); console.log('  FALLA', t, '\n     ', String(e.message).split('\n').slice(0, 4).join('\n      ')) } }
  const es = (c, m) => { if (!c) throw new Error(m) }
  const eventos = () => p.evaluate(() => window.__ev.map((e) => e.evento))
  const enVista = (s) => p.waitForFunction((x) => { const b = document.querySelector(x).getBoundingClientRect(); return b.top < innerHeight * 0.5 && b.bottom > 0 }, s, { timeout: 6000 })
  const ir = async (s) => { await p.evaluate((x) => document.querySelector(x).scrollIntoView({ behavior: 'instant', block: 'start' }), s); await p.waitForTimeout(500) }
  await p.goto(`${URLB}?utm_source=instagram&utm_campaign=prueba`); await p.waitForTimeout(1500)

  await ok('medición: pide permiso y no carga nada externo antes', async () => { es(await p.locator('.consentimiento').isVisible(), 'sin aviso'); es(!ext.length, ext.join()); await p.getByRole('button', { name: 'No, gracias' }).click(); await p.waitForTimeout(300); es(!ext.length, 'cargó tras rechazar') })
  await ok('portada: botón cotizar y ver portafolio', async () => { await p.locator('.hero').getByRole('button', { name: 'COTIZAR MIS VIDEOS' }).click(); await enVista('#cotizar'); await ir('#inicio'); await p.locator('.hero').getByRole('link', { name: 'VER PORTAFOLIO' }).click(); await enVista('#trabajo') })
  await ok('navegación', async () => {
    for (const id of ['salud', 'servicios', 'paquetes', 'proceso', 'trabajo']) { if (movil) { await p.getByRole('button', { name: 'Abrir menú' }).click(); await p.locator(`#menu-movil a[href="#${id}"]`).click(); es(await p.locator('#menu-movil').isHidden(), 'menú abierto') } else await p.locator(`nav a[href="#${id}"]`).click(); await enVista(`#${id}`); await p.waitForTimeout(900) }
  })
  await ok('showreel: reproduce en silencio y activa sonido', async () => {
    await ir('#showreel'); const v = p.locator('#showreel video'); await p.waitForFunction(() => { const x = document.querySelector('#showreel video'); return x.currentTime > 0.4 && x.muted }, null, { timeout: 10000 })
    await p.getByRole('button', { name: 'Ver con sonido' }).click(); await p.waitForTimeout(500); es(!(await v.evaluate((x) => x.muted)), 'sigue mudo'); es((await v.getAttribute('src')).includes(movil ? 'vertical' : 'horizontal'), 'formato equivocado')
    await p.getByRole('button', { name: 'Silenciar' }).first().click(); await p.getByRole('button', { name: 'Pausar showreel' }).click(); await p.waitForTimeout(200); es(await v.evaluate((x) => x.paused), 'no pausa')
  })
  await ok('portafolio: filtros y ver todos', async () => {
    await ir('#trabajo'); const t = p.locator('.rejilla > li'); es(await t.count() === 8, 'inicio'); await p.getByRole('button', { name: /VER LOS/ }).click(); const todos = await t.count(); es(todos === FICHAS, `todos ${todos}`)
    const b = p.locator('.filtros button'); for (let i = 1; i < await b.count(); i++) { await b.nth(i).click(); await p.waitForTimeout(150); const n = await t.count(); es(n > 0 && n < todos && await b.nth(i).getAttribute('aria-pressed') === 'true', `filtro ${i}: ${n}`) }
    await b.first().click()
  })
  await ok('proyecto: abre, reproduce, avanza, cierra con Escape y devuelve el foco', async () => {
    const c = p.locator('.tarjeta').nth(1); await c.click(); await p.waitForFunction(() => document.querySelector('.visor video')?.currentTime > 0.3, null, { timeout: 10000 })
    const a = await p.locator('.visor h2').textContent(); await p.getByRole('button', { name: 'Proyecto siguiente' }).click(); es(a !== await p.locator('.visor h2').textContent(), 'no avanza')
    await p.keyboard.press('Escape'); await p.waitForTimeout(300); es(!(await p.locator('.visor').evaluate((d) => d.open)), 'sigue abierto'); es(await c.evaluate((e) => e === document.activeElement), `foco en ${await p.evaluate(() => document.activeElement.outerHTML.slice(0, 160))}`)
    es((await eventos()).includes('reproducir_portafolio'), 'sin evento')
    await c.click(); await p.getByRole('button', { name: 'QUIERO ALGO ASÍ' }).click(); await enVista('#cotizar')
  })
  await ok('todos los videos del portafolio reproducen', async () => {
    const r = await p.evaluate(async () => { const ids = [...document.querySelectorAll('.rejilla > li')].map((e) => e.dataset.id), mal = []; for (const id of ids) for (const f of ['480', '720', 'previa']) { const v = document.createElement('video'); v.muted = true; v.src = `./media/p/${id}/${f}.mp4`; const b = await new Promise((x) => { v.onloadeddata = () => x(v.videoHeight > v.videoWidth); v.onerror = () => x(false); setTimeout(() => x(false), 8000) }); if (!b) mal.push(`${id}/${f}`); v.removeAttribute('src'); v.load() } return mal }); es(!r.length, r.join())
  })
  await ok('miniaturas con video', async () => { await ir('.rejilla'); if (!movil) await p.locator('.tarjeta').nth(1).hover(); await p.waitForFunction(() => [...document.querySelectorAll('.rejilla video')].some((v) => v.currentTime > 0.1), null, { timeout: 8000 }) })
  await ok('molar: el scroll abre el corte y muestra los 6 rótulos dentro de la pantalla', async () => {
    await ir('.molar-pista'); await p.evaluate(() => scrollBy({ top: document.querySelector('.molar-pista').offsetHeight - innerHeight * 1.04, behavior: 'instant' })); await p.waitForFunction(() => document.querySelectorAll('.rotulo.es-visible').length === 6, null, { timeout: 12000 })
    const f = await p.evaluate(() => [...document.querySelectorAll('.rotulo')].filter((e) => { const b = e.getBoundingClientRect(); return b.left < 0 || b.right > innerWidth }).map((e) => e.textContent)); es(!f.length, `fuera: ${f}`)
  })
  await ok('antes/después: video y deslizador con teclado', async () => {
    await ir('#antes-despues'); await p.locator('.comparador-caja').scrollIntoViewIfNeeded(); await p.waitForFunction(() => document.querySelector('.comparador-caja video').currentTime > 0.2, null, { timeout: 10000 }); await p.waitForTimeout(3200)
    const r = p.locator('.comparador-caja input'); await r.focus(); await p.keyboard.press('Home'); es(await r.inputValue() === '0', 'Home'); await p.keyboard.press('End'); es(await r.inputValue() === '100', 'End'); es(await p.locator('.comparador-caja').evaluate((e) => e.style.getPropertyValue('--corte')) === '100%', 'corte')
  })
  await ok('servicios: 8 tarjetas, carrusel y cotización con servicio elegido', async () => {
    await ir('#servicios'); es(await p.locator('.servicio').count() === 8, 'no son 8'); if (!movil) { await p.getByRole('button', { name: 'Servicios siguientes' }).click(); await p.waitForTimeout(900); es(await p.locator('.carril').evaluate((e) => e.scrollLeft > 200), 'no avanza') }
    for (let i = 0; i < 8; i++) { const s = p.locator('.servicio').nth(i), n = await s.locator('h3').textContent(); await s.getByRole('button').click(); await p.waitForTimeout(120); es(await p.locator('#f-servicio').inputValue() === n, n) }
    es((await eventos()).includes('seleccionar_servicio'), 'sin evento')
  })
  await ok('paquetes: preseleccionan cantidad y mensaje de WhatsApp', async () => {
    for (const [i, n, c] of [[0, 1, '1 video'], [1, 4, '4 videos'], [2, 8, '8 videos'], [3, 12, '12 videos']]) {
      const a = p.locator('.paquete').nth(i); es((await a.locator('a').getAttribute('href')) === `https://wa.me/${NUM}?text=${encodeURIComponent(`Hola, me interesa cotizar el paquete LeadMotion de ${n} ${n === 1 ? 'video' : 'videos'}. Me gustaría conocer más información sobre el servicio.`)}`, 'enlace')
      await a.getByRole('button').click(); await enVista('#cotizar'); es(await p.locator(`.fichas input[value="${c}"]`).isChecked(), c)
    }
    await p.locator('.personalizado').getByRole('button').click(); await p.waitForTimeout(200); es(await p.locator('.fichas input[value="Proyecto personalizado"]').isChecked(), 'personalizado'); es((await eventos()).includes('seleccionar_paquete'), 'sin evento')
  })
  await ok('WhatsApp flotante: mensaje según la sección y se aparta del formulario', async () => { es(decodeURIComponent(await p.locator('.flotante').getAttribute('href')).includes('proyecto personalizado'), 'mensaje'); await ir('#cotizar'); es(await p.locator('.flotante').evaluate((e) => e.classList.contains('es-oculto')), 'tapa el formulario'); await ir('#paquetes'); es(!(await p.locator('.flotante').evaluate((e) => e.classList.contains('es-oculto'))), 'no vuelve') })
  const llenar = async (desc) => { for (const [k, v] of Object.entries({ nombre: 'Persona de Prueba', empresa: 'Consultorio Demo', whatsapp: '000 000 0000', descripcion: desc })) await p.fill(`#f-${k}`, v); await p.selectOption('#f-duracion', { index: 2 }); await p.locator('.casilla input').check() }
  const manda = p.getByRole('button', { name: 'SOLICITAR MI COTIZACIÓN' }), filas = async () => (await api.db.query('select * from prospectos order by fecha desc')).rows
  const antes = (await filas()).length, tAntes = api.estado.telegram.length
  await ok('formulario: valida, marca errores y lleva el foco', async () => { await p.locator('.paquete.es-pro').getByRole('button').click(); await enVista('#cotizar'); await manda.click(); es(await p.locator('.campo-error').count() >= 5, 'pocos errores'); es(await p.evaluate(() => document.activeElement.name) === 'nombre', 'foco'); await p.fill('#f-correo', 'malo'); await p.locator('#f-correo').blur(); es(await p.locator('#e-correo').isVisible(), 'correo'); await p.fill('#f-correo', '') })
  await ok('formulario: si el servidor falla, avisa y conserva los datos', async () => { await llenar(`Solicitud de prueba ${modo}`); await p.waitForTimeout(2600); api.estado.falla = true; await manda.click(); await p.getByText('No pudimos confirmar el envío').waitFor({ timeout: 5000 }); es(await p.inputValue('#f-nombre') === 'Persona de Prueba', 'perdió datos'); es(!(await eventos()).includes('solicitud_recibida'), 'conversión falsa'); api.estado.falla = false })
  await ok('formulario: doble clic guarda un solo prospecto, con UTM, y avisa', async () => {
    await manda.dblclick(); await p.getByText('Recibimos tu solicitud.').waitFor({ timeout: 6000 }); const f = await filas(); es(f.length === antes + 1, `filas ${f.length - antes}`); es(f[0].estado === 'Nuevo' && f[0].fuente === 'instagram' && f[0].utm.utm_campaign === 'prueba' && f[0].paquete === 'LEADMOTION PRO', JSON.stringify(f[0])); es(api.estado.telegram.length === tAntes + 1, 'telegram'); es((await eventos()).filter((e) => e === 'solicitud_recibida').length === 1, 'evento')
  })
  await ok('formulario: detecta la solicitud repetida', async () => { await p.getByRole('button', { name: 'Enviar otra solicitud' }).click(); await p.selectOption('#f-servicio', { index: 1 }); const s = (await filas())[0].servicio; await p.selectOption('#f-servicio', s); await p.locator('.fichas span').nth(2).click(); await llenar(`Solicitud de prueba ${modo}`); await manda.click(); await p.getByText('Ya recibimos esta misma solicitud').waitFor({ timeout: 4000 }); es((await filas()).length === antes + 1, 'duplicó') })
  await ok('aviso de privacidad', async () => { await p.locator('footer').getByRole('button', { name: 'Aviso de privacidad' }).click(); es(await p.getByRole('heading', { name: 'Aviso de privacidad' }).isVisible(), 'no abre'); await p.getByRole('button', { name: 'Cerrar' }).click() })
  await ok('sin desborde horizontal', async () => { const w = movil ? [320, 360, 390, 430] : [768, 1024, 1280, 1440, 1920]; for (const x of w) { await p.setViewportSize({ width: x, height }); await p.waitForTimeout(350); const [a, b] = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]); es(a <= x && b <= x, `${x}: ${a}/${b} ${a <= x && b <= x ? '' : await p.evaluate((w) => [...document.querySelectorAll('body *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.right > w + 4 && !e.closest('.cilindro') }).slice(0, 12).map((e) => `${e.tagName}.${e.className.baseVal ?? e.className}:${Math.round(e.getBoundingClientRect().right)}`).join(' | '), x)}`) } await p.setViewportSize({ width, height }) })
  await ok('accesibilidad (axe WCAG 2.2 AA)', async () => { await p.evaluate(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 500) { scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 60)) } scrollTo({ top: 0, behavior: 'instant' }) }); await p.waitForTimeout(900); const r = await new AxeBuilder({ page: p }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze(); es(!r.violations.length, r.violations.map((v) => `${v.id}: ${v.nodes.slice(0, 4).map((n) => `${n.target} ${n.any[0]?.message ?? ''}`).join(' | ')}`).join('\n')) })
  await ok('sin errores de consola ni archivos faltantes', async () => es(!errores.length, [...new Set(errores)].join('\n')))
  await ctx.close()
  const q = await nav.newContext({ viewport: { width, height }, reducedMotion: 'reduce' }), r = await q.newPage(); await r.goto(URLB); await r.waitForTimeout(1200)
  await ok('movimiento reducido: sin animación continua ni autoplay', async () => { es(await r.evaluate(() => document.querySelector('.molar-pista').offsetHeight <= innerHeight * 1.6 && ![...document.querySelectorAll('video')].some((v) => !v.paused)), 'hay movimiento'); await r.evaluate(() => document.querySelector('#salud').scrollIntoView()); await r.waitForTimeout(1500); es(await r.locator('.rotulo.es-visible').count() === 6, 'rótulos') })
  await q.close()
}
await nav.close(); web.close(); api.cerrar(); fs.rmSync(DIR, { recursive: true, force: true })
console.log(`\n${bien} correctas, ${fallas.length} con falla${fallas.length ? `:\n  ${fallas.join('\n  ')}` : ''}`); process.exit(fallas.length ? 1 : 0)
