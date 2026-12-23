// Comprueba que, sin formulario, cada botón de contacto abre WhatsApp. No envía mensajes. Uso: node pruebas/contacto.mjs [url]
import AxeBuilder from '@axe-core/playwright'
import { chromium } from 'playwright'
import fs from 'node:fs'
const NUM = /WHATSAPP = '(\d+)'/.exec(fs.readFileSync('src/config/sitio.ts', 'utf8'))[1], url = process.argv[2] || 'http://localhost:4174/'
const nav = await chromium.launch({ channel: 'chrome' }); let mal = 0
for (const [modo, width, height, movil] of [['escritorio', 1440, 900, false], ['móvil', 390, 844, true]]) {
  const ctx = await nav.newContext({ viewport: { width, height }, isMobile: movil, hasTouch: movil }), abiertos = []
  await ctx.route((u) => u.hostname === 'wa.me', (r) => { abiertos.push(r.request().url()); return r.fulfill({ body: 'ok' }) })
  const p = await ctx.newPage(), errores = []; p.on('pageerror', (e) => errores.push(e.message)); p.on('console', (m) => m.type() === 'error' && errores.push(m.text()))
  await p.goto(url); await p.waitForTimeout(1500)
  const prueba = async (n, loc, texto) => { const a = abiertos.length; await loc.click(); for (let i = 0; i < 30 && abiertos.length === a; i++) await p.waitForTimeout(100); const u = abiertos[a] ? new URL(abiertos[a]) : null, m = u?.searchParams.get('text') ?? ''; const ok = u?.hostname === 'wa.me' && u.pathname === `/${NUM}` && m.includes(texto) && abiertos.length === a + 1; if (!ok) mal++; console.log(ok ? '  ok ' : '  FALLA', modo, n, '->', m) }
  const b = (s, n) => p.locator(s).getByRole('button', { name: n })
  if (movil) { await p.getByRole('button', { name: 'Abrir menú' }).click(); await prueba('menú', b('#menu-movil', 'COTIZAR'), 'portafolio') } else await prueba('cabecera', b('header', 'COTIZAR'), 'portafolio')
  await prueba('portada', b('.hero', 'COTIZAR MIS VIDEOS'), 'portafolio')
  await prueba('flotante', p.locator('.flotante'), 'portafolio')
  await p.locator('.tarjeta').first().click(); await prueba('proyecto', b('.visor', 'QUIERO ALGO ASÍ'), 'algo parecido')
  await p.locator('.mira .tarjeta').first().click(); await prueba('proceso', b('.visor', 'CONTAR MI IDEA'), 'contarles mi idea')
  await prueba('salud', p.getByRole('button', { name: 'QUIERO VIDEOS PARA MI CONSULTORIO' }).locator('visible=true'), 'consultorio')
  for (let i = 0; i < 8; i++) { const s = p.locator('.servicio').nth(i); await prueba(`servicio ${i + 1}`, s.getByRole('button'), await s.locator('h3').textContent()) }
  for (const [i, n] of [1, 4, 8, 12].entries()) await prueba(`paquete ${n}`, p.locator('.paquete').nth(i).getByRole('button'), `LeadMotion de ${n} video`)
  await prueba('personalizado', p.locator('.personalizado').getByRole('button'), 'proyecto personalizado')
  await prueba('cierre', p.locator('#cotizar a'), 'portafolio'); await p.waitForTimeout(700); await p.screenshot({ path: `pruebas/informes/cierre-${movil ? 'movil' : 'escritorio'}.png` })
  await prueba('pie', b('footer', 'COTIZAR MIS VIDEOS'), 'portafolio')
  await p.mouse.move(2, 400); await p.evaluate(() => document.activeElement?.blur()); await p.waitForTimeout(900)
  const forms = await p.locator('form').count(), ancho = await p.evaluate(() => document.documentElement.scrollWidth), ax = (await new AxeBuilder({ page: p }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target + ' ' + n.any[0]?.message).join(' | ')}`)
  if (forms || ancho > width || ax.length || errores.length) mal++; console.log(modo, { forms, ancho, ax, errores }); await ctx.close()
}
await nav.close(); console.log(mal ? `${mal} con falla` : 'Todo correcto'); process.exit(mal ? 1 : 0)
