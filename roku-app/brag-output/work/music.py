# Original soundtrack for the Striv TV Roku brag video. Pure Python (stdlib only).
# 120 BPM, C major. Hook (0-3s): pad + riser on F -> G. Drop at 3.0 (C - G - Am - F, 2 s per chord).
# Drums 3.0-20.0, final chord hit at 20.0, tail to 23.5. Effects are tuned to the key and on the beat grid.
import math, random, struct, wave

SR = 44100
DUR = 23.5
N = int(SR * DUR)
BEAT = 0.5
L = [0.0] * N
R = [0.0] * N
rnd = random.Random(7)
TAU = 2 * math.pi

def hz(note):  # MIDI note -> Hz
    return 440.0 * 2 ** ((note - 69) / 12)

def add(t0, samples, gain=1.0, pan=0.0):
    i0 = int(t0 * SR)
    gl, gr = gain * math.sqrt((1 - pan) / 2) * 1.414, gain * math.sqrt((1 + pan) / 2) * 1.414
    for k, v in enumerate(samples):
        i = i0 + k
        if 0 <= i < N:
            L[i] += v * gl
            R[i] += v * gr

def env_adsr(n, a, d, s, r_len):
    out = []
    for k in range(n):
        t = k / SR
        if t < a: e = t / a
        elif t < a + d: e = 1 - (1 - s) * (t - a) / d
        else: e = s
        rem = (n - k) / SR
        if rem < r_len: e *= rem / r_len
        out.append(e)
    return out

# ---------- instruments ----------
def kick(gain=1.0):
    n = int(0.32 * SR); out = []; ph = 0.0
    for k in range(n):
        t = k / SR
        f = 45 + 95 * math.exp(-t * 28)
        ph += TAU * f / SR
        out.append(math.sin(ph) * math.exp(-t * 9) * gain + (rnd.uniform(-1, 1) * math.exp(-t * 300) * 0.15))
    return out

def noise_hit(length, decay, lp=0.5, hp=True):
    n = int(length * SR); out = []; y = 0.0; prev = 0.0
    for k in range(n):
        x = rnd.uniform(-1, 1)
        y += lp * (x - y)                 # one-pole lowpass
        v = (y - prev) if hp else y        # crude highpass
        prev = y
        out.append(v * math.exp(-k / SR * decay))
    return out

def clap():
    a = noise_hit(0.18, 22, lp=0.55)
    b = noise_hit(0.18, 22, lp=0.55)
    return [a[k] + (b[k - 400] if k >= 400 else 0) * 0.8 for k in range(len(a))]

def tone(note, length, wave="sin", a=0.005, d=0.1, s=0.6, r=0.08, bright=0.3):
    n = int(length * SR); f = hz(note); e = env_adsr(n, a, d, s, r); out = []
    for k in range(n):
        p = TAU * f * k / SR
        if wave == "saw":
            v = math.sin(p) + bright * math.sin(2 * p) / 2 + bright * 0.6 * math.sin(3 * p) / 3 + bright * 0.4 * math.sin(4 * p) / 4
        elif wave == "pluck":
            v = (math.sin(p) + 0.5 * math.sin(2 * p) * math.exp(-k / SR * 18) + 0.25 * math.sin(3 * p) * math.exp(-k / SR * 30))
        else:
            v = math.sin(p)
        out.append(v * e[k])
    return out

def pad(notes, length, gain):
    n = int(length * SR); e = env_adsr(n, 0.35, 0.4, 0.85, 0.5)
    outL, outR = [0.0] * n, [0.0] * n
    for note in notes:
        f = hz(note)
        for k in range(n):
            p = TAU * f * k / SR
            v = math.sin(p) + 0.18 * math.sin(2 * p)
            outL[k] += v * math.sin(p * 1.0015 + 0.3) * 0 + v
            outR[k] += math.sin(p * 1.003) + 0.18 * math.sin(2 * p * 1.003)
    return [x * e[k] * gain for k, x in enumerate(outL)], [x * e[k] * gain for k, x in enumerate(outR)]

def add_stereo(t0, ls, rs):
    i0 = int(t0 * SR)
    for k in range(len(ls)):
        i = i0 + k
        if 0 <= i < N:
            L[i] += ls[k]; R[i] += rs[k]

# ---------- harmony ----------
# chords as MIDI (pad voicing), bass root
C, G, Am, F = [60, 64, 67], [59, 62, 67], [57, 60, 64], [57, 60, 65]
ROOT = {id(C): 36, id(G): 43, id(Am): 45, id(F): 41}
prog = [C, G, Am, F]

# Hook: F (0-1.5) -> G (1.5-3.0), soft
l, r = pad(F, 1.6, 0.07); add_stereo(0.0, l, r)
l, r = pad([55, 59, 62, 67], 1.6, 0.085); add_stereo(1.45, l, r)
# riser: filtered noise swelling into the drop
n = int(2.9 * SR); y = 0.0; ris = []
for k in range(n):
    t = k / SR; lp = 0.02 + 0.5 * (t / 2.9) ** 2
    y += lp * (rnd.uniform(-1, 1) - y)
    ris.append(y * (t / 2.9) ** 2.2)
