import { sitio } from '../config/sitio'
import { Logotipo } from './Logo'
import { Boton, useAcciones } from './piezas'

export function Pie() {
  const { cotizar, abrirPrivacidad } = useAcciones()
  const redes = Object.entries(sitio.redes).filter(([, u]) => u) as [string, string][]
  return (
    <footer className="overflow-hidden pt-20 lg:pt-28">
      <div className="marco">
        <div className="flex flex-col gap-8 pb-16 lg:flex-row lg:items-end lg:justify-between lg:pb-24">
          <p className="font-sora text-[clamp(1.7rem,3.4vw,3rem)] font-semibold leading-[1.08] tracking-[-.045em]">Tú grabas.<br />Nosotros hacemos que destaques.</p>
          <Boton onClick={() => cotizar()}>COTIZAR MIS VIDEOS</Boton>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t border-white/15 py-6 text-[14px] text-gris">
          <p>LeadMotion, Creative Video Studio</p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {redes.map(([n, u]) => <li key={n}><a href={u} target="_blank" rel="noopener" className="capitalize hover:text-white">{n}</a></li>)}
            {sitio.correo && <li><a href={`mailto:${sitio.correo}`} className="hover:text-white">{sitio.correo}</a></li>}
            <li><button type="button" className="min-h-6 hover:text-white" onClick={abrirPrivacidad}>Aviso de privacidad</button></li>
          </ul>
        </div>
      </div>
      <div aria-hidden="true" className="marca-pie"><Logotipo className="w-full" /></div>
    </footer>
  )
}
