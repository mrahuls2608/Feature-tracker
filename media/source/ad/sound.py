import json, numpy as np, wave
C = json.load(open('cues.json'))
SR = 48000
D = C['duration']
N = int(SR * D)
L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(7)
def t_(dur): return np.arange(int(SR * dur)) / SR
def env(n, a, r, sustain=1.0):
    e = np.ones(n) * sustain
    na, nr = int(SR * a), int(SR * r)
    if na: e[:na] = np.linspace(0, sustain, na)
    if nr: e[-nr:] *= np.linspace(1, 0, nr)
    return e
def put(sig, at, pan=0.0, gain=1.0):
    i = int(at * SR); j = min(N, i + len(sig))
    if i >= N or j <= i: return
    s = sig[: j - i] * gain
    L[i:j] += s * np.sqrt((1 - pan) / 2); R[i:j] += s * np.sqrt((1 + pan) / 2)
def note(f): return 440 * 2 ** ((f - 69) / 12)
def tone(freq, dur, harm=(1, .35, .15), a=.005, r=.2, decay=None):
    t = t_(dur); s = sum(h * np.sin(2 * np.pi * freq * (k + 1) * t) for k, h in enumerate(harm))
    e = env(len(t), a, r)
    if decay: e *= np.exp(-t / decay)
    return s * e
def noise(dur): return rng.standard_normal(int(SR * dur))
def lowpass(x, cutoff):
    a = np.exp(-2 * np.pi * cutoff / SR); y = np.zeros_like(x); acc = 0.0
    for i in range(len(x)): acc = (1 - a) * x[i] + a * acc; y[i] = acc
    return y
def bandnoise(dur, lo, hi):
    x = noise(dur); return lowpass(x, hi) - lowpass(x, lo)

# ── Pad (chords per section) ──
def pad(notes, start, dur, gain=.05):
    t = t_(dur); s = np.zeros(len(t))
    for n in notes:
        for det in (-0.08, 0.08):
            f = note(n + det)
            s += np.sin(2 * np.pi * f * t) + .3 * np.sin(2 * np.pi * 2 * f * t) + .12 * np.sin(2 * np.pi * 3 * f * t)
    s *= env(len(t), min(1.2, dur / 3), min(1.5, dur / 2.5))
    put(s, start, -0.15, gain / len(notes)); put(s, start + 0.012, 0.15, gain / len(notes))
S = C['scenes']
pad([57, 60, 64], 0.0, 4.9, .09)          # Am  — almost
pad([53, 57, 60, 64], 4.4, 4.9, .09)      # Fmaj7 — signal
pad([50, 53, 57, 60], 8.9, 5.8, .09)      # Dm7 — insight
pad([48, 52, 55, 59], 14.4, 3.4, .10)     # Cmaj7 — ship
pad([55, 59, 62, 66], 17.6, 3.2, .10)     # G(add#4 colour) — paid
pad([53, 57, 60, 64], 20.4, 2.9, .10)     # F — proof
pad([55, 59, 62, 67], 23.1, 3.2, .10)     # G — proof lift
pad([48, 52, 55, 60, 64, 72], 26.0, 5.0, .16)  # C — end

# ── Pulse ──
beat = 0.6
def kick():
    t = t_(.32); f = 45 + 80 * np.exp(-t / .045)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .12)
def hat():
    return bandnoise(.06, 6000, 12000) * np.exp(-t_(.06) / .015)
t = S['signal']
while t < S['end'] - .05:
    g = .22 if t < S['insight'] else .3
    put(kick(), t, 0, g)
    if t >= S['insight']: put(hat(), t + beat / 2, .25, .12 if t < S['ship'] else .16)
    t += beat

# ── SFX ──
def click():
    a = bandnoise(.04, 1500, 7000) * np.exp(-t_(.04) / .006) * 1.5
    return a + tone(2100, .04, (1,), a=.001, r=.03)[:len(a)]
put(click(), C['tap1'], -.4, .5); put(click(), C['tap2'], -.4, .5)
# abandon: falling sigh
tt = t_(.7); f = 520 * np.exp(-tt * 1.3); put(np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(tt), .02, .4) * .6, C['abandon'] + .5, -.3, .35)
# whoosh with the signal flight
def whoosh(dur):
    x = bandnoise(dur, 400, 5000); n = len(x); e = np.sin(np.linspace(0, np.pi, n)) ** 2; return x * e
