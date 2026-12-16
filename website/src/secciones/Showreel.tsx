import { useEffect, useRef, useState } from 'react'
import { Pause, Play, Volume2, VolumeX } from 'lucide-react'
import { medio } from '../config/sitio'
import { medir } from '../lib/analitica'
import { conexionLenta, reducido, useEscena, useVisible } from '../lib/movimiento'

export function Showreel() {
  const vid = useRef<HTMLVideoElement>(null), caja = useRef<HTMLDivElement>(null)
  const [fuente, setFuente] = useState(''), [sonido, setSonido] = useState(false), [corre, setCorre] = useState(false)
  const detenido = useRef(false), contado = useRef(false)
  const elegir = () => { const o = innerWidth / innerHeight < 0.8 ? 'vertical' : 'horizontal'; return medio(`showreel/${o}-${conexionLenta() || innerWidth < 700 ? 'baja' : 'alta'}.mp4`) }
  useVisible(caja, (v) => {
    if (v) { if (!reducido() && !detenido.current) { setFuente((f) => f || elegir()); vid.current?.play().catch(() => {}) } } else vid.current?.pause()
  }, 0.25)
  useEffect(() => { if (fuente && !detenido.current) vid.current?.play().catch(() => {}) }, [fuente])
  const ref = useEscena<HTMLElement>(({ gsap }, raiz) => {
    gsap.fromTo(raiz.querySelector('.showreel-caja'), { clipPath: 'inset(12% 14% 12% 14%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: raiz, start: 'top 85%', end: 'top 8%', scrub: 0.6 } })
  })
  const alternar = () => {
    const v = vid.current!
    if (!fuente) { detenido.current = false; setFuente(elegir()); return }
    if (v.paused) { detenido.current = false; void v.play() } else { detenido.current = true; v.pause() }
  }
  const conSonido = () => {
    const v = vid.current!, activar = !sonido
    setSonido(activar); v.muted = !activar
    if (activar) { detenido.current = false; if (!fuente) setFuente(elegir()); else { v.currentTime = 0; void v.play() } if (!contado.current) { contado.current = true; medir('reproducir_portafolio', { proyecto: 'showreel' }) } }
  }
  return (
    <section id="showreel" ref={ref} aria-label="Showreel de LeadMotion">
      <div ref={caja} className="showreel-caja">
        <picture><source media="(max-aspect-ratio: 4/5)" srcSet={medio('showreel/vertical.webp')} width={540} height={960} /><img src={medio('showreel/horizontal.webp')} width={960} height={540} alt="" loading="lazy" /></picture>
        <video ref={vid} src={fuente || undefined} muted={!sonido} loop playsInline preload="none" onPlay={() => setCorre(true)} onPause={() => setCorre(false)} aria-label="Showreel: animación 3D, motion graphics, animación 2D y publicidad" />
        <div className="showreel-mando">
          <button type="button" onClick={alternar} aria-label={corre ? 'Pausar showreel' : 'Reproducir showreel'}>{corre ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" />}</button>
          <button type="button" onClick={conSonido} aria-pressed={sonido}>{sonido ? <Volume2 size={20} /> : <VolumeX size={20} />}<span>{sonido ? 'Silenciar' : 'Ver con sonido'}</span></button>
        </div>
      </div>
    </section>
  )
}
