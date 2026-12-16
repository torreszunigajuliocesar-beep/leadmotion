import { useEffect, useRef, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { Logotipo } from './Logo'
import { Boton, useAcciones } from './piezas'

const enlaces = [['trabajo', 'Portafolio'], ['salud', 'Salud'], ['servicios', 'Servicios'], ['paquetes', 'Paquetes'], ['proceso', 'Proceso']] as const

export function Cabecera() {
  const { cotizar } = useAcciones()
  const [abierto, setAbierto] = useState(false), [activa, setActiva] = useState(''), [fija, setFija] = useState(false)
  const aguja = useRef<HTMLSpanElement>(null), menu = useRef<HTMLDivElement>(null), boton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    let pide = 0
    const medir = () => {
      pide = 0
      setFija(scrollY > 40)
      const tope = document.documentElement.scrollHeight - innerHeight
      aguja.current?.style.setProperty('transform', `scaleX(${tope > 0 ? Math.min(1, scrollY / tope) : 0})`)
    }
    const alDesplazar = () => { pide ||= requestAnimationFrame(medir) }
    addEventListener('scroll', alDesplazar, { passive: true }); medir()
    const o = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setActiva(e.target.id) }), { rootMargin: '-45% 0px -50% 0px' })
    document.querySelectorAll('main > section[id]').forEach((s) => o.observe(s))
    return () => { removeEventListener('scroll', alDesplazar); o.disconnect(); cancelAnimationFrame(pide) }
  }, [])
  useEffect(() => {
    if (!abierto) return
    document.body.style.overflow = 'hidden'
    menu.current?.querySelector('a')?.focus()
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') { setAbierto(false); boton.current?.focus() } }
    addEventListener('keydown', tecla)
    return () => { document.body.style.overflow = ''; removeEventListener('keydown', tecla) }
  }, [abierto])

  return (
    <header className={`cabecera ${fija || abierto ? 'es-fija' : ''}`}>
      <div className="marco flex h-16 items-center justify-between gap-6 lg:h-20">
        <a href="#inicio" aria-label="LeadMotion, ir al inicio" className="text-white" onClick={() => setAbierto(false)}><Logotipo className="h-[22px] w-auto lg:h-[26px]" /></a>
        <nav aria-label="Principal" className="hidden lg:block">
          <ul className="flex gap-8">
            {enlaces.map(([id, t]) => <li key={id}><a href={`#${id}`} aria-current={activa === id ? 'true' : undefined} className="enlace-nav">{t}</a></li>)}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <Boton className="boton-chico max-sm:hidden" onClick={() => cotizar()}>COTIZAR</Boton>
          <button ref={boton} type="button" className="grid size-11 place-items-center lg:hidden" aria-expanded={abierto} aria-controls="menu-movil" aria-label={abierto ? 'Cerrar menú' : 'Abrir menú'} onClick={() => setAbierto(!abierto)}>{abierto ? <X /> : <Menu />}</button>
        </div>
      </div>
      <span ref={aguja} className="aguja" aria-hidden="true" />
      <div id="menu-movil" ref={menu} className="menu-movil lg:hidden" hidden={!abierto}>
        <ul>
          {enlaces.map(([id, t]) => <li key={id}><a href={`#${id}`} onClick={() => setAbierto(false)}>{t}</a></li>)}
        </ul>
        <Boton className="w-full" onClick={() => { setAbierto(false); cotizar() }}>COTIZAR MIS VIDEOS</Boton>
      </div>
    </header>
  )
}