put(whoosh(C['land'] - C['lift'] + .2), C['lift'] - .1, 0, 1.6)
put(tone(note(81), .35, (1, .2), a=.002, r=.3, decay=.12), C['land'], .4, .35)     # landing pop
put(tone(note(88), .3, (1,), a=.002, r=.25, decay=.1), C['land'] + .03, .4, .15)
# small blips for streaming dots (deterministic)
def rnd(i):
    x = np.sin(i * 127.1 + 311.7) * 43758.5453; return x - np.floor(x)
for i in range(46):
    wave_ = 0 if i < 26 else 1
    start = 5.0 + rnd(i) * 6.2 if wave_ == 0 else 19.2 + rnd(i) * 5.4
    dur = 1.1 + rnd(i + 99) * .6
    put(tone(note(84 + (i % 5) * 2), .12, (1,), a=.002, r=.1, decay=.04), start + dur, (rnd(i + 3) - .5), .06)
# funnel bars: rising notes, then the drop
for i, at in enumerate(C['bars']):
    put(tone(note([72, 76, 79, 74][i]), .5, (1, .3, .1), a=.004, r=.4, decay=.18), at + .1, -.1 + i * .1, .28 if i < 3 else .18)
dt = t_(.9); thud = np.sin(2 * np.pi * np.cumsum(70 * np.exp(-dt * 1.5)) / SR) * np.exp(-dt / .3)
put(thud, C['drop'], 0, .7); put(tone(note(63), .9, (1, .4), a=.01, r=.6, decay=.35), C['drop'], .2, .18)
# toggle + slider sweep
put(click(), C['toggle'], .3, .45); put(tone(note(79), .15, (1,), a=.001, r=.1, decay=.05), C['toggle'] + .02, .3, .2)
st = t_(C['slideEnd'] - C['slideStart']); f = 500 + 500 * (st / st[-1]); put(np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(st), .05, .2) * .25, C['slideStart'], .3, .5)
# paid chime (bell arpeggio)
for k, n in enumerate([72, 76, 79, 84]):
    put(tone(note(n), 1.4, (1, .5, .25, .12), a=.002, r=1.0, decay=.5), C['paid'] + k * .07, -.2 + k * .12, .2)
put(whoosh(1.5), C['lift2'] - .05, .1, 1.2)
# climb: rising arpeggio of 16ths
arp = [57, 60, 64, 67, 60, 64, 67, 72, 64, 67, 71, 74, 67, 71, 74, 79]
at = C['climb']
for k in range(24):
    n = arp[k % 16] + (12 if k >= 16 else 0)
    put(tone(note(n), .25, (1, .25), a=.003, r=.2, decay=.09), at + k * .15, (-.5 + (k % 4) / 3), .14)
# logo: swell + shimmer
sw = t_(1.2); put(bandnoise(1.2, 2000, 9000) * (sw / sw[-1]) ** 2 * .6, C['logo'] - 1.1, 0, .6)
for k, n in enumerate([60, 64, 67, 72, 76, 79, 84]):
    put(tone(note(n), 4.2, (1, .4, .2), a=.01, r=3.0, decay=2.2), C['logo'] + k * .03, -.3 + k * .1, .12)
put(kick(), C['logo'], 0, .45)

# ── master ──
mix = np.stack([L, R], 1)
fade = np.ones(N); fo = int(SR * 1.2); fade[-fo:] = np.linspace(1, 0, fo); fi = int(SR * .3); fade[:fi] = np.linspace(0, 1, fi)
mix *= fade[:, None]
mix = np.tanh(mix * 1.3) / 1.3
peak = np.abs(mix).max(); mix *= (10 ** (-3.0 / 20)) / peak
pcm = (mix * 32767).astype('<i2')
with wave.open('ad_sound.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('peak dBFS', round(20 * np.log10(np.abs(mix).max()), 2), 'rms dBFS', round(20 * np.log10(np.sqrt((mix ** 2).mean())), 2), 'secs', N / SR)
