# Disco Studio · el rinoceronte del diseñador sin fondo, en los colores de la marca y al doble de tamaño.
# Uso: blender -b --factory-startup -P herramientas/marca_rino.py
import bpy, os
import numpy as np

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SALIDA = os.path.join(BASE, 'marca')
os.makedirs(SALIDA, exist_ok=True)

img = bpy.data.images.load(os.path.join(BASE, 'herramientas', 'rino-grande.png'))
w, h = img.size
px = np.array(img.pixels[:], np.float32).reshape(h, w, 4)[::-1]          # fila 0 arriba
hexa = lambda s: np.array([int(s[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255
FONDO = hexa('#040A3B')
ORIGEN = [FONDO] + [hexa(c) for c in ('#FCE9F6', '#A48AFF', '#FA9CC9', '#0427F7')]
alfa = px[..., 3:4]
fuente = px[..., :3] * alfa + FONDO * (1 - alfa)

# ampliar al doble con interpolación y luego decidir el color de cada píxel (bordes limpios)
def ampliar(a, k):
    alto, ancho = a.shape[:2]
    ys = np.clip((np.arange(alto * k) + .5) / k - .5, 0, alto - 1)
    xs = np.clip((np.arange(ancho * k) + .5) / k - .5, 0, ancho - 1)
    y0, x0 = ys.astype(int), xs.astype(int)
    y1, x1 = np.minimum(y0 + 1, alto - 1), np.minimum(x0 + 1, ancho - 1)
    fy, fx = (ys - y0)[:, None, None], (xs - x0)[None, :, None]
    arriba = a[y0][:, x0] * (1 - fx) + a[y0][:, x1] * fx
    abajo = a[y1][:, x0] * (1 - fx) + a[y1][:, x1] * fx
    return (arriba * (1 - fy) + abajo * fy).astype(np.float32)

grande = ampliar(fuente, 4)
mejor = np.full(grande.shape[:2], 9e9, np.float32)
clase = np.zeros(grande.shape[:2], np.int8)
for k, color in enumerate(ORIGEN):
    d = ((grande - color) ** 2).sum(-1)
    clase = np.where(d < mejor, k, clase)
    mejor = np.minimum(mejor, d)
del grande, mejor

yy, xx = np.mgrid[0:clase.shape[0], 0:clase.shape[1]]
ojo = (xx > 718 * 4) & (xx < 768 * 4) & (yy > 478 * 4) & (yy < 520 * 4) & (clase == 0)
del yy, xx

solido = (clase != 0) | ojo
filas, cols = np.where(solido)
y0, y1, x0, x1 = filas.min() - 8, filas.max() + 9, cols.min() - 8, cols.max() + 9
y1 = y0 + (y1 - y0) // 2 * 2
x1 = x0 + (x1 - x0) // 2 * 2

VARIANTES = {
    'rino-claro': ['#FF8124', '#FFB27A', '#FFD0AC', '#C24E00', '#161412'],     # para fondos claros
    'rino-oscuro': ['#FF8124', '#FFC499', '#FFE3CC', '#C24E00', '#161412'],    # para fondos oscuros
    'rino-blanco': ['#FFFFFF'] * 4 + [None],
    'rino-negro': ['#161412'] * 4 + [None],
}
for nombre, colores in VARIANTES.items():
    out = np.zeros(clase.shape + (4,), np.float32)
    for k in range(1, 5):
        out[clase == k] = (*hexa(colores[k - 1]), 1)
    if colores[4]:
        out[ojo] = (*hexa(colores[4]), 1)
    r = out[y0:y1, x0:x1]
    a = r[..., 3:4]
    pre = r[..., :3] * a
    # reducir a la mitad promediando (suaviza los bordes)
    al, an = r.shape[0] // 2, r.shape[1] // 2
    media = lambda m: m.reshape(al, 2, an, 2, -1).mean((1, 3))
    a2, pre2 = media(a), media(pre)
    final = np.dstack([pre2 / np.maximum(a2, 1e-6), a2])[::-1]
    o = bpy.data.images.new(nombre, an, al, alpha=True)
    o.pixels = final.astype(np.float32).ravel()
    o.filepath_raw, o.file_format = os.path.join(SALIDA, nombre + '.png'), 'PNG'
    o.save()
    print('listo', nombre, an, al)
