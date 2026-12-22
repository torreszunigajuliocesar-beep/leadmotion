"""Una hoja se enrolla y se vuelve café. Para cafeterías y restaurantes."""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parent))
from papel import *; import papel as P
s = inicia([(0, -90, 13, 20.5, (0, 0, 2.2)), (3, -88, 17, 19.2, (0, 0, 2.3)), (6, -93, 22, 17.2, (0, 0, 2.3)), (10.5, -86, 32, 16, (0, 0, 2.2)), (12, -86, 32, 16, (0, 0, 2.2))], "#F2C9A0")
T = []
corte(rect(40, 26, 0, 8), "#F0B27A", (0, 5, 0), g=.05)
for i in range(16):  # rayos
    a = i * math.pi / 8; o = corte([(0, 0), (16*math.cos(a-.1), 16*math.sin(a-.1)), (16*math.cos(a+.1), 16*math.sin(a+.1))], "#F6C694", (0, 4.9 - .002*i, 2.6)); T.append(o)
corte(rect(40, 16), "#1F6F66", (0, 1.5, -.05), (0, 0, 0), .06)
for x in range(-7, 8): corte(circ(.62), "#2B8A7E", (x*1.2, -6.4, -.02), (0, 0, 0), .05)
corte(suave([(2.6*math.cos(a)*(1+.05*(i%2)), 2.2*math.sin(a)*(1+.05*(i%2))) for i, a in enumerate(np.linspace(0, 2*math.pi, 40, False))], 3), "#F7F3EA", (0, -.1, .02), (0, 0, 0), .03)
# hoja → vaso
W, H, nu, nv = 6.3, 2.7, 64, 10; caras = rejilla(nu, nv); g = vacio((0, 0, .1))
def rollo(k, W=W, H=H, z0=0, rx=0):
    k = max(.0001, k); kp = k * 2*math.pi / W; v = []
    for i in range(nu + 1):
        u = (i / nu - .5) * W
        for j in range(nv + 1): h = j / nv; tp = 1 - .24 * k * (1 - (z0 + h*H) / 2.7); v.append((math.sin(kp*u)/kp*tp*(1+rx), -math.cos(kp*u)/kp*tp*(1+rx) + (1-k)*(1/kp) , z0 + h*H + (1-k)*.25*math.sin(u*1.3)*.4))
    return v
secuencia(lambda k: rollo(ambos(k)), caras, 1.75, 2.9, "#F7F3EA", g, suave_=True); suena(1.75, "dobla"); suena(2.2, "dobla", .3); suena(2.85, "toc")
fr = vacio((0, 0, .1)); f = P._malla(rollo(1, 6.3, 1.15, .75, .06), caras, "#D8432B", suave_=True); f.parent = fr; pop(f, 3.05, son="dobla")
d = corte(circ(.36), "#F7F3EA", (0, -1.0, 1.42), (math.radians(97), 0, 0)); pop(d, 3.35); d2 = corte(hoja_(.44, .13), "#1F6F66", (0, -1.05, 1.2), (math.radians(97), 0, 0)); pop(d2, 3.5)
# jarra y chorro
j = vacio((6.5, .1, 6.2)); jar = corte([suave([(-1.1, -1.3), (1.0, -1.3), (1.15, .2), (.8, 1.2), (-.75, 1.2), (-1.45, 1.45), (-1.2, .6)]), ], "#3A4A8C", padre=j); corte([suave([(.8, .8), (1.9, .9), (2.0, -.5), (1.0, -.8)]), suave([(1.0, .5), (1.55, .55), (1.6, -.25), (1.1, -.45)])], "#2C3870", (0, .06, 0), padre=j); corte(rect(1.9, .22, 0, -.6), "#F0B27A", (0, -.05, 0), padre=j)
mueve(j, 3.3, 3.9, (6.5, .1, 6.2), (1.55, .1, 4.9), sal, "aire"); gira(j, 3.7, 4.2, 0, math.radians(-38)); gira(j, 5.5, 5.9, math.radians(-38), 0); mueve(j, 5.75, 6.3, (1.55, .1, 4.9), (7.5, .1, 6.6), lambda x: x*x, "aire")
cs = rejilla(2, 40)
def chorro(k):
    a = min(1, k / .22); b = max(0, (k - .82) / .18); v = []
    for i in range(3):
        for q in range(41): h = b + (a - b) * q / 40; z = 5.25 - 4.3*h; v.append((-.02 + .5*(1-h)**3 + (i-1)*.2*(1-.25*h) + .05*math.sin(h*9 - k*40), -.02 + .09*math.sin(h*12 - k*40 + i), z))
    return v
