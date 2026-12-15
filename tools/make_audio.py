# MULTIMONS — generates longer cozy/epic chiptune WAVs (title, battle, victory).
# All music is synthesized by this script -> CC0 by this project.
# Run: python tools/make_audio.py
import math, os, struct, wave

SR = 22050
BEAT = 0.28  # seconds per beat (chiptune ~214 BPM feel)
OUT = os.path.join(os.path.dirname(__file__), "..", "assets", "audio")
os.makedirs(OUT, exist_ok=True)


def fr(midi):
    """MIDI note number -> frequency (69 = A4 = 440 Hz)."""
    return 440.0 * (2.0 ** ((midi - 69) / 12.0))


def render(track, wave_fn, vol=1.0, attack=0.01, sustain=0.7):
    """track: list of (midi or None, beats). Envelope: attack, sustain, release."""
    samples = []
    for midi, beats in track:
        n = max(1, int(SR * beats * BEAT))
        if midi is None:
            samples += [0.0] * n
            continue
        f = fr(midi)
        for i in range(n):
            t = i / SR
            env = min(1.0, i / (SR * attack))
            if i > n * sustain:
                env *= max(0.0, 1.0 - (i - n * sustain) / max(1.0, n * (1 - sustain)))
            samples.append(wave_fn(2 * math.pi * f * t) * env)
    peak = max(1e-9, max(abs(s) for s in samples))
    return [s / peak * vol for s in samples]


def square(p): return 1.0 if math.sin(p) >= 0 else -1.0
def tri(p): return 2.0 / math.pi * math.asin(math.sin(p))
def pulse(p): return 0.7 if math.sin(p) >= 0 else -0.7


def noise_val(i, seed=1):
    x = (i * 1103515245 + seed * 12345 + 987654321) & 0x7fffffff
    return (x / 0x3fffffff) - 1.0


def kick(dur=0.12):
    n = int(SR * dur)
    out = []
    for i in range(n):
        t = i / SR
        f = 110 * math.exp(-t * 30) + 40
        env = math.exp(-t * 22)
        out.append(math.sin(2 * math.pi * f * t) * env)
    return out


def snare(dur=0.11):
    n = int(SR * dur)
    out = []
    for i in range(n):
        t = i / SR
        env = math.exp(-t * 34)
        body = math.sin(2 * math.pi * 190 * t) * 0.5
        out.append((noise_val(i, 7) * 0.9 + body) * env)
    return out


def hat(dur=0.035, seed=3):
    n = int(SR * dur)
    prev = 0.0
    out = []
    for i in range(n):
        t = i / SR
        nz = noise_val(i, seed)
        # crude high-pass: difference of consecutive noise samples
        out.append((nz - prev) * 0.6 * math.exp(-t * 70))
        prev = nz
    return out


def crash(dur=0.5, seed=11):
    n = int(SR * dur)
    return [noise_val(i, seed) * math.exp(-(i / SR) * 5) * 0.6 for i in range(n)]


def drum_bar(pattern, seed=1):
    """pattern: 8 chars for 8 beats. K kick, S snare, H hat, X crash, . rest."""
    out = []
    for b, ch in enumerate(pattern):
        base = len(out)
        hit = None
        if ch == "K":
            hit = kick()
        elif ch == "S":
            hit = snare()
        elif ch == "H":
            hit = hat(seed=seed + b)
        elif ch == "X":
            hit = crash(seed=seed + b)
        if hit:
            if len(out) < base + int(SR * BEAT):
                out += [0.0] * (base + int(SR * BEAT) - len(out))
            for i, s in enumerate(hit):
                if base + i < len(out):
                    out[base + i] += s
                else:
                    out.append(s)
    # pad the bar
    need = int(SR * BEAT * 8)
    if len(out) < need:
        out += [0.0] * (need - len(out))
    return out[:need]


def drums(section_patterns):
    out = []
    for idx, pat in enumerate(section_patterns):
        out += drum_bar(pat, seed=10 + idx)
    return out


def mix_tracks(parts, peak=0.9):
    n = max(len(t) for t, _ in parts)
    out = [0.0] * n
    for t, w in parts:
        for i, s in enumerate(t):
            out[i] += s * w
    m = max(1e-9, max(abs(s) for s in out))
    return [s / m * peak for s in out]


def bar(*items):
    """helper: bar of exactly 8 beats from (midi, beats) items; asserts time."""
    beats = sum(b for _, b in items)
    assert abs(beats - 8) < 1e-6, (beats, items)
    return list(items)


def section(bars):
    out = []
    for b in bars:
        out += b
    return out


