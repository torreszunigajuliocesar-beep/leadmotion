import { bundle } from '@remotion/bundler'
import { renderMedia, renderStill, selectComposition } from '@remotion/renderer'
import path from 'node:path'
const browserExecutable = process.env.CHROME_HEADLESS || undefined
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts'), outDir: path.resolve('.bundle') })
const solo = process.argv[2], cuadros = process.argv[3]
for (const id of ['Horizontal', 'Vertical']) {
  if (solo && solo !== id && solo !== 'cuadros') continue
  const composition = await selectComposition({ serveUrl, id, browserExecutable })
  console.log(id, composition.durationInFrames / composition.fps, 's')
  if (solo === 'cuadros') { for (const f of cuadros.split(',').map(Number)) await renderStill({ serveUrl, composition, frame: f, output: `out/${id}-${String(f).padStart(4, '0')}.jpg`, imageFormat: 'jpeg', scale: 0.25, browserExecutable }); continue }
  await renderMedia({ serveUrl, composition, codec: 'h264', crf: 16, imageFormat: 'jpeg', jpegQuality: 92, audioBitrate: '192k', outputLocation: `out/showreel-${id.toLowerCase()}.mp4`, browserExecutable, concurrency: 6 })
}
