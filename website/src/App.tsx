import { useCallback, useEffect, useMemo, useState } from 'react'
import { sitio } from './config/sitio'
import { medir } from './lib/analitica'
import { enlaceWhatsApp, mensajes } from './lib/contacto'
import { reducido } from './lib/movimiento'
import { registrarFuente } from './lib/prospecto'
import { proyectos } from './config/portafolio'
import { Beneficios } from './secciones/Beneficios'
import { Comparador } from './secciones/Comparador'
import { Contacto } from './secciones/Contacto'
import { Formulario } from './secciones/Formulario'
import { Hero } from './secciones/Hero'
import { Paquetes } from './secciones/Paquetes'
import { Portafolio } from './secciones/Portafolio'
import { Proceso } from './secciones/Proceso'
import { Salud } from './secciones/Salud'
import { Servicios } from './secciones/Servicios'
import { Showreel } from './secciones/Showreel'
import { Cabecera } from './ui/Cabecera'
import { AvisoNumero, AvisoPrivacidad, Consentimiento, Flotante, Visor } from './ui/Dialogos'
import { Pie } from './ui/Pie'
import { Contexto, type Seleccion } from './ui/piezas'

export function App() {
  const [seleccion, setSeleccion] = useState<Seleccion>({ mensaje: mensajes.general })
  const [visor, setVisor] = useState<{ id: string | null; lista: string[] }>({ id: null, lista: [] })
  const [privacidad, setPrivacidad] = useState(false), [aviso, setAviso] = useState<string | null>(null)
  useEffect(registrarFuente, [])
  const cotizar = useCallback((s?: Partial<Seleccion>) => {
    if (!sitio.formulario) {
      const m = s?.mensaje ?? mensajes.general, url = enlaceWhatsApp(m)
      if (url) { medir('clic_whatsapp', { origen: s?.paquete ?? s?.servicio ?? 'cotizar' }); window.open(url, '_blank', 'noopener') } else setAviso(m)
      return
    }
    if (s) setSeleccion((x) => ({ mensaje: x.mensaje, ...s }))
    requestAnimationFrame(() => document.getElementById('cotizar')?.scrollIntoView({ behavior: reducido() ? 'auto' : 'smooth' }))
  }, [])
  const acciones = useMemo(() => ({
    seleccion, cotizar,
    abrirProyecto: (id: string, lista = proyectos.map((p) => p.id)) => setVisor({ id, lista }),
    abrirPrivacidad: () => setPrivacidad(true),
    avisoWhatsApp: (m: string) => setAviso(m),
  }), [seleccion, cotizar])
  return (
    <Contexto.Provider value={acciones}>
      <a href="#trabajo" className="salto">Saltar al contenido</a>
      <Cabecera />
      <main>
        <Hero /><Showreel /><Portafolio /><Salud /><Comparador /><Servicios /><Beneficios /><Paquetes /><Proceso />{sitio.formulario ? <Formulario /> : <Contacto />}
      </main>
      <Pie />
      <Flotante />
      <Consentimiento />
      <Visor id={visor.id} lista={visor.lista} ir={(id) => setVisor((v) => ({ ...v, id }))} cerrar={() => setVisor((v) => ({ ...v, id: null }))} />
      <AvisoPrivacidad abierto={privacidad} cerrar={() => setPrivacidad(false)} />
      <AvisoNumero mensaje={aviso} cerrar={() => setAviso(null)} />
    </Contexto.Provider>
  )
}
