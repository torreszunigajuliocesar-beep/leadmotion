import '@fontsource-variable/sora'
import React from 'react'
import { AbsoluteFill, Audio, Composition, Easing, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'
import { Logotipo } from './Logo'

const LIMA = '#C6FF00', NEGRO = '#080808', BLANCO = '#FFFFFF'
const P = 15 // fotogramas por pulso a 120 BPM
const sale = Easing.bezier(0.16, 1, 0.3, 1)
const corte = Easing.bezier(0.76, 0, 0.24, 1)
const iv = (f: number, a: number, b: number, x: number, y: number, e = sale) =>
  interpolate(f, [a, b], [x, y], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e })

const Clip: React.FC<{ id: string; z?: number; y?: number }> = ({ id, z = 1.08, y = 50 }) => {
  const f = useCurrentFrame()
  return <OffthreadVideo muted src={staticFile(`c/${id}.mp4`)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: `50% ${y}%`, transform: `scale(${iv(f, 0, 60, z + 0.1, z)})` }} />
}

/** Tarjeta de título a pantalla completa: una palabra que entra por corte. */
const Titulo: React.FC<{ t: string; fondo?: string; color?: string }> = ({ t, fondo = LIMA, color = NEGRO }) => {
  const f = useCurrentFrame(), { width, height } = useVideoConfig(), v = height > width
  const lineas = t.split(' ')
  const largo = Math.max(...lineas.map((l) => l.length))
  const tam = Math.min((width * 0.92) / (largo * 0.76), height * 0.4)
  return (
    <AbsoluteFill style={{ background: fondo, justifyContent: 'center', alignItems: 'center' }}>
      {lineas.map((l, i) => (
        <div key={i} style={{ overflow: 'hidden', lineHeight: 1.02, fontSize: tam, padding: '.1em .22em .14em', margin: '-.1em 0' }}>
          <div style={{ fontFamily: 'Sora Variable', fontWeight: 800, letterSpacing: '-0.055em', color, transform: `translateY(${iv(f, i * 2, 9 + i * 2, 105, 0)}%) scaleX(${iv(f, 0, 30, 1, 1.03)})` }}>{l}</div>
        </div>
      ))}
    </AbsoluteFill>
  )
}

/** Grupo de verticales: columnas en horizontal, cortes sucesivos en vertical. */
const Grupo: React.FC<{ ids: string[]; d: number; foco?: number; sentido?: 1 | -1 }> = ({ ids, d, foco, sentido = 1 }) => {
  const f = useCurrentFrame(), { width, height } = useVideoConfig()
  if (height > width) {
    const cada = Math.floor(d / ids.length)
    return <AbsoluteFill style={{ background: NEGRO }}>{ids.map((id, i) => (
      <Sequence key={id} from={i * cada} durationInFrames={Math.min(d - i * cada, cada + 10)}><Empuje s={i % 2 ? -1 : 1} fijo={i === 0}><Clip id={id} /></Empuje></Sequence>
    ))}</AbsoluteFill>
  }
  const pesos = ids.map((_, i) => (foco === undefined ? 1 : iv(f, d * 0.42, d * 0.42 + 16, 1, i === foco ? 2.1 : 0.45, corte)))
  const suma = pesos.reduce((a, b) => a + b, 0)
  return (
    <AbsoluteFill style={{ background: NEGRO, flexDirection: 'row', gap: 8 }}>
      {ids.map((id, i) => (
        <div key={id} style={{ width: `${(pesos[i] / suma) * 100}%`, height: '100%', overflow: 'hidden', transform: `translateY(${iv(f, i * 2, 13 + i * 2, (i % 2 ? -1 : 1) * sentido * 104, 0)}%)` }}><Clip id={id} /></div>
      ))}
    </AbsoluteFill>
  )
}
const Empuje: React.FC<{ s: number; fijo?: boolean; children: React.ReactNode }> = ({ s, fijo, children }) => {
  const f = useCurrentFrame()
  return <AbsoluteFill style={{ clipPath: fijo ? 'none' : s > 0 ? `inset(${iv(f, 0, 9, 100, 0)}% 0 0 0)` : `inset(0 0 ${iv(f, 0, 9, 100, 0)}% 0)` }}>{children}</AbsoluteFill>
}

