# Disco Studio · música original del video 1 (sintetizada aquí: no usa canciones de terceros).
# Uso: blender -b -P herramientas/musica_video.py -- salida.wav
import sys, wave
import numpy as np

SR, DUR = 44100, 14.0
pista = np.zeros(int(SR * DUR))
azar = np.random.default_rng(7)


def hz(midi):
    return 440 * 2 ** ((midi - 69) / 12)


def poner(inicio, sonido):
    i = int(inicio * SR)
    j = min(len(pista), i + len(sonido))
    if j > i:
        pista[i:j] += sonido[: j - i]


def nota(midi, dur, vol, forma="suave", ataque=0.008, caida=4.0):
    t = np.arange(int(dur * SR)) / SR
    f = hz(midi)
    if forma == "suave":
        x = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t) + 0.12 * np.sin(6 * np.pi * f * t)
    elif forma == "pixel":                      # onda cuadrada suavizada, sabor de videojuego
        x = sum(np.sin(2 * np.pi * f * k * t) / k for k in (1, 3, 5, 7)) * 0.8
    else:
        x = np.sin(2 * np.pi * f * t)
    env = np.minimum(1, t / ataque) * np.exp(-caida * t) * np.minimum(1, (dur - t) / 0.02)
    return x * env * vol


def bombo(vol=0.55):
    t = np.arange(int(0.22 * SR)) / SR
    return np.sin(2 * np.pi * (50 * t + 90 * (1 - np.exp(-t * 30)) / 30)) * np.exp(-t * 16) * vol


def platillo(vol=0.07, dur=0.06):
    n = int(dur * SR)
    x = np.diff(azar.standard_normal(n + 1))
    return x * np.exp(-np.arange(n) / (n / 4)) * vol


def palma(vol=0.12):
    n = int(0.14 * SR)
    x = np.diff(azar.standard_normal(n + 1))
    return x * np.exp(-np.arange(n) / (n / 5)) * vol


# ---------- 0 a 2 s: la bolita gira (notas que suben cada vez más rápido) ----------
t0 = 0.3
for k, m in enumerate([60, 64, 67, 72, 64, 67, 72, 76, 67, 72, 76, 79, 72, 76, 79, 84]):
    poner(t0, nota(m, 0.16, 0.13, "pixel", caida=14))
    t0 += max(0.055, 0.17 - k * 0.009)
t = np.arange(int(2.35 * SR)) / SR              # soplido que crece hasta la explosión
ruido = np.convolve(azar.standard_normal(len(t)), np.ones(24) / 24, "same")
poner(0, ruido * (t / 2.35) ** 3 * 0.5)
# impacto
poner(2.35, bombo(0.8))
poner(2.35, platillo(0.22, 0.5))
for m in (60, 64, 67, 72):
    poner(2.35, nota(m, 1.2, 0.11, caida=2.5))

# ---------- 2.5 a 12 s: canción alegre a 120 bpm (Do, Sol, La menor, Fa) ----------
acordes = [(48, [60, 64, 67]), (43, [59, 62, 67]), (45, [60, 64, 69]), (41, [60, 65, 69])]
melodia = [[76, None, 79, 76, 72, None, 74, 76], [74, None, 79, 74, 71, None, 74, None],
           [72, None, 76, 81, 79, None, 76, 72], [77, None, 76, 74, 72, 74, 76, None]]
corchea = 0.25
for c in range(5):                              # compases de 2 s
    ini = 2.5 + c * 2.0
    bajo, tr = acordes[c % 4]
    for i in range(8):
        a = ini + i * corchea
        if a >= 10.5:
            break
        poner(a, nota(tr[[0, 1, 2, 1][i % 4]], 0.24, 0.075, caida=9))
        if i % 2 == 0:
            poner(a, bombo(0.42))
            poner(a, nota(bajo, 0.45, 0.2, "seno", caida=4))
        else:
            poner(a, platillo())
        if i % 4 == 2:
            poner(a, palma())
        m = melodia[c % 4][i]
        if m is not None and c > 0:
            poner(a, nota(m, 0.3, 0.085, "pixel", caida=7))
# final: acorde y campanitas del logo
for m in (48, 60, 64, 67, 72):
    poner(12.2, nota(m, 1.8, 0.12, caida=1.8))
for k, m in enumerate((84, 88, 91, 96)):
    poner(10.1 + k * 0.09, nota(m, 0.7, 0.09, "seno", caida=5))



def bramido(midi, dur, vol=0.34):
    """El llamado de Disco: una trompetilla que sube y vibra."""
    t = np.arange(int(dur * SR)) / SR
    f = hz(midi) * (1 - 0.18 * np.exp(-t * 18)) * (1 + 0.012 * np.sin(2 * np.pi * 7 * t))
    fase = 2 * np.pi * np.cumsum(f) / SR
    x = sum(np.sin(k * fase) / k ** 0.8 for k in range(1, 9))
    env = np.minimum(1, t / 0.03) * np.minimum(1, (dur - t) / 0.09)
    return x * env * vol / 2.4


poner(10.95, bramido(58, 0.34))
poner(11.40, bramido(65, 0.62, 0.4))

fundido = np.minimum(1, (DUR - np.arange(len(pista)) / SR) / 0.6)
pista *= fundido
pista /= np.abs(pista).max()
pista = np.tanh(pista * 2.4) / np.tanh(2.4) * 0.92      # más volumen sin distorsionar
with wave.open(sys.argv[sys.argv.index("--") + 1], "wb") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((pista * 32767).astype("<i2").tobytes())
print("musica lista")
