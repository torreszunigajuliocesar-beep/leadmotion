import { revelar, useEscena } from '../lib/movimiento'

const lista = ['Ahorra tiempo de edición', 'Proyecta una imagen profesional', 'Comunica tus ideas visualmente', 'Diferencia tu contenido', 'Mantén una identidad visual consistente', 'Recibe videos listos para publicar', 'Delega la edición audiovisual', 'Contrata únicamente los videos que necesites']

export function Beneficios() {
  const ref = useEscena<HTMLElement>((m, raiz) => {
    revelar(m, raiz)
    raiz.querySelectorAll<HTMLElement>('[data-linea]').forEach((el) => {
      m.gsap.fromTo(el, { '--avance': '0%' }, { '--avance': '100%', ease: 'none', scrollTrigger: { trigger: el, start: 'top 78%', end: 'top 48%', scrub: 0.4 } })
    })
  })
  return (
    <section id="beneficios" ref={ref} className="bg-white text-negro">
      <div className="marco grid gap-12 py-24 lg:grid-cols-[1fr_1.25fr] lg:gap-20 lg:py-40">
        <h2 className="titular titular-medio lg:sticky lg:top-32 lg:self-start" data-corte>TÚ CONCÉNTRATE EN TU PROFESIÓN. NOSOTROS EN TU CONTENIDO.</h2>
        <ul>{lista.map((t) => <li key={t} className="beneficio" data-linea><span>{t}</span></li>)}</ul>
      </div>
    </section>
  )
}
