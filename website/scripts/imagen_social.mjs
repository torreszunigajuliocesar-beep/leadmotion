// Genera public/og.jpg (1200x630) solo con trabajos propios.
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'
const uri = (f, t) => `data:${t};base64,${fs.readFileSync(f).toString('base64')}`
const logo = fs.readFileSync(path.resolve('../branding/logotipo.svg'), 'utf8')
const fuente = uri('node_modules/@fontsource-variable/sora/files/sora-latin-wght-normal.woff2', 'font/woff2')
const ids = ['carita-de-perro', 'cerebro-dormir', 'anatomia-molar', 'luma', 'family-fighters']
const html = `<style>@font-face{font-family:S;src:url(${fuente});font-weight:100 800}*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;background:#080808;color:#fff;font-family:S;overflow:hidden;position:relative}
.l{position:absolute;left:56px;top:50px;width:230px}.l svg{width:100%;height:auto;display:block}h1{position:absolute;left:54px;top:128px;font-size:74px;line-height:.98;letter-spacing:-.06em;font-weight:800}b{color:#c6ff00;font-weight:800}
.t{position:absolute;left:-20px;right:-20px;top:392px;display:flex;gap:14px;perspective:900px}.t img{flex:1;min-width:0;aspect-ratio:9/16;object-fit:cover}</style>
<div class=l>${logo}</div><h1>TÚ GRABAS.<br>NOSOTROS HACEMOS<br>QUE <b>DESTAQUES.</b></h1><div class=t>${ids.map((i) => `<img src="${uri(`public/media/p/${i}/poster.webp`, 'image/webp')}">`).join('')}</div>`
const n = await chromium.launch({ channel: 'chrome' }), p = await n.newPage({ viewport: { width: 1200, height: 630 } })
await p.setContent(html); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300)
await p.screenshot({ path: 'public/og.jpg', type: 'jpeg', quality: 86 }); await n.close()
