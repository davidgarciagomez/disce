# Disco Studio · sonido original de la intro de la empresa (sintetizada aquí: no usa canciones de terceros).
# Uso: blender -b -P herramientas/musica_intro.py -- salida.wav
import sys, wave
import numpy as np

SR, DUR = 44100, 4.0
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



for k, n in enumerate((60, 67, 72, 79)):        # entrada
    poner(0.05 + k * 0.08, nota(n, 0.3, 0.09, "pixel", caida=10))
poner(0.4, bombo(0.6))
for n in (48, 60, 64, 67, 72):                  # acorde del nombre
    poner(1.9, nota(n, 2.0, 0.1, caida=1.6))
for k, n in enumerate((84, 88, 91, 96)):
    poner(2.0 + k * 0.09, nota(n, 0.8, 0.09, "seno", caida=5))


def bramido(midi, dur, vol=0.34):
    """El llamado de Disco: una trompetilla que sube y vibra."""
    t = np.arange(int(dur * SR)) / SR
    f = hz(midi) * (1 - 0.18 * np.exp(-t * 18)) * (1 + 0.012 * np.sin(2 * np.pi * 7 * t))
    fase = 2 * np.pi * np.cumsum(f) / SR
    x = sum(np.sin(k * fase) / k ** 0.8 for k in range(1, 9))
    env = np.minimum(1, t / 0.03) * np.minimum(1, (dur - t) / 0.09)
    return x * env * vol / 2.4


poner(1.15, bramido(58, 0.34))
poner(1.60, bramido(65, 0.62, 0.4))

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