const Apertura: React.FC = () => {
  const f = useCurrentFrame(), { width, height } = useVideoConfig(), v = height > width
  const tam = v ? width * 0.19 : width * 0.118
  const punto = iv(f, 45, 60, 1, 60, Easing.in(Easing.cubic))
  const linea = (t: React.ReactNode, i: number) => (
    <div style={{ overflow: f > 18 ? 'visible' : 'hidden', lineHeight: 1.04 }}><div style={{ transform: `translateY(${iv(f, i, i + 12, 110, 0)}%)` }}>{t}</div></div>
  )
  const dot = <span style={{ display: 'inline-block', width: '.17em', height: '.17em', marginLeft: '.07em', borderRadius: '50%', background: LIMA, opacity: f > 22 && f < 30 ? 0 : 1, transform: `scale(${punto})` }} />
  return (
    <AbsoluteFill style={{ background: NEGRO, justifyContent: 'center', alignItems: v ? 'flex-start' : 'center', paddingLeft: v ? '8%' : 0, fontFamily: 'Sora Variable', fontWeight: 800, fontSize: tam, letterSpacing: '-0.055em', color: BLANCO, overflow: 'hidden' }}>
      {v ? <>{linea('TÚ', 0)}{linea(<>GRABAS{dot}</>, 4)}</> : linea(<>TÚ GRABAS{dot}</>, 0)}
    </AbsoluteFill>
  )
}

