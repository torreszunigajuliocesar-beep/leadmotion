"""Sonido de los clips de papel: cada roce y golpe se toma de eventos.json, así coincide con la imagen. Uso: python audio_papel.py"""
import json, pathlib
import sintesis as S
from sintesis import *
S.DUR = 12; S.N = SR * 12
D = pathlib.Path("D:/LEADMOTION/renders3d"); u = rng.uniform
def env(d, a=.01, c=6): x = T(d); return np.minimum(1, x / a) * np.exp(-c * x / d)
def fibra(d, lo, hi, gr=60):
    """Roce de papel: ruido troceado en granos irregulares."""
    n = int(SR * d); g = np.zeros(n); k = rng.integers(0, n, int(gr * d) + 2)
    for i in k: L = min(n - i, int(SR * u(.004, .03))); g[i:i+L] += np.exp(-np.arange(L) / (L * .3 + 1)) * u(.3, 1)
    return fil(rng.normal(size=n) * (g + .08), lo, hi)
def suma(a, b): m = max(len(a), len(b)); return np.pad(a, (0, m - len(a))) + np.pad(b, (0, m - len(b)))
SON = {
 "hoja": lambda: fibra(.5, 700, 6500, 90) * np.sin(np.pi * T(.5) / .5).clip(0) ** .7 * .55,
 "dobla": lambda: np.r_[fibra(.16, 1200, 9000, 160) * env(.16, .03, 1.5) * .7, fibra(.05, 1800, 11000, 400) * env(.05, .002, 3) * 1.1],
 "rasga": lambda: fibra(.28, 1500, 9500, 420) * np.minimum(1, T(.28) / .02) * (1 - T(.28) / .28) * .6,
 "arruga": lambda: fibra(.26, 900, 8500, 210) * env(.26, .01, 2) * .9,
 "pop": lambda: suma(toc(u(300, 420)) * .5, fibra(.06, 1500, 9000, 300) * env(.06, .002, 4) * .6),
 "tic": lambda: fibra(.05, 1800, 10000, 500) * env(.05, .001, 5) * .7, "toc": lambda: toc(u(150, 200)) * .8,
 "golpe": lambda: golpe() * .5, "sello": lambda: golpe() * .7, "aire": lambda: fil(rng.normal(size=int(SR * .55)), 400, 3800) * np.sin(np.pi * T(.55) / .55) ** 2 * .3,
 "vierte": lambda: fil(rng.normal(size=int(SR * .8)), 500, 2600) * (.5 + .5 * np.sin(2*np.pi*13*T(.8) + np.sin(2*np.pi*3*T(.8)) * 3)) * np.sin(np.pi * T(.8) / .8) * .5}
def marimba(n, d=.9): x = T(d); f = hz(n); return (np.sin(2*np.pi*f*x) * np.exp(-5*x) + .35*np.sin(2*np.pi*f*3.93*x) * np.exp(-16*x) + .12*np.sin(2*np.pi*f*9.2*x) * np.exp(-40*x)) * np.minimum(1, x / .002) * .6
def pizz(n, d=.5): x = T(d); f = hz(n); return sum(np.sin(2*np.pi*f*k*x) * np.exp(-(6 + 3*k) * x) / k for k in range(1, 7)) * np.minimum(1, x / .002) * .5
C = {"papel_cafe": (100, [[60,64,67,71],[57,60,64,69],[62,65,69,72],[55,59,65,67]]), "papel_avion": (120, [[60,64,67,72],[55,59,62,67],[57,60,64,69],[53,57,60,65]]), "papel_viaje": (110, [[62,66,69,74],[59,62,66,71],[55,59,62,67],[57,61,64,69]]), "papel_mente": (90, [[65,69,72,76],[60,64,67,71],[62,65,69,72],[58,62,65,69]]), "papel_orden": (126, [[57,60,64,69],[53,57,60,65],[60,64,67,72],[55,59,62,67]])}
for n, (bpm, ac) in C.items():
    if not (D / n / "eventos.json").exists(): continue
    p = Pista(); b = 60 / bpm; t = .5; i = 0; pat = (0, 2, 1, 3, 2, 1, 3, 2)
    while t < 10.35:
        a = ac[(i // 8) % 4]; k = i % 8; pleno = t > 2.6
        p.pon(marimba(a[pat[k]] + 12), t, .3 if k % 2 == 0 else .2, (-1)**k * .35, .4)
        if k in (0, 3, 6): p.pon(pizz(a[0] - 12), t, .5, rev=.1)
        if pleno and k % 4 == 0: p.pon(bombo(12), t, .42, rev=.03)
        if pleno and k % 2 == 1: p.pon(shaker(), t, .2, .3, .1)
        if pleno and k == 4: p.pon(pizz(a[2]), t, .3, -.3, .3); p.pon(pizz(a[1]), t, .3, .3, .3)
        if k == 0: p.pon(pad(a, 8*b*.5 + .8, 1000), t, .35, rev=.4)
        t += b / 2; i += 1
    for j, m in enumerate((0, 1, 2, 3)): p.pon(marimba(ac[0][m] + 12, 1.4), 10.85 + j*.07, .4, (j - 1.5) / 3, .7)
    for tt, tipo, pan in json.loads((D / n / "eventos.json").read_text()): p.pon(SON[tipo](), max(0, tt), .85, pan, .12)
    p.guarda(n)
