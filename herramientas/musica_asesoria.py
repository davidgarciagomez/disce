# Disco Studio · música original del video 2 (asesoría) (sintetizada aquí: no usa canciones de terceros).
# Uso: blender -b -P herramientas/musica_asesoria.py -- salida.wav
import sys, wave
import numpy as np

SR, DUR = 44100, 32.0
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



# ---------- canción tranquila a 100 bpm (Fa, Do, Sol, La menor) ----------
acordes = [(41, [60, 65, 69]), (48, [60, 64, 67]), (43, [59, 62, 67]), (45, [60, 64, 69])]
melodia = [76, None, 72, 74, None, 76, 79, None, 74, None, 71, 74, None, 72, 69, None]
negra = 0.6
for c in range(12):                             # compases de 2.4 s
    ini = c * 4 * negra
    bajo, tr = acordes[c % 4]
    if ini >= 28.0:
        break
    for m in tr:
        poner(ini, nota(m, 2.3, 0.04, caida=1.1, ataque=0.12))
    for i in range(8):
        a = ini + i * negra / 2
        if a >= 28.0:
            break
        poner(a, nota(tr[[0, 1, 2, 1][i % 4]] + 12, 0.28, 0.035, caida=10))
        if i % 4 == 0:
            poner(a, bombo(0.28))
            poner(a, nota(bajo, 0.9, 0.16, "seno", caida=2.5))
        if i % 2 == 1:
            poner(a, platillo(0.035))
        if a >= 18.0 and i % 4 == 2:
            poner(a, palma(0.08))
        n = melodia[(c % 2) * 8 + i]
        if n is not None and (a < 4.0 or a >= 18.0):     # la melodía se aparta mientras se lee
            poner(a, nota(n, 0.4, 0.075, "pixel", caida=6))

# ---------- efectos ----------
for k in range(20):                             # teclas al escribir
    poner(4.6 + k * 0.105, platillo(0.11, 0.03))
poner(3.5, nota(84, 0.2, 0.14, "seno", caida=12))
poner(7.2, nota(72, 0.12, 0.18, "seno", caida=16))
poner(7.27, nota(84, 0.18, 0.18, "seno", caida=14))
for k, n in enumerate((79, 84, 88)):            # llega la respuesta
    poner(10.4 + k * 0.08, nota(n, 0.5, 0.12, "seno", caida=6))
for k in range(3):
    poner(11.5 + k * 1.3, nota(81 + k * 2, 0.22, 0.13, "seno", caida=10))
poner(19.1, platillo(0.16, 0.4))
for k, n in enumerate((72, 76, 79, 84)):        # el "después"
    poner(19.1 + k * 0.07, nota(n, 0.4, 0.11, "pixel", caida=7))
for a in (22.0, 25.0):
    poner(a, platillo(0.14, 0.35))
# cierre del logo
for n in (48, 60, 64, 67, 72):
    poner(28.0, nota(n, 3.6, 0.09, caida=0.9))
for k, n in enumerate((84, 88, 91, 96)):
    poner(28.1 + k * 0.09, nota(n, 0.7, 0.09, "seno", caida=5))


def bramido(midi, dur, vol=0.34):
    """El llamado de Disco: una trompetilla que sube y vibra."""
    t = np.arange(int(dur * SR)) / SR
    f = hz(midi) * (1 - 0.18 * np.exp(-t * 18)) * (1 + 0.012 * np.sin(2 * np.pi * 7 * t))
    fase = 2 * np.pi * np.cumsum(f) / SR
    x = sum(np.sin(k * fase) / k ** 0.8 for k in range(1, 9))
    env = np.minimum(1, t / 0.03) * np.minimum(1, (dur - t) / 0.09)
    return x * env * vol / 2.4


poner(29.25, bramido(58, 0.34))
poner(29.70, bramido(65, 0.62, 0.4))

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
