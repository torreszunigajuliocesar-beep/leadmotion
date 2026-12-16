// Compila, prerenderiza el HTML, genera SEO y retira del resultado los videos sin autorización.
//   npm run build            versión publicable (solo trabajos propios o autorizados)
//   npm run build:revision   versión interna con todo, marcada como no indexable
import { execSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const revision = process.argv.includes('--revision')
const modo = revision ? 'revision' : 'production'
const salida = process.argv.find((a) => a.startsWith('--salida='))?.slice(9) || (revision ? 'dist-revision' : 'dist')
const correr = (c) => execSync(c, { stdio: 'inherit' })
correr('npx tsc -b')
correr(`npx vite build --mode ${modo} --logLevel warn --outDir ${salida} --emptyOutDir`)
correr(`npx vite build --mode ${modo} --ssr src/entrada-servidor.tsx --logLevel warn --outDir dist-servidor --emptyOutDir`)
const { pintar, publicados, lista, sitio } = await import(pathToFileURL(path.resolve('dist-servidor/entrada-servidor.js')).href)

const env = Object.fromEntries(['.env', '.env.local', `.env.${modo}`].filter((f) => fs.existsSync(f)).flatMap((f) => fs.readFileSync(f, 'utf8').split(/\r?\n/).filter((l) => /^\w+=/.test(l)).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).trim()])))
const url = (process.env.VITE_SITE_URL || env.VITE_SITE_URL || '').replace(/\/$/, '')
const abs = (p) => (url ? `${url}/${p}` : `./${p}`)
const servicios = ['Edición de Reels y video vertical', 'Motion graphics', 'Animación 2D', 'Animación 3D', 'Videos para marcas personales', 'Subtítulos dinámicos', 'Videos educativos', 'Edición publicitaria', 'Videos para odontólogos y médicos']
const grafo = [
  {
    '@type': 'ProfessionalService', '@id': `${url}/#estudio`, name: 'LeadMotion', alternateName: 'LeadMotion Creative Video Studio',
    description: 'Estudio creativo de edición de video vertical, motion graphics y animación 2D y 3D para profesionistas, empresas y marcas personales.',
    slogan: 'Tú grabas. Nosotros hacemos que destaques.', ...(url && { url: `${url}/` }), image: abs('og.jpg'), logo: abs('icono-512.png'),
    areaServed: [{ '@type': 'City', name: 'Hermosillo' }, { '@type': 'Country', name: 'México' }], knowsLanguage: 'es-MX',
    ...(sitio.whatsapp && { telephone: `+${sitio.whatsapp.replace(/\D/g, '')}` }), ...(sitio.correo && { email: sitio.correo }), sameAs: Object.values(sitio.redes).filter(Boolean),
    hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Servicios', itemListElement: servicios.map((name) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name } })) },
  },
  { '@type': 'WebSite', name: 'LeadMotion', inLanguage: 'es-MX', ...(url && { url: `${url}/` }) },
  ...(url ? [{ '@type': 'VideoObject', name: 'Showreel LeadMotion', description: 'Animación 3D, motion graphics, animación 2D y publicidad de LeadMotion.', thumbnailUrl: abs('og.jpg'), contentUrl: abs('media/showreel/horizontal-alta.mp4'), uploadDate: new Date().toISOString(), duration: 'PT34S' }] : []),
]
const seo = [
  url && `<link rel="canonical" href="${url}/" />\n    <meta property="og:url" content="${url}/" />`,
  `<meta property="og:image" content="${abs('og.jpg')}" />\n    <meta property="og:image:width" content="1200" />\n    <meta property="og:image:height" content="630" />\n    <meta property="og:image:alt" content="LeadMotion, Creative Video Studio" />`,
  `<meta name="robots" content="${revision ? 'noindex, nofollow' : 'index, follow, max-image-preview:large, max-video-preview:-1'}" />`,
  `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': grafo }).replace(/</g, '\\u003c')}</script>`,
].filter(Boolean)

let html = fs.readFileSync(`${salida}/index.html`, 'utf8')
const fuentes = fs.readdirSync(`${salida}/assets`).filter((f) => /^(sora|inter)-latin-wght.*woff2$/.test(f)).map((f) => `<link rel="preload" href="./assets/${f}" as="font" type="font/woff2" crossorigin />`)
// CSS en línea: elimina una petición que bloquea el primer render en redes móviles
html = html.replace(/<link rel="stylesheet"[^>]*href="\.\/(assets\/[^"]+\.css)"[^>]*>/, (_, f) => `<style>${fs.readFileSync(`${salida}/${f}`, 'utf8').replace(/url\((["']?)(?:\.\/)?([\w-]+\.woff2)\1\)/g, 'url(./assets/$2)')}</style>`)
html = html.replace('<!--seo-->', () => [...fuentes, ...seo].join('\n    ')).replace('<!--app-->', () => pintar())
fs.writeFileSync(`${salida}/index.html`, html)
fs.writeFileSync(`${salida}/.nojekyll`, '')
fs.writeFileSync(`${salida}/robots.txt`, revision ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\n${url ? `\nSitemap: ${url}/sitemap.xml\n` : ''}`)
if (url && !revision) fs.writeFileSync(`${salida}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${url}/</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url></urlset>\n`)

const quitados = fs.readdirSync(`${salida}/media/p`).filter((d) => !publicados.includes(d))
for (const d of quitados) fs.rmSync(`${salida}/media/p/${d}`, { recursive: true })
fs.rmSync('dist-servidor', { recursive: true })
const peso = (d) => fs.readdirSync(d, { withFileTypes: true }).reduce((a, e) => a + (e.isDirectory() ? peso(`${d}/${e.name}`) : fs.statSync(`${d}/${e.name}`).size), 0)
console.log(`\n${modo}: ${lista.length} proyectos, ${(peso(salida) / 1048576).toFixed(0)} MB en ${salida}/`)
if (quitados.length) console.log(`Excluidos por falta de autorización: ${quitados.join(', ')}`)
correr('node scripts/pendientes.mjs')
