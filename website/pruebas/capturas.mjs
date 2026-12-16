// Capturas por sección. Uso: node pruebas/capturas.mjs [url] [carpeta]
import { chromium } from 'playwright'
import fs from 'node:fs'
const url = process.argv[2] || 'http://localhost:4174/', dir = process.argv[3] || 'pruebas/capturas'
fs.mkdirSync(dir, { recursive: true })
const navegador = await chromium.launch({ channel: 'chrome' })
for (const [nombre, width, height, movil] of [['escritorio', 1440, 900, false], ['movil', 390, 844, true]]) {
  const ctx = await navegador.newContext({ viewport: { width, height }, deviceScaleFactor: 1, isMobile: movil, hasTouch: movil })
  const p = await ctx.newPage()
  p.on('console', (m) => m.type() === 'error' && console.log(nombre, 'consola:', m.text()))
  p.on('pageerror', (e) => console.log(nombre, 'error:', e.message))
  await p.goto(url); await p.waitForTimeout(2500)
  let n = 0
  const foto = async (t) => { await p.screenshot({ path: `${dir}/${nombre}-${String(n++).padStart(2, '0')}-${t}.jpg`, quality: 82, type: 'jpeg' }) }
  await foto('hero')
  const alto = await p.evaluate(() => document.documentElement.scrollHeight)
  console.log(nombre, 'alto', alto, 'ancho desbordado', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth))
  for (let y = 0; y < alto; y += Math.round(height * 0.85)) {
    // Rueda real para que ScrollTrigger, sticky y los videos se comporten como con una persona
    await p.evaluate((v) => scrollTo({ top: v, behavior: 'instant' }), y); await p.waitForTimeout(900)
    if (y) await foto(String(y))
  }
  await ctx.close()
}
await navegador.close()
