import { mensajes } from '../lib/contacto'
import { EnlaceWhatsApp, IconoWhatsApp } from '../ui/piezas'

/** Cierre de la página cuando el formulario está apagado (`FORMULARIO` en config/sitio.ts). */
export function Contacto() {
  return (
    <section id="cotizar" className="bg-lima text-negro">
      <div className="marco grid gap-10 py-24 lg:grid-cols-[1.7fr_1fr] lg:items-end lg:gap-16 lg:py-40">
        <h2 className="titular">HAGAMOS ALGO EXTRAORDINARIO.</h2>
        <div>
          <p className="max-w-[30rem] text-[18px] font-medium leading-relaxed">Cuéntanos qué contenido necesitas y preparemos una propuesta personalizada.</p>
          <EnlaceWhatsApp origen="cierre" mensaje={mensajes.general} className="boton boton-negro mt-8 w-full !min-h-16 text-[16px] sm:w-auto"><IconoWhatsApp size={22} /> COTIZAR POR WHATSAPP</EnlaceWhatsApp>
        </div>
      </div>
    </section>
  )
}
