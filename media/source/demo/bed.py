# Calm, steady music bed for the product demo: C – Am – F – G with soft arpeggio and pulse.
import sys, wave, numpy as np
D = float(sys.argv[1]); SR = 48000; N = int(D * SR)
L = np.zeros(N); R = np.zeros(N)
note = lambda n: 440 * 2 ** ((n - 69) / 12)
tt = lambda d: np.arange(int(SR * d)) / SR
def put(s, at, pan, g):
    i = int(at * SR); j = min(N, i + len(s))
    if i >= N: return
    s = s[: j - i] * g; L[i:j] += s * np.sqrt((1 - pan) / 2); R[i:j] += s * np.sqrt((1 + pan) / 2)
def env(n, a, r):
    e = np.ones(n); na, nr = int(SR * a), int(SR * r); e[:na] = np.linspace(0, 1, na); e[-nr:] *= np.linspace(1, 0, nr); return e
beat = 60 / 96; bar = 4 * beat
prog = [[48, 52, 55, 60], [45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59]]
t0 = 0.0; k = 0
while t0 < D:
    ch = prog[k % 4]; dur = 2 * bar
    t = tt(dur + 1.5); s = np.zeros(len(t))
    for n in ch:
        for det in (-.07, .07):
            f = note(n + 12 + det); s += np.sin(2 * np.pi * f * t) + .25 * np.sin(4 * np.pi * f * t)
    put(s * env(len(t), 1.2, 1.6) / 8, t0, (-1) ** k * .1, .05)
    for i in range(16):  # eighth-note arpeggio
        n = ch[[0, 1, 2, 3, 2, 1, 2, 3][i % 8]] + 24
        a = tt(.6); p = np.sin(2 * np.pi * note(n) * a) * np.exp(-a / .22) * env(len(a), .004, .3)
        put(p, t0 + i * beat / 2, (-.4 + (i % 4) * .27), .035)
    for i in range(8):  # soft pulse
        a = tt(.3); kk = np.sin(2 * np.pi * np.cumsum(42 + 60 * np.exp(-a / .04)) / SR) * np.exp(-a / .1)
        put(kk, t0 + i * beat, 0, .08)
    t0 += dur; k += 1
mix = np.stack([L, R], 1)
f = np.ones(N); fi, fo = int(SR * 2), int(SR * 4); f[:fi] = np.linspace(0, 1, fi); f[-fo:] = np.linspace(1, 0, fo)
mix *= f[:, None]
mix *= (10 ** (-20 / 20)) / np.sqrt((mix ** 2).mean())   # -20 dBFS RMS bed
mix = np.clip(mix, -.89, .89)
with wave.open('bed.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
print('peak dBFS', round(20 * np.log10(np.abs(mix).max()), 2))
