import '@fontsource-variable/sora'
import React from 'react'
import { AbsoluteFill, Audio, Composition, Easing, OffthreadVideo, interpolate, staticFile, useCurrentFrame } from 'remotion'
import { Logotipo } from './Logo'
// Montaje de las piezas 3D de escenas3d/: rótulos, música y firma. `rotulos` viene de la proyección real de la cámara de Blender.
const sale = Easing.bezier(0.16, 1, 0.3, 1), DUR = 17
const iv = (t: number, a: number, b: number, x: number, y: number) => interpolate(t, [a, b], [x, y], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: sale })
type T = { a: number; b: number; l: string[]; oscuro?: boolean; y?: number }
type R = { k: string; n: string; r: number; t: number }
type Pieza = { id: string; titulos: T[]; rotulos?: R[]; fin?: number; pts?: Record<string, [number, number][]> }
const PIEZAS: Pieza[] = [
  { id: 'arquitectura', titulos: [{ a: 0.3, b: 2.9, y: 84, l: ['Empieza', 'como un plano.'] }, { a: 3.2, b: 6.0, y: 84, l: ['Toma', 'estructura.'] }, { a: 7.4, b: 10.6, l: ['Se vuelve', 'materia.'], oscuro: true }, { a: 12.3, b: 17, l: ['Se entiende antes', 'de construirse.'] }] },
  { id: 'ingenieria', titulos: [{ a: 0.3, b: 2.5, l: ['Por fuera,', 'una pieza.'] }, { a: 4.9, b: 7.6, y: 56, l: ['Todo en su lugar.'] }, { a: 9.5, b: 12.8, l: ['Entran 4 vueltas.', 'Sale 1.'] }, { a: 14.6, b: 17, l: ['Lo complejo,', 'fácil de explicar.'] }], fin: 7.7,
    rotulos: [{ k: 'tapa', n: 'Tapa', r: 1, t: 4.7 }, { k: 'rodamiento', n: 'Rodamiento', r: 0.26, t: 4.85 }, { k: 'sol', n: 'Engrane sol', r: 0.3, t: 5 }, { k: 'planetas', n: 'Planetas', r: 0.8, t: 5.15 }, { k: 'corona', n: 'Corona', r: 1, t: 5.3 }, { k: 'porta', n: 'Portaplanetas', r: 0.69, t: 5.45 }, { k: 'base', n: 'Base', r: 1, t: 5.6 }] },
  { id: 'interiorismo', titulos: [{ a: 0.3, b: 2.2, l: ['Un espacio', 'vacío.'], oscuro: true }, { a: 2.7, b: 6.3, l: ['Una propuesta', 'completa.'], oscuro: true }, { a: 6.9, b: 9.2, l: ['Otra', 'paleta.'], oscuro: true }, { a: 9.7, b: 11.8, l: ['Y otra', 'más.'], oscuro: true }, { a: 13, b: 17, l: ['Tu cliente elige', 'viendo.'] }] },
]
const Titulo: React.FC<T & { t: number }> = ({ a, b, l, oscuro, y = 176, t }) => {
  if (t < a || t > b) return null
  const ultimo = b >= DUR
  return (
    <div style={{ position: 'absolute', left: 72, right: 72, top: y, color: oscuro ? '#0b0c0e' : '#fff', fontFamily: 'Sora Variable', fontWeight: 700, fontSize: 88, lineHeight: 1.06, letterSpacing: '-0.045em' }}>
      {l.map((x, i) => <div key={i} style={{ overflow: 'hidden', padding: '.04em 0 .16em', marginBottom: '-.14em' }}><div style={{ transform: `translateY(${iv(t, a + i * 0.09, a + 0.75 + i * 0.09, 118, 0) - (ultimo ? 0 : iv(t, b - 0.35, b, 0, 1) * 118)}%)` }}>{x}</div></div>)}
    </div>
  )
}
const Pieza: React.FC<Pieza> = ({ id, titulos, rotulos = [], fin = 0, pts }) => {
  const f = useCurrentFrame(), t = f / 30
  return (
    <AbsoluteFill style={{ background: '#080808' }}>
      <OffthreadVideo muted src={staticFile(`p3d/${id}.mp4`)} style={{ width: '100%', height: '100%' }} />
      {pts && rotulos.map((r) => {
        if (t < r.t || t > fin) return null
        const p = pts[r.k][f], borde = (pts.der[f][0] - pts.corona[f][0]) * r.r, x0 = (p[0] + borde) * 1080 + 10, y = p[1] * 1920, x1 = 836, o = iv(t, r.t, r.t + 0.5, 0, 1) * (1 - iv(t, fin - 0.3, fin, 0, 1))
        return <React.Fragment key={r.k}>
          <div style={{ position: 'absolute', left: x0, top: y - 1, width: Math.max(0, x1 - x0) * o, height: 2, background: '#C6FF00' }} />
          <div style={{ position: 'absolute', left: x1 + 12, top: y - 20, opacity: o, color: '#fff', fontFamily: 'Sora Variable', fontWeight: 600, fontSize: 27, lineHeight: '40px', letterSpacing: '-0.02em', whiteSpace: 'nowrap' }}>{r.n}</div>
        </React.Fragment>
      })}
      {titulos.map((x) => <Titulo key={x.a} {...x} t={t} />)}
      <div style={{ position: 'absolute', left: 72, bottom: 150, width: 300, color: '#fff', opacity: iv(t, 14.9, 15.6, 0, 1) }}><Logotipo /></div>
      <Audio src={staticFile(`p3d/${id}.wav`)} />
    </AbsoluteFill>
  )
}
export const Raiz: React.FC = () => <>{PIEZAS.map((p) => <Composition key={p.id} id={p.id} component={Pieza} defaultProps={p} width={1080} height={1920} fps={30} durationInFrames={DUR * 30}
  calculateMetadata={async ({ props }) => ({ props: { ...props, pts: props.rotulos ? await (await fetch(staticFile(`p3d/${p.id}.json`))).json() : undefined } })} />)}</>