secuencia(chorro, cs, 4.15, 5.65, "#5A2E1A", fin=5.72, previa=False, suave_=True)
suena(4.15, "vierte"); suena(4.8, "vierte", .2)
caf = corte(circ(.9), "#4A2415", (0, 0, .4), (0, 0, 0)); aparece(caf, 4.4); mueve(caf, 4.4, 5.6, (0, 0, .5), (0, 0, 2.42)); anima(caf, "scale", 4.4, 5.6, (.82,)*3, (1.02,)*3)
cz = [(0, -.42), (.42, .02), (.4, .3), (.18, .4), (0, .24), (-.18, .4), (-.4, .3), (-.42, .02)]
for k, (e, c) in enumerate(((1.35, "#C98A54"), (.92, "#F3DDBB"))): o = corte([(x*e, y*e) for x, y in suave(cz)], c, (0, -.02, 2.47 + .04*k), (0, 0, 0)); pop(o, 6.15 + .18*k); T.append(o)
for i, x in enumerate((-.42, .05, .5)):  # vapor
    pts = [(.16*math.sin(q*.5 + i), q*.125) for q in range(14)]; o = corte([(a + .1*(1 - q/16), b) for q, (a, b) in enumerate(pts)] + [(a - .1*(1 - q/16), b) for q, (a, b) in reversed(list(enumerate(pts)))], "#FFFFFF", (x, .25, 2.7)); ESCONDE.append((o, 6.5 + .15*i)); anima(o, "scale", 6.5 + .15*i, 7.2 + .15*i, (1, .001, 1), (1, 1, 1), sal); suena(6.5 + .15*i, "aire"); T.append(o)
    for k in range(3): mueve(o, 7.2 + k*1.1 + .15*i, 8.3 + k*1.1 + .15*i, (x, .25, 2.7 + .12*(k % 2)), (x, .25, 2.7 + .12*((k+1) % 2)))
# cuernito y galleta, de pie como teatro de papel
cu = vacio((1.95, -1.75, .62)); cu.scale = (.82,)*3
for i, a in enumerate(np.linspace(-1.25, 1.25, 7)):
    r = .62 - .16*abs(a); o = corte(suave([(-.24, -r*.62), (.24, -r*.62), (.3, 0), (.2, r*.7), (-.2, r*.7), (-.3, 0)]), ("#E09A3E", "#CB7F2B")[i % 2], (1.02*math.sin(a), -.05*(3-abs(i-3)), 1.02*math.cos(a) - .75), (math.pi/2, a, 0), padre=cu); pop(o, 6.9 + .06*i, son="pop" if i % 2 == 0 else None); T.append(o)
ga = vacio((-1.95, -1.5, .8)); ga.scale = (.88,)*3; o = corte(suave([((.82 + .04*(i % 2))*math.cos(i*.45), (.82 + .04*(i % 2))*math.sin(i*.45)) for i in range(14)]), "#C98A54", padre=ga); T.append(o); pop(o, 7.35, giro=2)
for i, (x, y) in enumerate(((-.3, .3), (.25, .4), (.4, -.15), (-.05, -.05), (-.42, -.25), (.1, -.5))): o = corte(suave(circ(.13, n=6)), "#4A2415", (x, -.05, y), padre=ga); pop(o, 7.6 + .05*i, son="tic")
for i, (x, z, r) in enumerate(((-3.1, 4.2, .3), (3.0, 3.6, -.5), (-2.5, 2.9, .9), (2.7, 5.0, .2))): o = corte([suave([(0, -.36), (.24, -.2), (.26, .16), (0, .36), (-.26, .16), (-.24, -.2)])], "#5A2E1A", (x, 3, z), (math.pi/2, r, 0)); pop(o, 8.1 + .1*i, giro=1.5); T.append(o)
titulo(["Esto es solo", "una hoja."], .5, 3.0); titulo(["Ahora", "se antoja."], 6.6, 10.35, "#D8432B", BLANCO)
termina(s, "papel_cafe", T)
