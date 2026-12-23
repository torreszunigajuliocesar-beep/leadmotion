import '@fontsource-variable/sora'
import React from 'react'
import { AbsoluteFill, Audio, Composition, Easing, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from 'remotion'
import { Logotipo } from './Logo'
// Cinco videos sobre cómo trabaja LeadMotion. El cuadro es la propia página: encabezado fijo, línea de avance y secciones que se recorren bajando.
const LIMA = '#C6FF00', NEGRO = '#080808', METAL = '#242424', GRIS = '#A1A1AA', DUR = 15, U = 1080 / 390, CAB = 177, H = 1920 - CAB
const sale = Easing.bezier(0.16, 1, 0.3, 1), corte = Easing.bezier(0.76, 0, 0.24, 1)
const iv = (t: number, a: number, b: number, x: number, y: number, e = sale) => interpolate(t, [a, b], [x, y], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e })
const useT = () => useCurrentFrame() / 30
const SORA = 'Sora Variable', INTER = 'Inter P'
const espera = delayRender('inter')
new FontFace(INTER, `url(${staticFile('pagina/inter.woff2')})`, { weight: '100 900' }).load().then((f) => { document.fonts.add(f); continueRender(espera) })
type Hijos = { children?: React.ReactNode }
const caja = (x: number, y: number, w: number, h: number): React.CSSProperties => ({ position: 'absolute', left: x, top: y, width: w, height: h })

