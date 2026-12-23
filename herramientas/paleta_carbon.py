# disce · pasa las imágenes a "naranja y carbón" (misma regla que paleta_carbon.js)
# Uso (desde la carpeta del proyecto); parte siempre de las imágenes de la rama main:
#   & "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" -b -P herramientas/paleta_carbon.py
import bpy, os, subprocess, tempfile
import numpy as np

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
NO_TOCAR = {"blender_logo.png", "Unity-logo.png"}                       # logos de terceros
ZONAS = {"portada-senalando.webp": [(320, 400, 600, 545)]}              # estampado de la camiseta

lista = subprocess.check_output(["git", "ls-tree", "-r", "--name-only", "main", "assets"], cwd=RAIZ, text=True).split()
for ruta in lista:
    nombre = os.path.basename(ruta)
    ext = nombre.rsplit(".", 1)[-1].lower()
    if ext not in ("webp", "png", "jpg") or nombre in NO_TOCAR:
        continue
    temporal = os.path.join(tempfile.gettempdir(), "orig-" + nombre)
    with open(temporal, "wb") as f:
        f.write(subprocess.check_output(["git", "show", "main:" + ruta], cwd=RAIZ))
    img = bpy.data.images.load(temporal)
    w, h = img.size
    px = np.empty(w * h * 4, dtype=np.float32)
    img.pixels.foreach_get(px)
    px = px.reshape(h, w, 4)[::-1].copy()                               # fila 0 = arriba
    rgb = px[..., :3]
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    v = rgb.max(-1)
    d = v - rgb.min(-1)
    s = np.where(v > 0, d / np.maximum(v, 1e-6), 0)
    dd = np.maximum(d, 1e-6)
    tono = 60 * np.where(v == r, ((g - b) / dd) % 6, np.where(v == g, (b - r) / dd + 2, (r - g) / dd + 4))
    zona = (tono >= 172) & (tono <= 345)
    for x0, y0, x1, y1 in ZONAS.get(nombre, []):
        zona[y0:y1, x0:x1] = False

    # transición continua (sin escalones, para no manchar las sombras): tono naranja fijo y,
    # cuanto más oscuro el píxel, menos saturado (azul noche -> carbón)
    t = np.clip((v - 0.25) / 0.45, 0, 1)
    t = t * t * (3 - 2 * t)
    tono2 = 24.0
    s2 = s * (0.15 + 0.85 * t)
    v2 = v
    zona_peso = np.clip((s - 0.01) / 0.04, 0, 1) * zona

    def canal(n):
        k = (n + tono2 / 60) % 6
        return v2 * (1 - s2 * np.clip(np.minimum(k, 4 - k), 0, 1))

    nuevo = np.stack([canal(5), canal(3), canal(1)], axis=-1)
    px[..., :3] = rgb + (nuevo - rgb) * zona_peso[..., None]

    formato = {"webp": "WEBP", "png": "PNG", "jpg": "JPEG"}[ext]
    salida = bpy.data.images.new("s-" + nombre, w, h, alpha=True)
    salida.pixels.foreach_set(px[::-1].astype(np.float32).ravel())
    salida.file_format = formato
    salida.filepath_raw = os.path.join(RAIZ, ruta)
    salida.save(quality=90)
    print("listo", ruta)
