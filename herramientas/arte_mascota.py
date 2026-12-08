# disce · la mascota: un rinoceronte (diseño propio)
# Uso (desde la carpeta del proyecto):
#   & "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" -b -P herramientas/arte_mascota.py
# Genera assets/img/mascota-rino.webp con fondo transparente.
# Con el argumento "navidad" (… -P herramientas/arte_mascota.py -- navidad) genera
# assets/img/mascota-rino-navidad.webp: gorro y bufanda en vez de audífonos.
import sys
NAVIDAD = "navidad" in sys.argv
import bpy, math, os
from mathutils import Vector

AQUI = os.path.dirname(os.path.abspath(__file__))
fuente = open(os.path.join(AQUI, "arte_carrusel.py"), encoding="utf-8").read()
__file__ = os.path.join(AQUI, "arte_carrusel.py")
exec(fuente.split("\nnivel()\nmodelos()\ncontrol()")[0])

R = math.radians
# Colores del rino del logo oficial (la piel un poco más clara: las luces lilas la oscurecen)
PIEL, PANZA, LOMO, CUERNO, ROSADO, PIES, OJO = "#F2E6FE", "#FBF6FF", "#A48AFF", "#A48AFF", "#FA9CC9", "#0427F7", "#040A3B"
OSCURO = OJO


def capsula(desde, hasta, radio, color):
    """Brazo o pata: cilindro con las puntas redondas."""
    a, b = Vector(desde), Vector(hasta)
    d = b - a
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=radio, depth=d.length, location=(a + b) / 2)
    o = bpy.context.object
    o.rotation_euler = d.to_track_quat("Z", "Y").to_euler()
    terminar(o, color)
    esfera(tuple(a), radio, color)
    esfera(tuple(b), radio, color)


