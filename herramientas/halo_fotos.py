# disce · cambia el halo/fondo azul "pegado" en las fotos a azul noche (resalta sobre el naranja)
# Uso (desde la carpeta del proyecto):
#   & "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" -b -P herramientas/halo_fotos.py
# Parte siempre de las fotos originales guardadas en git (rama main).
import bpy, os, subprocess, tempfile
import numpy as np

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
# zonas a no tocar (x0, y0, x1, y1 desde arriba): el estampado azul de la camiseta
FOTOS = {"portada-senalando": [(320, 400, 600, 545)], "estudiantes-portatil": [], "estudiante-trabajando": []}
# degradado nuevo: claro arriba a la izquierda, intenso abajo a la derecha
PARADAS = [(0.0, (88, 66, 176)), (0.55, (40, 30, 104)), (1.0, (11, 16, 51))]

for nombre, protegidas in FOTOS.items():
    ruta = f"assets/img/{nombre}.webp"
    temporal = os.path.join(tempfile.gettempdir(), nombre + "-original.webp")
    with open(temporal, "wb") as f:
        f.write(subprocess.check_output(["git", "show", "main:" + ruta], cwd=RAIZ))
    img = bpy.data.images.load(temporal)
    w, h = img.size
    px = np.empty(w * h * 4, dtype=np.float32)
    img.pixels.foreach_get(px)
    px = px.reshape(h, w, 4)[::-1].copy()        # fila 0 = arriba
    r, g, b = px[..., 0], px[..., 1], px[..., 2]

    # cuánto de "fondo azul/lila" tiene cada píxel (0 = nada, 1 = todo)
    peso = np.clip((b - np.maximum(r, g) - 0.08) / 0.32, 0, 1) * np.clip((b - 0.32) / 0.28, 0, 1)   # no teñir pelo ni ropa oscura
    for x0, y0, x1, y1 in protegidas:
        peso[y0:y1, x0:x1] = 0

    yy, xx = np.mgrid[0:h, 0:w]
    t = np.clip(((xx / w - 0.08) / 0.84 + (yy / h - 0.08) / 0.84) / 2, 0, 1)
    nuevo = np.stack([np.interp(t, [p for p, _ in PARADAS], [c[i] / 255 for _, c in PARADAS]) for i in range(3)], axis=-1)
    px[..., :3] = px[..., :3] * (1 - peso[..., None]) + nuevo * peso[..., None]

    # quitar el filo azul que queda en el contorno de pelo y ropa oscura
    borde = peso > 0.5
    for _ in range(4):
        borde = borde | np.roll(borde, 1, 0) | np.roll(borde, -1, 0) | np.roll(borde, 1, 1) | np.roll(borde, -1, 1)
    filo = borde & (peso < 0.5)
    for x0, y0, x1, y1 in protegidas:
        filo[y0:y1, x0:x1] = False
    tope = np.maximum(px[..., 0], px[..., 1])
    px[..., 2] = np.where(filo, np.minimum(px[..., 2], tope), px[..., 2])

    salida = bpy.data.images.new(nombre, w, h, alpha=True)
    salida.pixels.foreach_set(px[::-1].astype(np.float32).ravel())
    salida.file_format = "WEBP"
    salida.filepath_raw = os.path.join(RAIZ, ruta)
    salida.save(quality=88)
    print("listo", ruta)