def chord_bar_arp(chord, octave=12, beats_each=1.0):
    """8-beat arpeggio of a triad (3 notes up/down)."""
    tones = [chord[0] + octave, chord[1] + octave, chord[2] + octave]
    seq = tones + [tones[2] + 0, tones[1], tones[0], tones[1], tones[2]]
    return [(m, beats_each) for m in seq]


def chord_bar_bass(root):
    return [(root, 2), (root, 1), (root + 7, 1), (root, 2), (root + 7, 2)]


# ---------------- TITLE — cozy, wide, slowly building (16 bars = 35.8 s) ----------------
# chords: C  G  Am  F  (x4)
C = [48, 52, 55]
G = [43, 47, 50]
Am = [45, 48, 52]
F = [41, 45, 48]
prog = [C, G, Am, F]
roots = [36, 43, 45, 41]

mel_A = [
    bar((72, 1), (76, 1), (79, 1), (76, 1), (74, 1), (72, 1), (67, 2)),
    bar((74, 1), (71, 1), (67, 1), (71, 1), (74, 1), (76, 1), (79, 2)),
    bar((81, 1), (79, 1), (76, 1), (72, 1), (76, 1), (79, 1), (81, 2)),
    bar((79, 1), (77, 1), (76, 1), (72, 1), (69, 1), (72, 1), (76, 2)),
]
mel_B = [
    bar((84, 1), (83, 1), (79, 1), (76, 1), (79, 1), (84, 1), (83, 2)),
    bar((86, 1), (83, 1), (79, 1), (74, 1), (79, 1), (83, 1), (86, 2)),
    bar((84, 1), (81, 1), (76, 1), (72, 1), (76, 1), (81, 1), (84, 2)),
    bar((83, 1), (81, 1), (77, 1), (72, 1), (69, 1), (72, 1), (77, 2)),
]
title_melody = section(mel_A) + section(mel_B) + section(mel_A) + section(mel_B)
title_bass = []
title_arp = []
for rep in range(4):
    for i, ch in enumerate(prog):
        title_bass += chord_bar_bass(roots[i])
        title_arp += chord_bar_arp(ch, octave=24 if rep < 2 else 12, beats_each=1.0)
title_lead = render(title_melody, tri, 0.55)
title_lead2 = render([(m + 12 if m else None, b) for m, b in title_melody], tri, 0.18)
title_bass_s = render(title_bass, square, 0.32)
title_arp_s = render(title_arp, tri, 0.16)
title_drums = drums([
    "K--H--H-", "K--H--H-", "K--H--H-", "K-H-H-H-",
    "K-H-S-H-", "K-H-S-H-", "K-H-S-H-", "K-H-S-H-",
    "K-H-S-H-", "K-H-S-H-", "K-H-S-H-", "K-H-S-H-",
    "K-H-S-HH", "K-H-S-HH", "K-XS-H-HS", "K-XSHSH-",
])
title = mix_tracks([(title_lead, 0.62), (title_lead2, 0.22), (title_bass_s, 0.5), (title_arp_s, 0.3), (title_drums, 0.42)])

# ---------------- BATTLE — driving, epic, developing (16 bars = 35.8 s) ----------------
# chords: Am  F  C  G
Am4 = [57, 60, 64]
F4 = [53, 57, 60]
C4 = [48, 52, 55]
G4 = [55, 59, 62]
bprog = [Am4, F4, C4, G4]
broots = [45, 41, 36, 43]