const Promesa: React.FC = () => {
  const f = useCurrentFrame(), { width, height } = useVideoConfig(), v = height > width
  const ids = ['mat1', 'aut1', 'cer1', 'ff2', 'lum2', 'per1', 'y1', 'dsn1']
  const i = Math.floor(f / 7) % ids.length
  const w = v ? width * 0.62 : height * 0.5
  const pal = ['NOSOTROS', 'HACEMOS', 'QUE', 'DESTAQUES.']
  const n = Math.min(3, Math.floor(f / P))
  return (
    <AbsoluteFill style={{ background: LIMA, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      <div style={{ width: w, height: (w * 16) / 9, overflow: 'hidden', transform: `scale(${iv(f, 0, 60, 0.92, 1.06, Easing.linear)}) rotate(${iv(f, 0, 60, -3, 3, Easing.linear)}deg)` }}>
        <OffthreadVideo muted src={staticFile(`c/${ids[i]}.mp4`)} style={{ width: '100%', height: '100%' }} />
      </div>
      <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
        <div style={{ fontFamily: 'Sora Variable', fontWeight: 800, fontSize: width * (v ? 0.155 : 0.145), letterSpacing: '-0.055em', color: BLANCO, background: NEGRO, padding: '.02em .16em .06em', transform: `translateY(${iv(f % P, 0, 5, 12, 0)}%)` }}>{pal[n]}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  )
}

const Molar: React.FC<{ d: number }> = ({ d }) => {
  const f = useCurrentFrame(), { width, height } = useVideoConfig(), v = height > width
  const n = Math.min(210, Math.max(1, Math.round(interpolate(f, [0, d], [40, 172]))))
  const h = height * (v ? 0.84 : 1.5)
  return (
    <AbsoluteFill style={{ background: NEGRO, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', display: 'flex', flexDirection: v ? 'column' : 'row', fontFamily: 'Sora Variable', fontWeight: 800, fontSize: width * (v ? 0.4 : 0.172), letterSpacing: '-0.06em', color: LIMA, lineHeight: v ? 1.22 : 0.95, transform: `translateX(${v ? 0 : iv(f, 0, d, 3, -3, Easing.linear)}%)`, alignItems: 'center' }}>
        {v ? ['ANA', 'TO', 'MÍA'].map((s) => <span key={s}>{s}</span>) : 'ANATOMÍA'}
      </div>
      <Img src={staticFile(`molar/${String(n).padStart(3, '0')}.webp`)} style={{ position: 'absolute', height: h, transform: `translateY(${iv(f, 0, 16, 90, v ? 2 : 4)}%) scale(${iv(f, 0, d, 0.94, 1.04, Easing.linear)})` }} />
    </AbsoluteFill>
  )
}

const Muro: React.FC = () => {
  const f = useCurrentFrame(), { width, height } = useVideoConfig(), v = height > width
  const ids = ['cer1', 'aut1', 'lum1', 'dsn1', 'mat1', 'ff2', 'per1', 'y2', 'rel1', 'mie1', 'par1', 'ace1', 'aut2', 'cer2', 'lum2', 'per2', 'dsn3', 'mat2', 'rel2', 'par3', 'ff1']
  const cols = v ? 3 : 7, w = width / (v ? 2.2 : 5.4)
  return (
    <AbsoluteFill style={{ background: NEGRO, perspective: 1800, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      <div style={{ display: 'flex', gap: 14, transform: `rotateX(22deg) rotateZ(-9deg) scale(${iv(f, 0, 90, 1.75, 0.98)})` }}>
        {Array.from({ length: cols }, (_, c) => (
          <div key={c} style={{ width: w, display: 'flex', flexDirection: 'column', gap: 14, transform: `translateY(${(c % 2 ? 1 : -1) * iv(f, 0, 90, 14, -6, Easing.linear)}%)` }}>
            {ids.filter((_, i) => i % cols === c).slice(0, v ? 5 : 3).map((id) => <div key={id} style={{ width: w, height: (w * 16) / 9, overflow: 'hidden', flexShrink: 0 }}><OffthreadVideo muted src={staticFile(`c/${id}.mp4`)} style={{ width: '100%', height: '100%' }} /></div>)}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  )
}

const Cierre: React.FC = () => {
  const f = useCurrentFrame(), { width, height } = useVideoConfig(), v = height > width
  return (
    <AbsoluteFill style={{ background: NEGRO, alignItems: 'center', justifyContent: 'center', color: BLANCO }}>
      <div style={{ width: width * (v ? 0.8 : 0.5), overflow: 'hidden' }}><div style={{ transform: `translateY(${iv(f, 0, 18, 105, 0)}%)` }}><Logotipo className="" /></div></div>
      <div style={{ overflow: 'hidden', marginTop: width * 0.014 }}><div style={{ fontFamily: 'Sora Variable', fontWeight: 500, fontSize: width * (v ? 0.047 : 0.0215), letterSpacing: '-0.02em', color: '#A1A1AA', transform: `translateY(${iv(f, 16, 34, 110, 0)}%)` }}>Creative Video Studio</div></div>
    </AbsoluteFill>
  )
}

type Paso = [number, (d: number) => React.ReactNode]
const pasos: Paso[] = [
  [4, () => <Apertura />], [4, () => <Promesa />],
  [1.5, () => <Titulo t="ANIMACIÓN 3D" fondo={NEGRO} color={BLANCO} />],
  [3.5, (d) => <Grupo d={d} ids={['cer1', 'mat1', 'per1']} foco={1} />], [3, (d) => <Grupo d={d} ids={['mie1', 'per2', 'cer2']} foco={0} sentido={-1} />],
  [7, (d) => <Molar d={d} />], [5, (d) => <Grupo d={d} ids={['dsn1', 'dsn3', 'dsn2']} foco={0} />],
  [1.5, () => <Titulo t="MOTION GRAPHICS" />],
  [3.5, (d) => <Grupo d={d} ids={['aut1', 'ace1', 'y2']} foco={0} sentido={-1} />], [3, (d) => <Grupo d={d} ids={['y3', 'aut2', 'par2']} foco={1} />], [4, (d) => <Grupo d={d} ids={['y1', 'ace2', 'aut3']} sentido={-1} />],
  [1.5, () => <Titulo t="ANIMACIÓN 2D" fondo={BLANCO} color={NEGRO} />],
  [3.5, (d) => <Grupo d={d} ids={['lum1', 'rel1', 'par1']} foco={1} />], [3, (d) => <Grupo d={d} ids={['par3', 'lum2', 'rel2']} foco={1} sentido={-1} />],
  [1.5, () => <Titulo t="PUBLICIDAD" />], [4.5, (d) => <Grupo d={d} ids={['ff1', 'ff2']} foco={1} />],
  [6, () => <Muro />], [8, () => <Cierre />],
]
const total = Math.round(pasos.reduce((a, [b]) => a + b * P, 0))
const Showreel: React.FC = () => {
  let t = 0
  return <AbsoluteFill style={{ background: NEGRO }}>
    <Audio src={staticFile('musica.wav')} />
    {pasos.map(([b, fn], i) => { const a = Math.round(t * P), d = Math.round((t + b) * P) - a; t += b; return <Sequence key={i} from={a} durationInFrames={d}>{fn(d)}</Sequence> })}
  </AbsoluteFill>
}
export const Raiz: React.FC = () => <>
  <Composition id="Horizontal" component={Showreel} durationInFrames={total} fps={30} width={1920} height={1080} />
  <Composition id="Vertical" component={Showreel} durationInFrames={total} fps={30} width={1080} height={1920} />
</>