const Titular: React.FC<{ l: string[]; a: number; b?: number; y?: number; c?: string; max?: number }> = ({ l, a, b = 99, y = 110, c = '#fff', max = 112 }) => {
  const t = useT(); if (t < a || t > b) return null
  const s = Math.min(max, 960 / (0.68 * Math.max(...l.map((x) => x.length))))
  return <div style={{ position: 'absolute', left: 56, top: y, fontFamily: SORA, fontWeight: 700, fontSize: s, lineHeight: 1.03, letterSpacing: '-0.05em', color: c, whiteSpace: 'nowrap' }}>
    {l.map((x, i) => <div key={i} style={{ overflow: 'hidden', padding: '.12em .1em .04em 0', marginBottom: '-.14em' }}><div style={{ transform: `translateY(${iv(t, a + i * 0.08, a + 0.65 + i * 0.08, 125, 0) - iv(t, b - 0.3, b, 0, 125, corte)}%)` }}>{x}</div></div>)}
  </div>
}
const Toque: React.FC<{ x: number; y: number; t0: number; c?: string }> = ({ x, y, t0, c = '#fff' }) => {
  const t = useT(); if (t < t0 - 0.45 || t > t0 + 0.6) return null
  const k = iv(t, t0 - 0.45, t0 - 0.1, 0, 1), r = iv(t, t0, t0 + 0.6, 0, 1)
  return <>
    <div style={{ ...caja(x - 130, y - 130, 260, 260), borderRadius: '50%', border: `6px solid ${c}`, opacity: t < t0 ? 0 : 1 - r, transform: `scale(${0.3 + r * 0.8})` }} />
    <div style={{ ...caja(x - 42, y - 42, 84, 84), borderRadius: '50%', background: c, border: '3px solid #0808', opacity: k * 0.85 * (1 - iv(t, t0 + 0.15, t0 + 0.4, 0, 1)), transform: `translateY(${(1 - k) * 190}px) scale(${1 - 0.28 * iv(t, t0 - 0.08, t0, 0, 1) + 0.28 * iv(t, t0, t0 + 0.15, 0, 1)})` }} />
  </>
}
const pulsa = (t: number, t0: number) => 1 - 0.05 * iv(t, t0 - 0.08, t0, 0, 1) + 0.05 * iv(t, t0, t0 + 0.3, 0, 1)
const Boton: React.FC<{ x?: number; y: number; w?: number; t0?: number; tono: 'lima' | 'borde' | 'negro'; children: React.ReactNode }> = ({ x = 56, y, w = 968, t0 = 99, tono, children }) => {
  const t = useT()
  return <div style={{ ...caja(x, y, w, 154), boxSizing: 'border-box', background: tono === 'lima' ? LIMA : tono === 'negro' ? NEGRO : 'transparent', border: tono === 'borde' ? '4px solid #666' : 'none', color: tono === 'lima' ? NEGRO : '#fff', display: 'flex', gap: 26, alignItems: 'center', justifyContent: 'center', fontFamily: SORA, fontWeight: 700, fontSize: 40, letterSpacing: '-0.01em', whiteSpace: 'nowrap', transform: `scale(${pulsa(t, t0)})` }}>{children}</div>
}
const Wa: React.FC<{ s: number; c?: string }> = ({ s, c = '#fff' }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.8" strokeLinejoin="round"><path d="M3.500 20.500l1.300-4.500A8.600 8.600 0 1 1 8 19.200z" /><path fill={c} stroke="none" d="M8.900 7.600c.3-.3.8-.3 1 .1l.8 1.500c.1.300.1.600-.1.800l-.6.700c.6 1.300 1.600 2.300 2.900 2.900l.7-.6c.2-.2.500-.200.800-.1l1.500.8c.4.200.400.700.1 1-.7.900-1.700 1.200-2.700.9-2.500-.7-4.600-2.800-5.300-5.300-.3-1 0-2 .900-2.700z" /></svg>
const Check: React.FC<{ s: number; a: number; c?: string; g?: number }> = ({ s, a, c = NEGRO, g = 3 }) => { const t = useT(); return <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={g} strokeDasharray="24" strokeDashoffset={iv(t, a, a + 0.45, 24, 0)}><path d="M4 12.500l5.500 5.500L20 6.500" /></svg> }

/** Fragmento de video que empieza en `en` segundos del montaje, desde `s` del archivo. */
const Vid: React.FC<{ f: string; en: number; s: number; d?: number; v?: number; st?: React.CSSProperties }> = ({ f, en, s, d = 15, v = 1, st }) => <Sequence layout="none" from={Math.round(en * 30)} durationInFrames={Math.round(d * 30)}><OffthreadVideo muted src={staticFile(f)} startFrom={Math.round(s * 30)} playbackRate={v} style={{ position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', ...st }} /></Sequence>
const Visor: React.FC<Hijos & { x?: number; y: number; w: number; a: number; st?: React.CSSProperties }> = ({ x, y, w, a, st, children }) => {
  const t = useT(), h = (w * 16) / 9
  return <div style={{ ...caja(x ?? (1080 - w) / 2, y, w, h), overflow: 'hidden', background: '#111', clipPath: `inset(${iv(t, a, a + 0.8, 100, 0)}% 0 0 0)`, ...st }}>{children}</div>
}
const Onda: React.FC<{ n: number; h: number; p: number; g?: number; semilla?: number }> = ({ n, h, p, g = 6, semilla = 1.7 }) => <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: h, flex: 1 }}>
  {Array.from({ length: n }, (_, i) => <i key={i} style={{ width: g, height: h * (0.14 + Math.abs(Math.sin(i * semilla) * Math.cos(i * 0.6 * semilla)) * 0.86), background: i / n < p ? LIMA : '#5c5c5c' }} />)}
</div>
const Burbuja: React.FC<Hijos & { a: number; y: number; tuyo?: boolean; w?: number }> = ({ a, y, tuyo, w = 850, children }) => {
  const t = useT(), k = iv(t, a, a + 0.5, 0, 1)
  return <div style={{ position: 'absolute', top: y, [tuyo ? 'right' : 'left']: 56, maxWidth: w, boxSizing: 'border-box', padding: '34px 42px', background: tuyo ? LIMA : METAL, color: tuyo ? NEGRO : '#fff', fontFamily: INTER, fontWeight: 500, fontSize: 54, lineHeight: 1.26, letterSpacing: '-0.015em', transformOrigin: tuyo ? '100% 100%' : '0 100%', transform: `scale(${0.6 + 0.4 * k})`, opacity: t < a ? 0 : Math.min(1, k * 2) }}>{children}</div>
}
/** Nota del cliente fijada a un punto del video. */
const Nota: React.FC<{ a: number; b: number; x: number; y: number; tx: number; ty: number; tw?: number; children: string }> = ({ a, b, x, y, tx, ty, tw = 520, children }) => {
  const t = useT(); if (t < a || t > b) return null
  const o = 1 - iv(t, b - 0.25, b, 0, 1), k = iv(t, a, a + 0.35, 0, 1), n = Math.floor(iv(t, a + 0.2, a + 0.85, 0, children.length, (z) => z))
  return <div style={{ opacity: o }}>
    <svg style={{ position: 'absolute', inset: 0, overflow: 'visible' }} width="1080" height={H}><line x1={x} y1={y} x2={x + (tx + 40 - x) * k} y2={y + (ty - y) * k} stroke={LIMA} strokeWidth="4" /></svg>
    <div style={{ ...caja(x - 24, y - 24, 48, 48), borderRadius: '50%', background: LIMA, border: `8px solid ${NEGRO}`, boxSizing: 'border-box', transform: `scale(${k})` }} />
    <div style={{ position: 'absolute', left: tx, top: ty, width: tw, boxSizing: 'border-box', padding: '26px 32px', background: '#fff', color: NEGRO, fontFamily: INTER, fontWeight: 600, fontSize: 42, lineHeight: 1.22, letterSpacing: '-0.02em', transformOrigin: '40px 0', transform: `scale(${k})` }}>{children.slice(0, n)}<span style={{ opacity: 0 }}>{children.slice(n)}</span></div>
  </div>
}
const Seccion: React.FC<Hijos & { i: number; fondo?: string }> = ({ i, fondo = NEGRO, children }) => <div style={{ ...caja(0, i * H, 1080, H + 1), background: fondo, overflow: 'hidden' }}>{children}</div>
const Captura: React.FC<{ n: string }> = ({ n }) => <Img src={staticFile(`pagina/${n}.png`)} style={{ position: 'absolute', left: 0, top: -CAB, width: 1080 }} />
const Cierre: React.FC<{ i: number; a: number; l: string[] }> = ({ i, a, l }) => {
  const t = useT(), e = (d: number) => ({ transform: `translateY(${iv(t, a + d, a + d + 0.6, 90, 0)}px)`, opacity: iv(t, a + d, a + d + 0.3, 0, 1) })
  return <Seccion i={i} fondo={LIMA}>
    <Titular l={l} a={a} y={300} c={NEGRO} max={128} />
    <div style={{ position: 'absolute', left: 56, top: 760, width: 900, color: NEGRO, fontFamily: INTER, fontWeight: 500, fontSize: 50, lineHeight: 1.36, letterSpacing: '-0.015em', ...e(0.2) }}>Te escuchamos, editamos y tú apruebas o pides cambios.</div>
    <div style={{ position: 'absolute', inset: 0, ...e(0.35) }}><Boton y={990} tono="negro" t0={a + 1.45}><Wa s={62} />COTIZAR POR WHATSAPP</Boton></div>
    <div style={{ position: 'absolute', left: 56, width: 968, textAlign: 'center', top: 1186, color: NEGRO, fontFamily: SORA, fontWeight: 700, fontSize: 60, letterSpacing: '-0.03em', ...e(0.45) }}>662 413 3358</div>
    <Toque x={760} y={1080} t0={a + 1.45} />
  </Seccion>
}
/** Página completa. `pasos`: [segundo, sección] de cada desplazamiento. */
const Pagina: React.FC<Hijos & { id: string; pasos: [number, number][]; flota?: number; marco?: string }> = ({ id, pasos, flota = 0, marco = LIMA, children }) => {
  const t = useT(); let y = 0, ant = 0
  for (const [a, i] of pasos) { y += iv(t, a, a + 0.75, 0, (i - ant) * H, corte); ant = i }
  const k = iv(t, 0, 0.95, 1, 0)
  return <AbsoluteFill style={{ background: marco, perspective: 2200, overflow: 'hidden' }}>
    <AbsoluteFill style={{ background: NEGRO, overflow: 'hidden', transform: `translateY(${k * 150}px) rotateX(${k * 34}deg) rotateZ(${k * -9}deg) scale(${1 - k * 0.3})` }}>
      <div style={{ ...caja(0, CAB, 1080, H), overflow: 'hidden' }}><div style={{ position: 'absolute', inset: 0, transform: `translateY(${-y}px)` }}>{children}</div>
        {flota > 0 && <div style={{ ...caja(866, 1534, 170, 166), background: '#fff', display: 'grid', placeItems: 'center', transform: `translateY(${iv(t, flota, flota + 0.4, 0, 260, corte)}px)` }}><Wa s={80} c={NEGRO} /></div>}
      </div>
      <div style={{ ...caja(0, 0, 1080, CAB), background: NEGRO }}>
        <div style={{ position: 'absolute', left: 20 * U, top: 21 * U, width: 159.4 * U, color: '#fff' }}><Logotipo /></div>
        <svg style={{ position: 'absolute', left: 336 * U, top: 20 * U }} width={24 * U} height={24 * U} viewBox="0 0 24 24" stroke="#fff" strokeWidth="2"><path d="M3 5h18M3 12h18M3 19h18" /></svg>
        <div style={{ position: 'absolute', left: 0, bottom: 0, height: 6, width: `${(t / DUR) * 100}%`, background: LIMA }} />
      </div>
    </AbsoluteFill>
    <Audio src={staticFile(`p3d/pagina_${id}.wav`)} />
  </AbsoluteFill>
}
/** Línea de tiempo de edición: clips, subtítulos y audio que se colocan solos. */
const Pistas: React.FC<{ y: number; a: number; p: number; h?: number }> = ({ y, a, p, h = 60 }) => {
  const t = useT(), fila = (j: number, ws: number[], c: string) => <div style={{ display: 'flex', gap: 8, height: h, marginBottom: 14 }}>{ws.map((w, i) => <i key={i} style={{ flexGrow: w, flexBasis: 0, background: c, transformOrigin: '0 50%', transform: `scaleX(${iv(t, a + j * 0.12 + i * 0.07, a + 0.45 + j * 0.12 + i * 0.07, 0, 1)})` }} />)}</div>
  return <div style={{ position: 'absolute', left: 56, width: 968, top: y }}>
    {fila(0, [34, 22, 40, 26], '#5a5a5a')}{fila(1, [16, 24, 14, 28, 12, 20], LIMA)}<div style={{ display: 'flex', height: h, opacity: iv(t, a + 0.3, a + 0.6, 0, 1) }}><Onda n={74} h={h} p={0} g={5} /></div>
    <div style={{ position: 'absolute', top: -18, bottom: -18, width: 6, left: `${p * 100}%`, background: '#fff', transform: `scaleY(${iv(t, a, a + 0.4, 0, 1)})` }} />
  </div>
}
const mitad = (lado: 0 | 1): React.CSSProperties => ({ width: '200%', left: lado ? '-100%' : 0, objectFit: 'fill' })

const Proceso: React.FC = () => {
  const t = useT(), w = iv(t, 5.4, 7.3, 0, 1, Easing.inOut(Easing.quad)), ap = t > 11.3
  return <Pagina id="proceso" pasos={[[1.75, 1], [4.4, 2], [7.7, 3], [12.3, 4]]} flota={1.7}>
    <Seccion i={0}><Captura n="inicio" /><Toque x={540} y={1119} t0={1.5} /></Seccion>
    <Seccion i={1}><Titular l={['TE', 'ESCUCHAMOS.']} a={2.05} max={128} />
      <Burbuja a={2.45} y={480}>¿Qué quieres lograr con tus videos?</Burbuja>
      <Burbuja a={2.95} y={760} tuyo>Que más personas conozcan mi negocio.</Burbuja>
      <Burbuja a={3.45} y={1040}>¿Y con qué estilo te identificas?</Burbuja>
      <Burbuja a={3.9} y={1320} tuyo>Claro, directo y con movimiento.</Burbuja></Seccion>
    <Seccion i={2}><Titular l={['EDITAMOS SEGÚN', 'TU OBJETIVO.']} a={4.75} />
      <Visor y={378} w={600} a={4.7}><Vid f="pagina/comp.mp4" en={4.4} s={2} st={mitad(0)} /><div style={{ position: 'absolute', inset: 0, clipPath: `inset(0 ${(1 - w) * 100}% 0 0)` }}><Vid f="pagina/comp.mp4" en={4.4} s={2} st={mitad(1)} /></div><div style={{ position: 'absolute', top: 0, bottom: 0, left: `${w * 100}%`, width: 6, background: LIMA }} /></Visor>
      <Pistas y={1486} a={4.95} p={w} h={52} /></Seccion>
    <Seccion i={3}><Titular l={['TÚ', 'REVISAS.']} a={8.05} b={9.9} max={128} /><Titular l={['APRUEBAS', 'O HACEMOS CAMBIOS.']} a={9.9} max={128} />
      <Visor y={400} w={520} a={8}><Vid f="pagina/comp.mp4" en={7.7} s={9} st={mitad(1)} /></Visor>
      <Nota a={8.6} b={10} x={400} y={640} tx={90} ty={740} tw={470}>Aquí me gusta.</Nota><Nota a={9} b={10} x={640} y={880} tx={500} ty={1180} tw={490}>Aquí, otra música.</Nota>
      <div style={{ position: 'absolute', inset: 0, transform: `translateY(${iv(t, 10, 10.6, 420, 0)}px)` }}><Boton x={56} w={474} y={1400} tono={ap ? 'borde' : 'borde'}>CAMBIOS</Boton><Boton x={550} w={474} y={1400} tono="lima" t0={11.3}>{ap ? <><Check s={62} a={11.3} g={3.5} />APROBADO</> : 'APRUEBO'}</Boton></div>
      <Toque x={787} y={1477} t0={11.3} c={NEGRO} /></Seccion>
    <Cierre i={4} a={12.6} l={['CUÉNTANOS', 'TU IDEA.']} />
  </Pagina>
}
const FRASE: [string, number][] = [['Quiero', 0], ['que', 0], ['más', 1], ['personas', 1], ['conozcan', 1], ['mi', 2], ['consultorio,', 2], ['con', 0], ['videos', 0], ['claros', 3], ['y', 3], ['cercanos.', 3]]
const Escucha: React.FC = () => {
  const t = useT(), p = iv(t, 2.9, 6.6, 0, 1, (z) => z)
  return <Pagina id="escucha" marco="#fff" pasos={[[1.7, 1], [7.1, 2], [9.9, 3], [12.3, 4]]}>
    <Seccion i={0} fondo={LIMA}><Captura n="cotizar" /><Toque x={760} y={988} t0={1.45} /></Seccion>
    <Seccion i={1}><Titular l={['CUÉNTANOS', 'QUÉ BUSCAS.']} a={2} max={128} />
      <div style={{ ...caja(56, 470, 968, 200), background: METAL, display: 'flex', alignItems: 'center', gap: 36, padding: '0 40px', boxSizing: 'border-box', clipPath: `inset(0 ${iv(t, 2.2, 2.9, 100, 0)}% 0 0)` }}>
        <svg width="96" height="96" viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill={LIMA} />{t < 6.6 ? <path d="M8.500 7.500h2.400v9H8.500zM13.100 7.500h2.400v9h-2.400z" fill={NEGRO} /> : <path d="M9 6.800l8 5.200-8 5.200z" fill={NEGRO} />}</svg><Onda n={46} h={120} p={p} g={9} /></div>
      <div style={{ position: 'absolute', left: 56, top: 770, width: 980, display: 'flex', flexWrap: 'wrap', gap: '10px 0', fontFamily: INTER, fontWeight: 600, fontSize: 82, lineHeight: 1.22, letterSpacing: '-0.035em' }}>
        {FRASE.map(([x, g], i) => { const a = 3 + i * 0.29, m = g ? iv(t, a + 0.25, a + 0.6, 0, 100) : 0; return <span key={i} style={{ padding: '0 11px', color: m > 50 ? NEGRO : '#fff', background: `linear-gradient(${LIMA},${LIMA}) 0 0/${m}% 100% no-repeat`, opacity: iv(t, a, a + 0.15, 0, 1), transform: `translateY(${iv(t, a, a + 0.4, 40, 0)}px)` }}>{x}</span> })}
      </div></Seccion>
    <Seccion i={2}><Titular l={['TOMAMOS NOTA', 'DE TODO.']} a={7.45} />
      {[['Objetivo', 'Que más personas te conozcan'], ['Tema', 'Tu consultorio'], ['Estilo', 'Claro y cercano']].map(([n, v], i) => { const a = 7.7 + i * 0.4; return <div key={n} style={{ ...caja(56, 480 + i * 330, 968, 330), borderTop: '3px solid #3a3a3a', clipPath: `inset(0 0 ${iv(t, a - 0.1, a + 0.4, 100, 0)}% 0)` }}>
        <div style={{ position: 'absolute', top: 44, left: 0, fontFamily: INTER, fontWeight: 500, fontSize: 42, color: GRIS }}>{n}</div>
        <div style={{ position: 'absolute', top: 126, left: 0, fontFamily: SORA, fontWeight: 700, fontSize: 60, letterSpacing: '-0.045em', color: '#fff', whiteSpace: 'nowrap', transform: `translateX(${iv(t, a, a + 0.6, -120, 0)}px)` }}>{v}</div>
        <div style={{ position: 'absolute', top: 40, right: 0, width: 62, height: 62, background: LIMA, display: 'grid', placeItems: 'center', transform: `scale(${iv(t, a + 0.35, a + 0.65, 0, 1)})` }}><Check s={46} a={a + 0.45} g={3.5} /></div></div> })}
    </Seccion>
    <Seccion i={3}><Titular l={['PRIMERO', 'ESCUCHAMOS.']} a={10.15} max={128} /><Titular l={['DESPUÉS', 'EDITAMOS.']} a={10.9} y={500} c={LIMA} max={128} /><Pistas y={1000} a={11} p={iv(t, 11.1, 12.6, 0, 0.8, Easing.inOut(Easing.quad))} h={120} /></Seccion>
    <Cierre i={4} a={12.6} l={['TE QUEREMOS', 'ESCUCHAR.']} />
  </Pagina>
}
const CASA = 'p3d/arquitectura.mp4'
const Txt: React.FC<Hijos & { a: number; st: React.CSSProperties }> = ({ a, st, children }) => { const t = useT(); return <div style={{ position: 'absolute', fontFamily: SORA, fontWeight: 700, letterSpacing: '-0.045em', lineHeight: 1.04, color: '#fff', opacity: t < a ? 0 : 1, transform: `translateY(${iv(t, a, a + 0.4, 50, 0)}px)`, ...st }}>{children}</div> }
const Vender: React.FC<{ a: number; d: number }> = ({ a, d }) => { const t = useT(), q = d / 6
  const planos: [number, string, string][] = [[14.6, 'scale(1.1)', '50% 50%'], [10.4, 'scale(2.3)', '30% 74%'], [14.2, 'scale(2.6)', '45% 48%'], [10.2, 'scale(1.5)', '60% 45%'], [15, 'scale(2.4)', '30% 72%'], [15.4, 'scale(1.15)', '50% 50%']]
  return <>{planos.map(([s, z, o], i) => <Vid key={i} f={CASA} en={a + i * q} s={s} d={q + 0.04} st={{ transform: `${z} scale(${1 + 0.05 * iv(t, a + i * q, a + i * q + q, 1, 0)})`, transformOrigin: o }} />)}
    <Txt a={a + 0.15} st={{ left: 40, top: 60, fontSize: 96 }}>Casa<br />en venta</Txt><Txt a={a + 0.9} st={{ left: 40, right: 40, bottom: 60, background: LIMA, color: NEGRO, fontSize: 48, padding: '30px 0', textAlign: 'center' }}>Agenda tu visita</Txt></> }
const Explicar: React.FC<{ a: number; d: number }> = ({ a, d }) => { const t = useT(), n = Math.min(2, Math.floor(((t - a) / d) * 3))
  return <><Vid f={CASA} en={a} s={3.4} v={6.4 / d} d={d} />{['Se levanta la estructura', 'Se cierra la fachada', 'Se integra el terreno'].map((x, i) => i === n && <React.Fragment key={i}><Txt a={a + (i * d) / 3} st={{ left: 40, top: 56, fontSize: 130, color: LIMA }}>{i + 1}</Txt><Txt a={a + (i * d) / 3 + 0.08} st={{ left: 40, right: 60, top: 200, fontSize: 50, lineHeight: 1.1 }}>{x}</Txt></React.Fragment>)}
    <div style={{ position: 'absolute', left: 40, right: 40, bottom: 60, display: 'flex', gap: 12 }}>{[0, 1, 2].map((i) => <i key={i} style={{ flex: 1, height: 12, background: `linear-gradient(${LIMA},${LIMA}) 0 0/${iv(t, a + (i * d) / 3, a + ((i + 1) * d) / 3, 0, 100, (z) => z)}% 100% no-repeat #fff4` }} />)}</div></> }
const Inspirar: React.FC<{ a: number; d: number }> = ({ a, d }) => { const t = useT()
  return <><Vid f={CASA} en={a} s={11.6} v={1.3} d={d} st={{ transform: `scale(${iv(t, a, a + d, 1.25, 1.65, (z) => z)})`, transformOrigin: '45% 50%' }} /><div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 150, background: '#000' }} /><div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 150, background: '#000' }} />
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 230, textAlign: 'center', fontFamily: SORA, fontWeight: 300, fontSize: 66, letterSpacing: '-0.03em', color: '#fff', opacity: iv(t, a + 0.6, a + 1.5, 0, 1) }}>Volver a casa.</div></> }
const Objetivo: React.FC = () => {
  const t = useT(), tabs = ['Vender', 'Explicar', 'Inspirar'], q = [4, 6.2, 8.4], n = t < q[0] ? -1 : t < q[1] ? 0 : t < q[2] ? 1 : 2, X = [0, 300, 640], W = [178, 200, 186]
  const lx = n < 0 ? 0 : n === 0 ? X[0] : iv(t, q[n], q[n] + 0.4, X[n - 1], X[n]), lw = n < 0 ? iv(t, 3.6, 4, 0, 0) : n === 0 ? iv(t, 4, 4.4, 0, W[0]) : iv(t, q[n], q[n] + 0.4, W[n - 1], W[n])
  return <Pagina id="objetivo" pasos={[[1.35, 1], [10.5, 2], [12.3, 3]]} flota={1.3}>
    <Seccion i={0}><Captura n="servicios" /></Seccion>
    <Seccion i={1}><Titular l={['UN MISMO', 'MATERIAL.']} a={1.7} b={3.9} max={128} /><Titular l={['¿QUIERES', 'VENDER?']} a={4} b={6.2} max={128} /><Titular l={['¿QUIERES', 'EXPLICAR?']} a={6.2} b={8.4} max={128} /><Titular l={['¿QUIERES', 'INSPIRAR?']} a={8.4} max={128} />
      <div style={{ position: 'absolute', left: 56, top: 420, width: 968, height: 92, borderBottom: '3px solid #333', opacity: iv(t, 3.1, 3.5, 0, 1) }}>{tabs.map((x, i) => <span key={x} style={{ position: 'absolute', left: X[i], top: 8, fontFamily: INTER, fontWeight: 600, fontSize: 52, letterSpacing: '-0.02em', color: i === n ? '#fff' : '#8a8a92' }}>{x}</span>)}<i style={{ position: 'absolute', bottom: -4, height: 8, left: lx, width: lw, background: LIMA }} /></div>
      <Visor y={566} w={630} a={1.75}><Vid f={CASA} en={1.4} s={9.4} d={2.6} v={0.4} />{n === 0 && <Vender a={4} d={2.2} />}{n === 1 && <Explicar a={6.2} d={2.2} />}{n === 2 && <Inspirar a={8.4} d={2.9} />}</Visor>
      <Toque x={164} y={466} t0={3.95} /><Toque x={472} y={466} t0={6.15} /><Toque x={802} y={466} t0={8.35} /></Seccion>
    <Seccion i={2}><Titular l={['TU OBJETIVO', 'DIRIGE', 'LA EDICIÓN.']} a={10.85} max={128} />
      {[Vender, Explicar, Inspirar].map((C, i) => <div key={i} style={{ ...caja(56 + i * 328, 760 + [70, 0, 140][i], 312, 555), overflow: 'hidden', transform: `translateY(${iv(t, 10.7 + i * 0.1, 11.5 + i * 0.1, 700, 0)}px)` }}><div style={{ width: 630, height: 1120, position: 'relative', overflow: 'hidden', transformOrigin: '0 0', transform: `scale(${312 / 630})` }}><C a={10.5} d={2.6} /></div></div>)}
    </Seccion>
    <Cierre i={3} a={12.6} l={['¿CUÁL ES', 'TU OBJETIVO?']} />
  </Pagina>
}
const SALA = 'p3d/interiorismo.mp4'
const Revisas: React.FC = () => {
  const t = useT(), ver = t < 5.5 ? 1 : t < 8.3 ? 2 : t < 9.9 ? 3 : 4, gr = iv(t, 7.7, 8.3, 54, 128)
  return <Pagina id="revisas" pasos={[[1.35, 1], [12.3, 2]]} flota={1.3}>
    <Seccion i={0}><Captura n="trabajo" /></Seccion>
    <Seccion i={1}><Titular l={['TÚ REVISAS', 'TU VIDEO.']} a={1.7} b={3.6} max={128} /><Titular l={['PIDES', 'UN CAMBIO.']} a={3.6} b={5.3} max={128} /><Titular l={['LO', 'HACEMOS.']} a={5.3} b={6.8} c={LIMA} max={128} /><Titular l={['¿OTRO', 'DETALLE?']} a={6.8} b={8.1} max={128} /><Titular l={['TAMBIÉN', 'LO AJUSTAMOS.']} a={8.1} b={10.6} c={LIMA} max={128} /><Titular l={['TU OPINIÓN', 'MEJORA EL VIDEO.']} a={10.6} max={128} />
      <Visor y={420} w={700} a={1.75}>
        <Vid f={SALA} en={1.4} s={4.7} d={3.5} v={0.5} /><Vid f={SALA} en={4.9} s={6.45} d={4.8} v={0.6} /><Vid f={SALA} en={9.7} s={12.1} d={5} v={0.9} />
        <div style={{ position: 'absolute', left: 44, top: 60, fontFamily: SORA, fontWeight: 700, fontSize: gr, lineHeight: 1, letterSpacing: '-0.05em', color: t < 9.9 ? '#0b0c0e' : '#fff', opacity: iv(t, 2.2, 2.5, 0, 1) }}>Tu sala,<br />renovada</div>
      </Visor>
      <div style={{ ...caja(190, 1590, 700, 74), background: METAL, clipPath: `inset(0 ${iv(t, 2, 2.6, 100, 0)}% 0 0)` }}><i style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${iv(t, 2.2, 12, 0, 100, (z) => z)}%`, background: '#4a4a4a' }} />
        <span style={{ position: 'absolute', left: 26, top: 10, fontFamily: INTER, fontWeight: 600, fontSize: 40, color: '#fff' }}>Versión {ver}</span>{[5.5, 8.3, 9.9].map((a) => <i key={a} style={{ position: 'absolute', left: `${((a - 2.2) / 9.8) * 100}%`, top: 0, width: 8, height: 74, background: LIMA, transform: `scaleY(${iv(t, a, a + 0.3, 0, 1)})` }} />)}</div>
      <Nota a={3.75} b={5.35} x={340} y={845} tx={250} ty={1240} tw={640}>¿Y si la pared fuera verde?</Nota><Nota a={6.7} b={7.95} x={530} y={548} tx={300} ty={1240} tw={600}>El título, más grande.</Nota><Nota a={8.8} b={10} x={640} y={900} tx={300} ty={1240} tw={600}>¿Y en blanco, de noche?</Nota></Seccion>
    <Cierre i={2} a={12.6} l={['HAGÁMOSLO', 'A TU MANERA.']} />
  </Pagina>
}
const ENG = 'p3d/ingenieria.mp4', MURO = ['una-hoja-un-cafe', 'cerebro-dormir', 'del-plano-a-la-casa', 'un-libro-un-viaje', '', 'luma', 'autos-mas-rapidos', 'una-sala-tres-propuestas', 'lo-que-hay-dentro']
const Apruebas: React.FC = () => {
  const t = useT(), g = iv(t, 5.2, 6.4, 0, 360, corte), v2 = g > 90, inund = iv(t, 8.55, 9.3, 0, 1, corte), z = iv(t, 10.1, 11.1, 0, 1, corte)
  // En el muro, la tarjeta central termina siendo una más de la cuadrícula.
  const tw = 620 - z * 304, tx = 230 + z * 152, ty = 400 + z * 635
  return <Pagina id="apruebas" pasos={[[1.35, 1], [12.3, 2]]} flota={1.3}>
    <Seccion i={0}><Captura n="proceso" /></Seccion>
    <Seccion i={1}><Titular l={['TU VIDEO', 'ESTÁ LISTO.']} a={1.7} b={3.4} max={128} /><Titular l={['TÚ', 'DECIDES.']} a={3.4} b={5.1} max={128} /><Titular l={['HACEMOS', 'LOS CAMBIOS.']} a={5.1} b={7.2} c={LIMA} max={128} /><Titular l={['¿AHORA SÍ?']} a={7.2} b={8.8} max={128} />
      <div style={{ position: 'absolute', inset: 0, transform: `translateY(${iv(t, 3.3, 3.9, 460, 0) + iv(t, 5.2, 5.6, 0, 460, corte) - iv(t, 7.1, 7.6, 0, 460)}px)` }}><Boton x={56} w={474} y={1545} tono={t > 4.7 && t < 6 ? 'negro' : 'borde'} t0={4.7}>CAMBIOS</Boton><Boton x={550} w={474} y={1545} tono="lima" t0={8.5}>APRUEBO</Boton></div>
      {inund > 0 && <div style={{ position: 'absolute', inset: 0, background: LIMA, clipPath: `circle(${inund * 2100}px at 787px 1622px)` }} />}
      <Titular l={['APROBADO.']} a={8.95} b={10.4} c={NEGRO} max={140} /><Titular l={['LISTO PARA', 'PUBLICAR.']} a={10.5} c={NEGRO} max={128} />
      {MURO.map((m, i) => m && <Img key={m} src={staticFile(`pagina/p/${m}.webp`)} style={{ ...caja(382 + ((i % 3) - 1) * 332, 1035 + (Math.floor(i / 3) - 1) * 578, 316, 562), objectFit: 'cover', transform: `translate(${((i % 3) - 1) * (1 - z) * 700}px, ${(Math.floor(i / 3) - 1) * (1 - z) * 900}px)`, opacity: z > 0 ? 1 : 0 }} />)}
      <div style={{ ...caja(tx, ty, tw, (tw * 16) / 9), perspective: 1800 }}><div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: '#111', clipPath: `inset(${iv(t, 1.75, 2.5, 100, 0)}% 0 0 0)`, transform: `rotateY(${g}deg)` }}>
        <div style={{ position: 'absolute', inset: 0, transform: g > 90 && g < 270 ? 'scaleX(-1)' : undefined }}>{!v2 ? <><Vid f={ENG} en={1.4} s={0.2} d={5} v={0.35} st={{ filter: 'saturate(.25) brightness(.8)' }} /><div style={{ position: 'absolute', left: 0, right: 0, bottom: 200, textAlign: 'center', fontFamily: INTER, fontSize: 40, color: '#bbb', opacity: iv(t, 2.3, 2.6, 0, 1) }}>Reductor planetario</div></> : <><Vid f={ENG} en={5.7} s={2.1} d={10} v={0.75} st={{ transform: 'scale(1.12)' }} /><div style={{ position: 'absolute', left: tw * 0.07, bottom: tw * 0.1, fontFamily: SORA, fontWeight: 700, fontSize: tw * 0.135, lineHeight: 1.02, letterSpacing: '-0.05em', color: '#fff' }}>Precisión<br /><span style={{ color: LIMA }}>por dentro.</span></div></>}</div>
      </div></div>
      {t > 9 && <div style={{ ...caja(410, ty + (tw * 16) / 18 - 130, 260, 260), borderRadius: '50%', background: LIMA, border: `10px solid ${NEGRO}`, boxSizing: 'border-box', display: 'grid', placeItems: 'center', transform: `scale(${iv(t, 9, 9.35, 0, 1 ) * (1 - z * 0.5)})` }}><Check s={150} a={9.15} g={3.4} /></div>}
      <Toque x={293} y={1622} t0={4.7} /><Toque x={787} y={1622} t0={8.5} c={NEGRO} /></Seccion>
    <Cierre i={2} a={12.6} l={['TÚ TIENES LA', 'ÚLTIMA PALABRA.']} />
  </Pagina>
}
export const Raiz: React.FC = () => <>{Object.entries({ proceso: Proceso, escucha: Escucha, objetivo: Objetivo, revisas: Revisas, apruebas: Apruebas }).map(([id, C]) => <Composition key={id} id={id} component={C} width={1080} height={1920} fps={30} durationInFrames={DUR * 30} />)}</>
