// Comprueba las piezas 3D en la página: categoría, visor y reproducción. Uso: node pruebas/profesiones.mjs [url] [carpeta de capturas]
import { chromium } from 'playwright'
const url = process.argv[2] || 'http://localhost:4173/', dir = process.argv[3] || 'pruebas/capturas'
const nav = await chromium.launch({ channel: 'chrome' }); let mal = 0
await Promise.all([['esc', 1440, 900], ['mov', 390, 844]].map(async ([m, width, height]) => {
  const p = await (await nav.newContext({ viewport: { width, height }, isMobile: m === 'mov', hasTouch: m === 'mov', locale: 'es-MX' })).newPage(); p.setDefaultTimeout(8000)
  const err = []; p.on('pageerror', (e) => err.push(e.message)); p.on('response', (r) => { if (r.status() >= 400) err.push(`${r.status()} ${r.url()}`) })
  await p.goto(url); await p.waitForTimeout(3000)
  const no = p.locator('.consentimiento button'); if (await no.count()) await no.last().click()
  await p.screenshot({ path: `${dir}/3d-${m}-portada.png` })
  await p.locator('.filtros').scrollIntoViewIfNeeded(); await p.locator('#trabajo button', { hasText: process.argv[4] || 'Arquitectura e ingeniería' }).first().click(); await p.waitForTimeout(1500)
  const n = await p.locator('#trabajo .tarjeta-nombre').allTextContents()
  await p.locator('#trabajo .tarjeta-nombre').first().scrollIntoViewIfNeeded(); await p.waitForTimeout(1200); await p.screenshot({ path: `${dir}/3d-${m}-portafolio.png` })
  for (const [i, t] of n.entries()) {
    await p.locator('#trabajo .tarjeta-nombre').nth(i).click({ force: true }); await p.waitForTimeout(3500)
    const v = await p.evaluate(() => { const v = document.querySelector('dialog[open] video, [role=dialog] video'); return v && { t: v.currentTime, w: v.videoWidth, d: v.duration, src: v.currentSrc.split('/').slice(-2).join('/') } })
    if (!v || !(v.t > 0)) mal++
    console.log(m, t, JSON.stringify(v)); if (i === 0) await p.screenshot({ path: `${dir}/3d-${m}-visor.png` })
    await p.keyboard.press('Escape'); await p.waitForTimeout(700)
  }
  const ancho = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (err.length || ancho > 0) mal++
  console.log(m, `${n.length} proyectos, desborde ${ancho}, errores ${err.length ? err.join(' | ') : 0}`)
}))
await nav.close(); process.exit(mal ? 1 : 0)