def cono(pos, radio, alto, color, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cone_add(vertices=48, radius1=radio, radius2=radio * 0.12, depth=alto, location=pos, rotation=rot)
    return terminar(bpy.context.object, color, bisel=radio * 0.12, rugoso=0.3)


escena((3.2, -11, 3.0), (0, 0, 0.35), 6.2)
s = bpy.context.scene
s.render.resolution_x, s.render.resolution_y = 900, 900
s.cycles.samples = 128

# Cuerpo y panza (la cámara mira desde -Y)
esfera((0, 0, -0.55), 1.15, PIEL, escala=(1.0, 0.92, 1.05))
esfera((0, -0.55, -0.7), 0.78, PANZA, escala=(0.95, 0.72, 1.05))

esfera((0, 0.5, -0.2), 0.86, LOMO, escala=(1.0, 0.6, 1.0))

# Cabeza y hocico
esfera((0, -0.1, 1.05), 1.12, PIEL, escala=(1.08, 0.95, 0.96))
esfera((0, -0.98, 0.68), 0.74, PIEL, escala=(1.12, 0.86, 0.78))
for x in (-0.3, 0.3):
    esfera((x, -1.62, 0.66), 0.075, OSCURO, escala=(1, 0.6, 1.2))
# Sonrisa: una curva de puntitos pegados sobre el hocico
for i in range(25):
    u = -1 + i / 12
    x = u * 0.30
    z = 0.40 + 0.10 * u * u
    f = math.sqrt(max(0.0, 1 - (x / 0.829) ** 2 - ((z - 0.68) / 0.577) ** 2))
    esfera((x, -0.98 - 0.636 * f - 0.008, z), 0.028, OJO)

# Cuernos
cono((0, -1.55, 1.32), 0.28, 0.98, CUERNO, rot=(R(20), 0, 0))
cono((0, -1.12, 1.74), 0.15, 0.36, ROSADO, rot=(R(14), 0, 0))

# Orejas
for lado in (-1, 1):
    cono((lado * 0.82, 0.05, 2.02), 0.30, 0.68, PIEL, rot=(0, R(lado * 28), 0))
    cono((lado * 0.80, -0.17, 1.99), 0.17, 0.44, ROSADO, rot=(R(6), R(lado * 28), 0))

# Ojos grandes con brillo y mejillas
for x in (-0.46, 0.46):
    esfera((x, -1.02, 1.33), 0.25, BLANCO, escala=(1, 0.7, 1.1), rugoso=0.2)
    esfera((x * 0.96, -1.19, 1.32), 0.14, OJO, escala=(1, 0.65, 1.1), rugoso=0.1)
    esfera((x * 0.96 + 0.05, -1.30, 1.39), 0.045, BLANCO, brillo=1.5)
    esfera((x * 1.75, -0.95, 0.80), 0.16, ROSADO, escala=(1, 0.45, 0.65))

# Audífonos de gamer (en Navidad los cambia el gorro)
if not NAVIDAD:
    toro((0, 0.05, 1.25), 1.2, 0.09, NOCHE, rot=(R(90), 0, 0))
    for lado in (-1, 1):
        cilindro((lado * 1.2, 0.02, 1.12), 0.36, 0.3, NOCHE, rot=(0, R(90), 0), bisel=0.1)
        cilindro((lado * 1.37, 0.02, 1.12), 0.2, 0.08, CIAN, rot=(0, R(90), 0), brillo=0.8)

# Patas y pies
for lado in (-1, 1):
    capsula((lado * 0.62, -0.2, -1.2), (lado * 0.72, -0.5, -1.65), 0.38, PIEL)
    esfera((lado * 0.74, -0.78, -1.72), 0.34, PIES, escala=(1.05, 1.15, 0.7))
    for dx in (-0.17, 0.0, 0.17):
        esfera((lado * 0.74 + dx, -1.13, -1.76), 0.07, PANZA)

# Brazos sosteniendo un control; uno saluda
capsula((-0.88, -0.15, -0.25), (-0.62, -1.0, -0.7), 0.24, PIEL)
capsula((0.9, -0.15, -0.1), (1.72, -0.45, 0.45), 0.24, PIEL)
esfera((1.82, -0.5, 0.6), 0.3, PIEL)
cubo((-0.3, -1.28, -0.72), (1.25, 0.34, 0.62), BLANCO, bisel=0.17, rot=(R(-12), R(8), 0))
cubo((-0.62, -1.47, -0.72), (0.3, 0.07, 0.09), HONDO, bisel=0.02, rot=(R(-12), R(8), 0))
cubo((-0.62, -1.47, -0.72), (0.09, 0.07, 0.3), HONDO, bisel=0.02, rot=(R(-12), R(8), 0))
for p, c in (((0.0, -1.47, -0.64), AZUL), ((0.17, -1.47, -0.82), ROSA)):
    esfera(p, 0.075, c, brillo=0.5)
esfera((0.28, -1.12, -0.82), 0.22, PIEL)

# Adornos flotando
for p, t, c in (((-2.2, 0.3, 1.9), 0.3, CIAN), ((2.25, 0.4, 1.85), 0.22, ROSA), ((-2.15, -0.3, -0.7), 0.2, "#FFD466")):
    cubo(p, (t, t, t), c, bisel=0.05, rot=(0.5, 0.5, 0.4), brillo=0.4)

if NAVIDAD:
    ROJO, VERDE_N, NIEVE = "#E63946", "#2A9D8F", "#FFFFFF"
    # Gorro: cono rojo inclinado con borde blanco esponjoso y pompón
    bpy.ops.mesh.primitive_cone_add(vertices=64, radius1=0.78, radius2=0.08, depth=1.35, location=(0.18, 0.12, 2.42), rotation=(R(-12), R(24), 0))
    terminar(bpy.context.object, ROJO, rugoso=0.6)
    toro((0.02, 0.0, 1.88), 0.8, 0.2, NIEVE, rot=(R(-12), R(24), 0), rugoso=0.9)
    esfera((0.62, 0.28, 2.98), 0.2, NIEVE, rugoso=0.9)
    # Bufanda: anillo al cuello y una punta que cuelga
    toro((0, -0.15, 0.2), 0.98, 0.2, ROJO, rot=(R(-8), 0, 0), rugoso=0.7)
    cubo((0.55, -1.0, -0.25), (0.34, 0.16, 0.85), ROJO, bisel=0.07, rot=(R(-6), R(10), R(-8)), rugoso=0.7)
    for i in range(5):
        cilindro((0.43 + i * 0.06, -1.02, -0.74), 0.022, 0.16, ROJO)

s.render.filepath = os.path.join(SALIDA, "mascota-rino-navidad.webp" if NAVIDAD else "mascota-rino.webp")
bpy.ops.render.render(write_still=True)
