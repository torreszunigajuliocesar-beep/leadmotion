// Uso: node profesiones.mjs arquitectura [segundos,para,pruebas]
import { bundle } from '@remotion/bundler'
import { renderMedia, renderStill, selectComposition } from '@remotion/renderer'
import path from 'node:path'
const [id, pruebas] = process.argv.slice(2), browserExecutable = process.env.CHROME_HEADLESS || undefined
const serveUrl = await bundle({ entryPoint: path.resolve('src/entrada3d.ts'), outDir: path.resolve(`.bundle/${id}`) })
const composition = await selectComposition({ serveUrl, id, browserExecutable }), inputProps = composition.props
if (pruebas) for (const s of pruebas.split(',').map(Number)) await renderStill({ serveUrl, composition, inputProps, frame: Math.round(s * 30), output: `out/p3d-${id}-${s.toFixed(1).padStart(4, '0')}.jpg`, imageFormat: 'jpeg', scale: 0.4, browserExecutable })
else await renderMedia({ serveUrl, composition, inputProps, codec: 'h264', crf: 15, imageFormat: 'jpeg', jpegQuality: 95, audioBitrate: '192k', outputLocation: `out/${id}.mp4`, browserExecutable, concurrency: 5 })
