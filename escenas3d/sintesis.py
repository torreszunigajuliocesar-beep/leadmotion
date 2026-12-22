"""Sintetizador compartido: instrumentos y efectos propios, sin muestras de terceros."""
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
