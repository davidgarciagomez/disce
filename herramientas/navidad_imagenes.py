# disce · imágenes navideñas a partir de borradores/navidad/disco-navidad.png (1045x1045)
# Uso: & "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" -b -P herramientas/navidad_imagenes.py
# Genera assets/img/navidad-disco.webp y los íconos assets/navidad-icono-*.png
import bpy
import numpy as np

BASE = "C:/Users/David/Documents/disce/"
s = bpy.context.scene
s.view_settings.view_transform = "Standard"
ajustes = s.render.image_settings
ajustes.color_mode = "RGBA"

img = bpy.data.images.load(BASE + "borradores/navidad/disco-navidad.png")
W, H = img.size
px = np.array(img.pixels[:], dtype=np.float32).reshape(H, W, 4)[::-1]  # fila 0 = arriba


def guardar(matriz, tam, ruta, formato):
    lado = matriz.shape[0]
    nuevo = bpy.data.images.new("tmp", matriz.shape[1], lado, alpha=True)
    nuevo.pixels[:] = matriz[::-1].ravel()
    if tam:
        nuevo.scale(tam, tam)
    ajustes.file_format = formato
    if formato == "WEBP":
        ajustes.quality = 88
    nuevo.save_render(BASE + ruta, scene=s)
    print("listo", ruta)


# 1) Ilustración completa para la página
guardar(px, 800, "assets/img/navidad-disco.webp", "WEBP")

# 2) Ícono: cabeza con bufanda, esquinas redondeadas
x0, y0, lado = 585, 215, 440
cuadro = px[y0:y0 + lado, x0:x0 + lado].copy()
yy, xx = np.mgrid[0:lado, 0:lado] + 0.5
r = lado * 0.22
dx = np.maximum(np.maximum(r - xx, xx - (lado - r)), 0)
dy = np.maximum(np.maximum(r - yy, yy - (lado - r)), 0)
cuadro[..., 3] = np.clip(r - np.sqrt(dx * dx + dy * dy) + 0.5, 0, 1)
for tam in (512, 180, 48):
    guardar(cuadro, tam, f"assets/navidad-icono-{tam}.png", "PNG")

# 3) Versión recortada y ancha para la tarjeta del inicio
guardar_ancho = px[200:780, 40:1010].copy()
nuevo = bpy.data.images.new("tarjeta", guardar_ancho.shape[1], guardar_ancho.shape[0], alpha=True)
nuevo.pixels[:] = guardar_ancho[::-1].ravel()
nuevo.scale(400, round(400 * guardar_ancho.shape[0] / guardar_ancho.shape[1]))
ajustes.file_format = "WEBP"
nuevo.save_render(BASE + "assets/img/navidad-disco-tarjeta.webp", scene=s)
print("listo tarjeta", nuevo.size[:])