intro_riff = [
    bar((45, 1), (45, 1), (48, 1), (45, 1), (52, 2), (50, 2)),
    bar((41, 1), (41, 1), (45, 1), (41, 1), (48, 2), (47, 2)),
    bar((48, 1), (48, 1), (52, 1), (48, 1), (55, 2), (52, 2)),
    bar((43, 1), (43, 1), (47, 1), (43, 1), (50, 2), (47, 2)),
]
battle_A = [
    bar((69, 0.5), (69, 0.5), (72, 0.5), (69, 0.5), (76, 1), (74, 0.5), (72, 0.5), (69, 1), (76, 1), (74, 1), (72, 1)),
    bar((65, 0.5), (65, 0.5), (69, 0.5), (65, 0.5), (72, 1), (74, 0.5), (72, 0.5), (69, 1), (72, 1), (74, 1), (76, 1)),
    bar((72, 0.5), (72, 0.5), (76, 0.5), (72, 0.5), (79, 1), (77, 0.5), (76, 0.5), (72, 1), (79, 1), (77, 1), (76, 1)),
    bar((67, 0.5), (67, 0.5), (71, 0.5), (67, 0.5), (74, 1), (76, 0.5), (74, 0.5), (71, 1), (74, 1), (76, 1), (79, 1)),
]
battle_B = [
    bar((81, 0.5), (81, 0.5), (84, 0.5), (81, 0.5), (88, 1), (86, 0.5), (84, 0.5), (81, 1), (88, 1), (86, 1), (84, 1)),
    bar((77, 0.5), (77, 0.5), (81, 0.5), (77, 0.5), (84, 1), (86, 0.5), (84, 0.5), (81, 1), (84, 1), (86, 1), (88, 1)),
    bar((84, 0.5), (84, 0.5), (88, 0.5), (84, 0.5), (91, 1), (89, 0.5), (88, 0.5), (84, 1), (91, 1), (89, 1), (88, 1)),
    bar((79, 0.5), (79, 0.5), (83, 0.5), (79, 0.5), (86, 1), (88, 0.5), (86, 0.5), (83, 1), (86, 1), (88, 1), (91, 1)),
]
battle_melody = section(intro_riff) + section(battle_A) + section(battle_B) + section([[(m + 12 if m else None, b) for m, b in b] for b in battle_A])
battle_bass = []
battle_arp = []
for rep in range(4):
    for i, ch in enumerate(bprog):
        battle_bass += [(broots[i], 1), (broots[i], 1), (broots[i] + 7, 1), (broots[i], 1),
                        (broots[i], 1), (broots[i] + 7, 1), (broots[i], 1), (broots[i] + 12, 1)]
        battle_arp += chord_bar_arp(ch, octave=24 if rep >= 2 else 12, beats_each=0.5) + chord_bar_arp(ch, octave=24 if rep >= 2 else 12, beats_each=0.5)
battle_lead = render(battle_melody, pulse, 0.55)
battle_lead2 = render([(m + 12 if m else None, b) for m, b in battle_melody], square, 0.16)
battle_bass_s = render(battle_bass, square, 0.42)
battle_arp_s = render(battle_arp, tri, 0.2)
battle_drums = drums([
    "K-H-H-H-", "K-H-H-H-", "K-H-H-H-", "K-H-H-H-",
    "K-H-S-HK", "K-H-S-H-", "K-H-S-HK", "K-H-S-H-",
    "K-H-S-HK", "K-H-S-H-", "K-H-S-HK", "K-H-S-H-",
    "KKSHSHSK", "KKSHSHSK", "KXSHSHSX", "KXSKSHSX",
])
battle = mix_tracks([(battle_lead, 0.62), (battle_lead2, 0.2), (battle_bass_s, 0.55), (battle_arp_s, 0.26), (battle_drums, 0.55)])

# ---------------- VICTORY — 12 s fanfare ----------------
V1 = [
    bar((72, 0.5), (76, 0.5), (79, 0.5), (84, 2), (79, 0.5), (84, 0.5), (88, 3), (None, 0.5)),
    bar((89, 1), (88, 1), (84, 1), (79, 1), (84, 2), (86, 1), (88, 1)),
    bar((91, 1), (88, 1), (84, 1), (79, 1), (76, 1), (79, 1), (84, 2)),
    bar((84, 0.5), (86, 0.5), (88, 0.5), (91, 0.5), (91, 2), (88, 1), (84, 3)),
]
vic_mel = section(V1)
vic_bass = []
for root, ch in [(36, [48, 52, 55]), (41, [53, 57, 60]), (43, [55, 59, 62]), (36, [48, 52, 55])]:
    vic_bass += [(root, 2), (root, 2), (root + 7, 2), (root, 2)]
vic_arp = []
for ch in ([48, 52, 55], [53, 57, 60], [55, 59, 62], [48, 52, 55]):
    vic_arp += chord_bar_arp(ch, octave=24, beats_each=1.0)
victory = mix_tracks([
    (render(vic_mel, square, 0.6), 0.7),
    (render([(m + 12 if m else None, b) for m, b in vic_mel], tri, 0.2), 0.3),
    (render(vic_bass, square, 0.5), 0.6),
    (render(vic_arp, tri, 0.22), 0.3),
    (drums(["K-H-S-H-", "K-H-S-H-", "K-H-S-H-", "KXSHSHSX"]), 0.5),
])


def write_wav(name, samples):
    path = os.path.join(OUT, name + ".wav")
    with wave.open(path, "w") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        frames = b"".join(struct.pack("<h", int(max(-1, min(1, s)) * 32767)) for s in samples)
        w.writeframes(frames)
    print("ok", name, round(os.path.getsize(path) / 1024), "KB", round(len(samples) / SR, 1), "s")


write_wav("title", title)
write_wav("battle", battle)
write_wav("victory", victory)
