// Videos sobre la página. Uso: node pagina.mjs proceso|todos [segundos,de,prueba]
import { bundle } from '@remotion/bundler'
import { renderMedia, renderStill, selectComposition } from '@remotion/renderer'
import path from 'node:path'
const [cual, pruebas] = process.argv.slice(2), browserExecutable = process.env.CHROME_HEADLESS || undefined
const ids = cual === 'todos' ? ['proceso', 'escucha', 'objetivo', 'revisas', 'apruebas'] : cual.split(',')
const serveUrl = await bundle({ entryPoint: path.resolve('src/entradaPagina.ts'), outDir: path.resolve(`.bundle/pagina-${cual}`) })
const uno = async (id) => {
  const composition = await selectComposition({ serveUrl, id, browserExecutable })
  if (pruebas) for (const s of pruebas.split(',').map(Number)) await renderStill({ serveUrl, composition, frame: Math.min(449, Math.round(s * 30)), output: `out/q-${id}-${s.toFixed(1).padStart(4, '0')}.jpg`, imageFormat: 'jpeg', scale: 0.25, browserExecutable })
  else { await renderMedia({ serveUrl, composition, codec: 'h264', crf: 15, imageFormat: 'jpeg', jpegQuality: 95, audioBitrate: '192k', outputLocation: `out/pagina_${id}.mp4`, browserExecutable, concurrency: 5 }); console.log(id, 'listo') }
}
if (pruebas) await Promise.all(ids.map(uno)); else for (const id of ids) await uno(id)
