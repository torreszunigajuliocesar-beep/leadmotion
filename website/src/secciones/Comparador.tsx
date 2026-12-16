import { useEffect, useRef, useState } from 'react'
import { MoveHorizontal, Pause, Play, Volume2, VolumeX } from 'lucide-react'
import { comparadorVisible, permisoComparador } from '../config/portafolio'
import { medio } from '../config/sitio'
import { medir } from '../lib/analitica'
import { conexionLenta, reducido, revelar, useEscena, useVisible } from '../lib/movimiento'

const antes = ['Grabación original', 'Sin subtítulos', 'Sin animaciones', 'Sin recursos visuales']
const despues = ['Subtítulos dinámicos', 'Motion graphics', 'Corrección de color', 'Animaciones', 'Cambios de cámara', 'Diseño sonoro']

/** Un solo archivo contiene ambas versiones lado a lado, así nunca se desincronizan. El lienzo muestra cada mitad según el deslizador. */
export function Comparador() {
  const caja = useRef<HTMLDivElement>(null), lienzo = useRef<HTMLCanvasElement>(null), vid = useRef<HTMLVideoElement>(null)
  const corte = useRef(50), [valor, setValor] = useState(50), [corre, setCorre] = useState(false), [sonido, setSonido] = useState(false), [src, setSrc] = useState('')
  const detenido = useRef(false), tocado = useRef(false)
  const pintar = (f?: CanvasImageSource, w?: number, h?: number) => {
    const c = lienzo.current, v = vid.current
    const im = f ?? (v && v.readyState > 1 ? v : null)
    if (!c || !im) return
    const W = w ?? v!.videoWidth, H = h ?? v!.videoHeight, m = W / 2, x = corte.current / 100
    const ctx = c.getContext('2d')!
    ctx.drawImage(im, m, 0, m, H, 0, 0, c.width, c.height)
    if (x > 0) ctx.drawImage(im, 0, 0, m * x, H, 0, 0, c.width * x, c.height)
  }
  useEffect(() => {
    if (!comparadorVisible) return
    const p = new Image(); p.src = medio('p/comparador/poster.webp'); p.onload = () => { if (!vid.current || vid.current.readyState < 2) pintar(p, p.naturalWidth, p.naturalHeight) }
  }, [])
  useEffect(() => {
    if (!corre) return
    let r = 0; const ciclo = () => { pintar(); r = requestAnimationFrame(ciclo) }; r = requestAnimationFrame(ciclo)
    return () => cancelAnimationFrame(r)
  }, [corre])
  const mover = (n: number) => { corte.current = n; setValor(n); pintar() }
  useVisible(caja, (v) => {
    if (!v) { vid.current?.pause(); return }
    if (reducido() || detenido.current) return
    if (!src) setSrc(medio(`p/comparador/comparador-${innerWidth < 900 || conexionLenta() ? 960 : 1440}.mp4`)); else void vid.current?.play().catch(() => {})
  }, 0.3)
  useEffect(() => { if (src) void vid.current?.play().catch(() => {}) }, [src])
  const ref = useEscena<HTMLElement>((m, raiz) => {
    revelar(m, raiz)
    const o = { v: 50 }
    m.gsap.timeline({ scrollTrigger: { trigger: caja.current, start: 'top 55%' } })
      .to(o, { v: 82, duration: 0.9, ease: 'power3.inOut', onUpdate: () => { if (!tocado.current) mover(o.v) } })
      .to(o, { v: 22, duration: 1.3, ease: 'power3.inOut', onUpdate: () => { if (!tocado.current) mover(o.v) } })
      .to(o, { v: 46, duration: 0.8, ease: 'power3.out', onUpdate: () => { if (!tocado.current) mover(o.v) } })
  })
  if (!comparadorVisible) return null
  const arrancar = () => { if (!src) setSrc(medio('p/comparador/comparador-960.mp4')); else void vid.current?.play() }
  return (
    <section id="antes-despues" ref={ref} className="seccion">
      <div className="marco comparador">
        <div className="comparador-texto">
          <h2 className="titular titular-medio" data-corte>MISMA GRABACIÓN. UN RESULTADO COMPLETAMENTE DIFERENTE.</h2>
          <p className="parrafo mt-5">Una toma con el celular y la pieza que entregamos. Los dos videos corren al mismo tiempo: desliza para comparar.</p>
        </div>
        <div ref={caja} className="comparador-caja" style={{ '--corte': `${valor}%` } as React.CSSProperties}>
          <canvas ref={lienzo} width={720} height={1280} />
          <video ref={vid} src={src || undefined} muted={!sonido} loop playsInline preload="none" className="hidden" onPlay={() => setCorre(true)} onPause={() => setCorre(false)} onLoadedData={() => pintar()} />
          <span className="comparador-marca left-3">ANTES</span><span className="comparador-marca right-3 !bg-lima !text-negro">DESPUÉS</span>
          <span className="comparador-linea" aria-hidden="true"><i><MoveHorizontal size={22} /></i></span>
          <input type="range" min={0} max={100} value={Math.round(valor)} aria-label="Comparar antes y después" aria-valuetext={`${Math.round(valor)} % de la grabación original`} onChange={(e) => { tocado.current = true; mover(Number(e.target.value)) }} />
          <div className="comparador-mando">
            <button type="button" aria-label={corre ? 'Pausar comparación' : 'Reproducir comparación'} onClick={() => { if (corre) { detenido.current = true; vid.current!.pause() } else { detenido.current = false; arrancar() } }}>{corre ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}</button>
            <button type="button" aria-label={sonido ? 'Silenciar' : 'Activar sonido'} aria-pressed={sonido} onClick={() => { vid.current!.muted = sonido; setSonido(!sonido); if (!sonido) { arrancar(); medir('reproducir_portafolio', { proyecto: 'comparador' }) } }}>{sonido ? <Volume2 size={18} /> : <VolumeX size={18} />}</button>
          </div>
          {permisoComparador === 'pendiente' && <span className="sello !bottom-16">Pendiente de autorización</span>}
        </div>
        <dl className="comparador-listas">
          <div><dt className="text-gris">ANTES</dt>{antes.map((t) => <dd key={t} className="text-gris">{t}</dd>)}</div>
          <div><dt className="text-lima">DESPUÉS</dt>{despues.map((t) => <dd key={t}>{t}</dd>)}</div>
        </dl>
      </div>
    </section>
  )
}
