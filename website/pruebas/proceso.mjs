// Comprueba los videos de la sección del proceso: visor, reproducción y desborde. Uso: node pruebas/proceso.mjs [url] [carpeta de capturas]
import { chromium } from 'playwright'
const url = process.argv[2] || 'http://localhost:4173/', dir = process.argv[3] || 'pruebas/capturas'
const nav = await chromium.launch({ channel: 'chrome' }); let mal = 0
await Promise.all([['esc', 1440, 900], ['mov', 390, 844]].map(async ([m, width, height]) => {
  const p = await (await nav.newContext({ viewport: { width, height }, isMobile: m === 'mov', hasTouch: m === 'mov', locale: 'es-MX' })).newPage(); p.setDefaultTimeout(8000)
  const err = []; p.on('pageerror', (e) => err.push(e.message)); p.on('response', (r) => { if (r.status() >= 400) err.push(`${r.status()} ${r.url()}`) })
  await p.goto(url); await p.waitForTimeout(2500)
  const no = p.locator('.consentimiento button'); if (await no.count()) await no.last().click()
  const t = p.locator('.mira .tarjeta'), n = await t.count(); if (n !== 5) mal++
  await p.locator('.mira').scrollIntoViewIfNeeded(); await p.waitForTimeout(800)
  for (const i of [0, 1, 4]) { await t.nth(i).scrollIntoViewIfNeeded(); await p.waitForTimeout(900) }
  await p.evaluate(() => scrollTo({ top: document.querySelector('.mira').getBoundingClientRect().top + scrollY, behavior: 'instant' })); await p.waitForTimeout(1500)
  await p.screenshot({ path: `${dir}/proceso-${m}-1.png` })
  await p.evaluate((h) => scrollBy({ top: h * 0.8, behavior: 'instant' }), height); await p.waitForTimeout(1500)
  await p.screenshot({ path: `${dir}/proceso-${m}-2.png` })
  for (let i = 0; i < n; i++) {
    await t.nth(i).click(); await p.waitForTimeout(3000)
    const v = await p.evaluate(() => { const v = document.querySelector('dialog[open] video'); return v && { t: v.currentTime, w: v.videoWidth, d: v.duration, src: v.currentSrc.split('/').slice(-2).join('/') } })
    if (!v || !(v.t > 0)) mal++
    console.log(m, JSON.stringify(v)); if (!i) await p.screenshot({ path: `${dir}/proceso-${m}-visor.png` })
    await p.keyboard.press('Escape'); await p.waitForTimeout(500)
  }
  const ancho = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (err.length || ancho > 0) mal++
  console.log(m, `${n} videos, desborde ${ancho}, errores ${err.length ? err.join(' | ') : 0}`)
}))
await nav.close(); process.exit(mal ? 1 : 0)
