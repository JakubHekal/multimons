# MULTIMONS — generates cozy chiptune WAVs (title loop, battle loop, victory jingle).
# All music is synthesized by this script -> CC0 by this project.
# Run: python tools/make_audio.py
import math, os, struct, wave

SR = 22050
OUT = os.path.join(os.path.dirname(__file__), "..", "assets", "audio")
os.makedirs(OUT, exist_ok=True)

NOTE = {"C4":261.63,"D4":293.66,"E4":329.63,"F4":349.23,"G4":392.00,"A4":440.00,"B4":493.88,
        "C5":523.25,"D5":587.33,"E5":659.25,"F5":698.46,"G5":783.99,"A5":880.00,"B5":987.77,
        "C6":1046.50,"A3":220.00,"F3":174.61,"G3":196.00,"E3":164.81,"D3":146.83,"C3":130.81,
        "B3":246.94,"Dm3":None}

def render(track, wave_fn, vol=0.5, release=True):
    """track: list of (note, beats) where note may be None (rest). 1 beat = 0.28s"""
    samples = []
    for note, beats in track:
        dur = beats * 0.28
        n = int(SR * dur)
        if note is None:
            samples += [0.0] * n
            continue
        f = NOTE[note]
        for i in range(n):
            t = i / SR
            env = min(1.0, i / (SR * 0.01))           # 10ms attack
            if release and i > n * 0.7:                # release tail
                env *= max(0.0, 1 - (i - n * 0.7) / (n * 0.3))
            samples.append(wave_fn(2 * math.pi * f * t) * env)
    # soft-clip + normalize
    peak = max(1e-6, max(abs(s) for s in samples))
    samples = [s / peak * vol for s in samples]
    return samples

def square(p): return 1.0 if math.sin(p) >= 0 else -1.0
def tri(p): return 2 / math.pi * math.asin(math.sin(p))
def mix(*tracks):
    n = max(len(t) for t in tracks)
    out = [0.0] * n
    for t in tracks:
        for i, s in enumerate(t): out[i] += s
    m = max(1e-6, max(abs(s) for s in out))
    return [s / m for s in out]

# --- title: gentle pentatonic wander, triangle lead + soft square bass ---
title_lead = render([
    ("C5",1),("E5",1),("G5",1),("A5",1),("G5",1),("E5",1),("C5",2),
    ("A4",1),("C5",1),("E5",1),("D5",1),("C5",2),(None,2),
    ("G4",1),("A4",1),("C5",1),("E5",1),("D5",1),("C5",1),("A4",2),
    ("F4",1),("G4",1),("A4",1),("C5",1),("C5",2),(None,2),
], tri, 0.5)
title_bass = render([
    ("C3",2),("G3",2),("A3",2),("E3",2),
    ("F3",2),("G3",2),("C3",4),
    ("C3",2),("A3",2),("F3",2),("G3",2),
    ("F3",2),("G3",2),("C3",4),
], square, 0.28)

# --- battle: driving minor riff, square lead ---
battle_lead = render([
    ("A4",0.5),("A4",0.5),("C5",0.5),("A4",0.5),("E5",1),("D5",0.5),("C5",0.5),
    ("B4",0.5),("C5",0.5),("B4",0.5),("G4",0.5),("A4",1.5),(None,0.5),
    ("A4",0.5),("A4",0.5),("C5",0.5),("A4",0.5),("E5",1),("F5",0.5),("E5",0.5),
    ("D5",0.5),("C5",0.5),("D5",1),("E5",1.5),(None,0.5),
], square, 0.45)
battle_bass = render([
    ("A3",0.5),(None,0.5),("A3",0.5),(None,0.5),("E3",0.5),(None,0.5),("F3",0.5),(None,0.5),
    ("G3",0.5),(None,0.5),("E3",0.5),(None,0.5),("A3",1),(None,1),
    ("A3",0.5),(None,0.5),("A3",0.5),(None,0.5),("E3",0.5),(None,0.5),("F3",0.5),(None,0.5),
    ("G3",0.5),(None,0.5),("A3",0.5),(None,0.5),("A3",1),(None,1),
], square, 0.3)

# --- victory: bright rising jingle ---
victory = render([
    ("C5",0.5),("E5",0.5),("G5",0.5),("C6",1),
    ("A5",0.5),("G5",0.5),("E5",1),("C6",2),
], square, 0.5)

def write_wav(name, samples):
    path = os.path.join(OUT, name + ".wav")
    with wave.open(path, "w") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        frames = b"".join(struct.pack("<h", int(max(-1, min(1, s)) * 32767)) for s in samples)
        w.writeframes(frames)
    print("ok", name, round(os.path.getsize(path) / 1024), "KB")

write_wav("title", mix(title_lead, title_bass))
write_wav("battle", mix(battle_lead, battle_bass))
write_wav("victory", victory)