add(0.1, ris, 0.35)
# line 2 lands at 1.0: soft low pluck on G
add(1.0, tone(43, 0.9, "pluck", d=0.4, s=0.2, r=0.3), 0.22)

# Main section 3.0 - 20.0: chord every 2 s
t = 3.0; ci = 0
while t < 20.0 - 1e-6:
    ch = prog[ci % 4]
    seg = min(2.0, 20.0 - t)
    l, r = pad(ch, seg + 0.15, 0.06); add_stereo(t, l, r)
    root = ROOT[id(ch)]
    # bass: 8th notes, octave bounce on the off-beats
    for b8 in range(int(seg / 0.25)):
        note = root if b8 % 2 == 0 else root + 12
        add(t + b8 * 0.25, tone(note, 0.22, "saw", d=0.08, s=0.5, r=0.05, bright=0.5), 0.20)
    # pluck arpeggio on 8ths, alternating pan
    arp = [ch[0] + 12, ch[1] + 12, ch[2] + 12, ch[1] + 12]
    for b8 in range(int(seg / 0.25)):
        add(t + b8 * 0.25, tone(arp[b8 % 4], 0.3, "pluck", d=0.15, s=0.1, r=0.12), 0.085, pan=(-0.45 if b8 % 2 else 0.45))
    t += 2.0; ci += 1

# Drums 3.0 - 20.0
KICK, CLAP = kick(), clap()
beat_t = 3.0; bi = 0
while beat_t < 20.0 - 1e-6:
    add(beat_t, KICK, 0.62)
    if bi % 2 == 1:
        add(beat_t, CLAP, 0.20)
    for h in (0.0, 0.25):
        add(beat_t + h, noise_hit(0.035, 120, lp=0.9), 0.045 if h else 0.03, pan=0.25)
    beat_t += BEAT; bi += 1

# ---------- sound effects (on the grid, in key) ----------
def whoosh(t_end, length=0.4, gain=0.12):
    n = int(length * SR); y = 0.0; out = []
    for k in range(n):
        x = k / n; lp = 0.03 + 0.35 * x
        y += lp * (rnd.uniform(-1, 1) - y)
        out.append(y * math.sin(math.pi * x) ** 1.5)
    add(t_end - length, out, gain)

def tick(t0, note=91, gain=0.05):          # G6, soft
    add(t0, tone(note, 0.06, "sin", a=0.001, d=0.03, s=0.0, r=0.02), gain, pan=0.2)

# drop impact at 3.0
boom = [math.sin(TAU * (55 + 30 * math.exp(-k / SR * 8)) * k / SR) * math.exp(-k / SR * 3.2) for k in range(int(1.3 * SR))]
add(3.0, boom, 0.32)
add(3.0, noise_hit(0.8, 5, lp=0.25), 0.09)
for te in (5.5, 9.5, 12.5, 15.5, 18.0):
    whoosh(te, 0.35, 0.09)
for tt in (6.0, 6.5, 10.5, 13.5, 14.5, 18.5, 19.0):
    tick(tt)
# pop-up at 7.5: short upward blip on C6 -> E6
add(7.5, tone(84, 0.07, "sin", a=0.001, d=0.04, s=0.0, r=0.02), 0.07)
add(7.56, tone(88, 0.09, "sin", a=0.001, d=0.05, s=0.0, r=0.03), 0.07)

# Outro at 20.0: big whoosh in, C major hit, crash tail, shimmer arpeggio on the logo
whoosh(20.0, 0.5, 0.14)
for nt, g in ((36, 0.26), (48, 0.16), (55, 0.12), (60, 0.12), (64, 0.10), (67, 0.10), (72, 0.07)):
    add(20.0, tone(nt, 3.4, "pluck", a=0.002, d=1.2, s=0.25, r=1.6), g)
l, r = pad([60, 64, 67, 72], 3.5, 0.06); add_stereo(20.0, l, r)
add(20.0, noise_hit(2.6, 1.6, lp=0.35), 0.06)
add(20.0, KICK, 0.7)
for k, nt in enumerate((72, 76, 79, 84)):
    add(20.35 + k * 0.125, tone(nt, 0.5, "pluck", d=0.2, s=0.1, r=0.25), 0.07, pan=(-0.3 + 0.2 * k))

# ---------- master ----------
peak = max(max(abs(x) for x in L), max(abs(x) for x in R)) or 1.0
fade_start = DUR - 0.9
frames = bytearray()
for i in range(N):
    t = i / SR
    g = 1.0
    if t < 0.05: g = t / 0.05
    if t > fade_start: g = max(0.0, (DUR - t) / (DUR - fade_start))
    l = math.tanh(1.4 * L[i] / peak) / math.tanh(1.4) * 0.89 * g
    r = math.tanh(1.4 * R[i] / peak) / math.tanh(1.4) * 0.89 * g
    frames += struct.pack("<hh", int(l * 32767), int(r * 32767))
with wave.open("music.wav", "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(bytes(frames))
print("music.wav", DUR, "s")
