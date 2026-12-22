"""Música y efectos de cada pieza: síntesis propia, sin muestras de terceros. Uso: python audio.py"""
import pathlib, wave
import numpy as np
SR, DUR = 48000, 17; N = SR * DUR; rng = np.random.default_rng(3)
OUT = pathlib.Path(__file__).resolve().parents[1] / "showreel/public/p3d"; OUT.mkdir(parents=True, exist_ok=True)
T = lambda d: np.arange(int(SR * d)) / SR
hz = lambda n: 440 * 2 ** ((n - 69) / 12)
def fil(x, lo=0, hi=20000):
    F = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); F *= 1 / (1 + (f / hi) ** 4)
    if lo: F *= 1 - 1 / (1 + (f / lo) ** 4)
    return np.fft.irfft(F, len(x))
class Pista:
    def __init__(s): s.x = np.zeros((2, N)); s.r = np.zeros((2, N))
    def pon(s, y, t, g=1, pan=0, rev=.25):
        i = int(t * SR)
        if i >= N: return
        y = y[:N - i] * g
        for c, k in ((0, np.sqrt((1 - pan) / 2)), (1, np.sqrt((1 + pan) / 2))): s.x[c, i:i+len(y)] += y * k * 1.3; s.r[c, i:i+len(y)] += y * k * rev * 1.3
    def guarda(s, n):
        L = int(SR * 2.2); e = np.exp(-np.arange(L) / SR * 2.6)
        for c in (0, 1):
            ir = fil(rng.normal(size=L) * e, 250, 6000); ir /= np.sqrt((ir ** 2).sum()); M = N + L; s.x[c] += np.fft.irfft(np.fft.rfft(s.r[c], M) * np.fft.rfft(ir, M), M)[:N]
        x = np.tanh(s.x * .62 / np.percentile(np.abs(s.x), 99.9)); x *= .72 / np.abs(x).max(); f = int(1.3 * SR); x[:, -f:] *= np.linspace(1, 0, f) ** 1.4; x[:, :480] *= np.linspace(0, 1, 480)
        with wave.open(str(OUT / f"{n}.wav"), "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x.T * 32767).astype("<i2").tobytes())
def pad(ns, d, br=1400): x = T(d); s = sum(np.sin(2*np.pi*hz(n)*k*(1+j*.003)*x + j) / k ** 1.4 for n in ns for k in range(1, 7) for j in (-1, 0, 1)); return fil(s, 90, br) * np.minimum(1, x / (d * .3)) * np.minimum(1, (d - x) / (d * .35)) * .1
def tecla(n, d=1.6, br=3200): x = T(d); return fil(sum(np.sin(2*np.pi*hz(n)*k*x) * np.exp(-(2.2 + k * 1.6) * x) / k for k in range(1, 7)), 0, br) * np.minimum(1, x / .004) * .5
def bajo(n, d=.45): x = T(d); return np.tanh(1.6 * np.sin(2*np.pi*hz(n)*x) + .3 * np.sin(4*np.pi*hz(n)*x)) * np.exp(-4 * x) * np.minimum(1, x / .006) * .7
def bombo(g=9): x = T(.4); return np.sin(2*np.pi*(45*x + 4.5*(1 - np.exp(-30*x)))) * np.exp(-g*x)
def shaker(): x = T(.09); return fil(rng.normal(size=len(x)), 6000, 14000) * np.exp(-x * 55) * .5
def aire(d, up=True): x = T(d); e = (x / d) ** 2.2 if up else np.exp(-x / d * 5); return fil(rng.normal(size=len(x)), 500, 5200) * e * .5
def golpe(): x = T(1.4); return np.tanh(2 * np.sin(2*np.pi*(36*x + 2.6*(1 - np.exp(-18*x))))) * np.exp(-3*x) + fil(rng.normal(size=len(x)), 150, 2200) * np.exp(-11*x) * .35
def metal(f, d=.5): x = T(d); return sum(np.sin(2*np.pi*f*r*x) * np.exp(-(7 + 4*i) * x) / (i + 1) for i, r in enumerate((1, 2.76, 5.4, 8.93))) * .3
def toc(f=190): x = T(.14); return (np.sin(2*np.pi*f*x*(1 + .5*np.exp(-60*x))) * np.exp(-34*x) + fil(rng.normal(size=len(x)), 900, 5000) * np.exp(-120*x) * .5) * .8
def lapiz(d): x = T(d); return fil(rng.normal(size=len(x)), 2400, 8000) * (.55 + .45 * np.sin(2*np.pi*9*x) ** 2) * np.minimum(1, x / .03) * np.minimum(1, (d - x) / .05) * .22
def base(p, ac, ra, desde, bpm=120, denso=1, hasta=15):
    b = 60 / bpm
    for i, (a, r) in enumerate(zip(ac, ra)):
        p.pon(pad(a, 8*b + 1.4), i*8*b - (.0 if i == 0 else .3), .9, rev=.5)
        for q in range(16):
            t = i*8*b + q*b/2
            if t < desde or t > hasta: continue
            p.pon(tecla(a[(q*3) % len(a)] + 12), t, .2 * denso, (-1) ** q * .5, .6)
            if q % 4 == 0: p.pon(bombo(), t, .75, rev=.03)
            if q % 2 == 1: p.pon(shaker(), t, .28, .3, .1)
            if q in (0, 3, 6, 11): p.pon(bajo(r), t, .55, rev=.03)
# Arquitectura: del silencio del plano a la calidez de la noche
p = Pista(); base(p, [[57,60,64,71],[53,57,60,64],[60,64,67,71],[55,59,62,69],[53,57,60,67]], [33,29,36,31,29], 3)
for t, d in ((.45, .5), (1.0, .45), (1.4, .7), (2.0, .4)): p.pon(lapiz(d), t, .8, rng.uniform(-.5, .5))
p.pon(aire(1), 2, .5); p.pon(golpe(), 3, .8); p.pon(golpe(), 5.8, .8); p.pon(golpe(), 7.0, .9)
for i in range(42): p.pon(toc(420 + i*7), 6.85 + i*.03, .16, -.5 + i/42)
for i in range(30): p.pon(toc(230 + i*3), 7.55 + i*.03, .2, .5 - i/30)
p.pon(aire(1.3), 8.6, .5, .2); p.pon(aire(1.4), 10.6, .5); p.pon(golpe(), 12, .7)
for j, n in enumerate((69, 72, 76, 81, 84)): p.pon(tecla(n, 3), 12.0 + j*.09, .4, (j - 2) / 3, .8)
p.guarda("arquitectura")
# Ingeniería: pulso mecánico y metal
p = Pista(); base(p, [[50,57,62,65],[48,55,60,64],[46,53,58,62],[48,55,60,67],[50,57,62,69]], [26,24,22,24,26], 2.5, denso=.8)
for i in range(64): t = i*.25; p.pon(metal(1900 + 160*(i % 3), .12), t, .13 if 2.5 < t < 14.8 else .07, (-1) ** i * .4, .3)
for i in range(8): p.pon(metal(900 + i*60, .3), 2.4 + i*.05, .3, -.6 + i*.17); p.pon(metal(700 + i*40, .35), 14.0 + i*.05, .34, -.6 + i*.17); p.pon(toc(150), 14.1 + i*.05, .3)
p.pon(aire(.9), 2, .5)
for k, t in enumerate((3.0, 3.25, 3.5, 3.75, 4.0)): p.pon(aire(.5, False), t, .35, (-1) ** k * .3); p.pon(metal(520 + 90*k, .9), t, .32, (-1) ** k * .3, .5)
for k, t in enumerate((8.7, 8.95, 9.2, 9.45)): p.pon(toc(120), t, .8); p.pon(metal(430 + 60*k, .7), t, .35)
p.pon(golpe(), 9.5, .8); p.pon(aire(1), 12.9, .5); p.pon(golpe(), 13.95, .9); p.pon(golpe(), 14.6, .7); p.guarda("ingenieria")
# Interiorismo: cálido y ligero
p = Pista(); base(p, [[60,64,67,71],[57,60,64,67],[53,57,60,64],[55,59,62,65],[53,57,60,64]], [36,33,29,31,29], 2, denso=1.15)
for i in range(46): p.pon(toc(300 + rng.uniform(-60, 90)), .85 + i*.027, .2, -.6 + i/40)
for i in range(30): p.pon(toc(520 + i*6), 2.0 + i*.022, .1, -.2 + i/60)
for t, f in ((2.95, 95), (3.4, 170), (3.45, 210), (3.95, 105), (4.35, 130), (4.55, 160), (4.95, 220), (5.25, 260), (5.3, 280)): p.pon(toc(f), t, .85, rng.uniform(-.4, .4))
for i in range(26): p.pon(toc(480 + rng.uniform(-90, 90)), 4.55 + i*.018, .1, .5)
for t, r in ((6.6, 0), (9.4, 3)):
    p.pon(aire(1.0), t - .1, .45, -.3); p.pon(aire(1.0, False), t + .75, .4, .3)
    for j, n in enumerate((72, 76, 79, 83, 88)): p.pon(tecla(n + r, 2), t + .2 + j*.12, .3, -.6 + j*.3, .8)
p.pon(aire(1.2), 11.4, .4); p.pon(toc(900), 12.55, .8); p.pon(golpe(), 12.6, .5)
for j, n in enumerate((65, 69, 72, 76, 81)): p.pon(tecla(n, 3.2), 12.65 + j*.1, .36, (j - 2) / 3, .8)
p.guarda("interiorismo")
