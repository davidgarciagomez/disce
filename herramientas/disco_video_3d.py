# Disco Studio · Disco en 3D animado para los videos (saluda, parpadea y ladea la cabeza).
# Uso: blender -b -P herramientas/disco_video_3d.py -- <carpeta_salida> [cuadro cuadro ...]
# Genera d0066.png … d0303.png (fondo transparente). Sin lista de cuadros, los genera todos.
import bpy, math, os, sys
from mathutils import Vector

ARGS = sys.argv[sys.argv.index("--") + 1:]
DESTINO, CUADROS = ARGS[0], [int(a) for a in ARGS[1:]] or list(range(66, 304))
AQUI = os.path.dirname(os.path.abspath(__file__))
fuente = open(os.path.join(AQUI, "arte_carrusel.py"), encoding="utf-8").read()
__file__ = os.path.join(AQUI, "arte_carrusel.py")
exec(fuente.split("\nnivel()\nmodelos()\ncontrol()")[0])

R = math.radians
PIEL, PANZA, CUERNO, ROSADO, PIES, OJO = "#FFE6D2", "#FFF8F1", "#FF8124", "#FFAD77", "#FF6B0A", "#2E2825"

escena((2.0, -11, 2.1), (0.12, 0, 0.3), 5.5)
s = bpy.context.scene
s.render.engine = "BLENDER_EEVEE"
s.eevee.taa_render_samples = 48
s.render.resolution_x = s.render.resolution_y = 960
s.render.image_settings.file_format = "PNG"
s.render.image_settings.color_mode = "RGBA"


def ultimo():
    return bpy.context.object


def capsula(desde, hasta, radio, color):
    a, b = Vector(desde), Vector(hasta)
    d = b - a
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=radio, depth=d.length, location=(a + b) / 2)
    o = ultimo()
    o.rotation_euler = d.to_track_quat("Z", "Y").to_euler()
    terminar(o, color)
    return [o, esfera(tuple(a), radio, color), esfera(tuple(b), radio, color)]


def fundir(objs, voxel=0.03, suavizar=6):
    """Une varias formas del mismo color en una sola piel lisa, sin costuras."""
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    bpy.ops.object.join()
    o = ultimo()
    m = o.modifiers.new("piel", "REMESH")
    m.mode, m.voxel_size, m.use_smooth_shade = "VOXEL", voxel, True
    z = o.modifiers.new("suave", "SMOOTH")
    z.iterations, z.factor = suavizar, 0.6
    return o


def pivote(nombre, pos, hijos):
    e = bpy.data.objects.new(nombre, None)
    s.collection.objects.link(e)
    e.location = pos
    bpy.context.view_layer.update()
    for h in hijos:
        h.parent = e
        h.matrix_parent_inverse = e.matrix_world.inverted()
    return e


def cono(pos, radio, alto, color, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cone_add(vertices=48, radius1=radio, radius2=radio * 0.22, depth=alto, location=pos, rotation=rot)
    return terminar(ultimo(), color, bisel=radio * 0.2, rugoso=0.3)


# ---------- cuerpo, patas y brazo quieto ----------
cuerpo = [esfera((0, 0, -0.55), 1.13, PIEL, escala=(1.0, 0.92, 1.05))]
for lado in (-1, 1):
    cuerpo += capsula((lado * 0.6, -0.2, -1.15), (lado * 0.72, -0.5, -1.65), 0.39, PIEL)
cuerpo += capsula((-0.86, -0.15, -0.2), (-1.3, -0.75, -0.75), 0.27, PIEL)
cuerpo.append(esfera((-1.34, -0.83, -0.8), 0.31, PIEL))
fundir(cuerpo)
esfera((0, -0.58, -0.68), 0.76, PANZA, escala=(0.95, 0.7, 1.05))
for lado in (-1, 1):
    esfera((lado * 0.74, -0.76, -1.72), 0.36, PIES, escala=(1.05, 1.15, 0.72))
    for dx in (-0.18, 0.0, 0.18):
        esfera((lado * 0.74 + dx, -1.15, -1.77), 0.075, PANZA)

# ---------- brazo que saluda (una sola pieza, con la palma al frente) ----------
brazo = capsula((0.55, -0.15, -0.33), (1.45, -0.5, -0.12), 0.29, PIEL)
brazo += capsula((1.45, -0.5, -0.12), (1.78, -0.72, 0.42), 0.25, PIEL)
brazo.append(esfera((1.86, -0.78, 0.62), 0.4, PIEL, escala=(1.0, 0.72, 1.05)))
for dx, dz in ((-0.27, 0.25), (0.0, 0.37), (0.27, 0.25)):          # tres dedos redondos
    brazo.append(esfera((1.86 + dx, -0.78, 0.62 + dz), 0.155, PIEL))
brazo = fundir(brazo, 0.022, 5)
palma = [brazo,
         esfera((1.86, -1.055, 0.53), 0.19, ROSADO, escala=(1.15, 0.35, 0.95))]
for dx, dz in ((-0.26, 0.26), (0.0, 0.37), (0.26, 0.26)):
    palma.append(esfera((1.86 + dx, -0.925, 0.62 + dz), 0.085, ROSADO, escala=(1, 0.45, 1)))
hombro = pivote("hombro", (0.9, -0.2, -0.3), palma)

# ---------- cabeza ----------
cabeza = [fundir([esfera((0, -0.1, 1.05), 1.12, PIEL, escala=(1.08, 0.95, 0.96)),
                  esfera((0, -0.98, 0.68), 0.74, PIEL, escala=(1.12, 0.86, 0.78))], 0.03, 3)]


def frente(x, z):
    """Profundidad de la superficie del hocico en (x, z)."""
    f = math.sqrt(max(0.0, 1 - (x / 0.829) ** 2 - ((z - 0.68) / 0.577) ** 2))
    return -0.98 - 0.636 * f - 0.006


for x in (-0.3, 0.3):
    cabeza.append(esfera((x, frente(x, 0.7) + 0.03, 0.7), 0.075, OJO, escala=(1, 0.6, 1.2)))
curva = bpy.data.curves.new("sonrisa", "CURVE")
curva.dimensions, curva.bevel_depth, curva.use_fill_caps, curva.bevel_resolution = "3D", 0.032, True, 6
trazo = curva.splines.new("POLY")
trazo.points.add(24)
for i in range(25):
    u = -1 + i / 12
    x, z = u * 0.32, 0.38 + 0.13 * u * u
    trazo.points[i].co = (x, frente(x, z) - 0.012, z, 1)
sonrisa = bpy.data.objects.new("sonrisa", curva)
s.collection.objects.link(sonrisa)
curva.materials.append(mat(OJO))
cabeza.append(sonrisa)

cabeza.append(cono((0, -1.55, 1.3), 0.27, 0.9, CUERNO, rot=(R(20), 0, 0)))
cabeza.append(cono((0, -1.12, 1.74), 0.15, 0.36, ROSADO, rot=(R(14), 0, 0)))
for lado in (-1, 1):
    cabeza.append(cono((lado * 0.82, 0.05, 2.02), 0.30, 0.66, PIEL, rot=(0, R(lado * 28), 0)))
    cabeza.append(cono((lado * 0.80, -0.19, 1.99), 0.17, 0.42, ROSADO, rot=(R(6), R(lado * 28), 0)))

blancos, pupilas = [], []
for x in (-0.46, 0.46):
    blancos.append(esfera((x, -1.02, 1.33), 0.26, BLANCO, escala=(1, 0.7, 1.1), rugoso=0.2))
    pupilas.append(esfera((x * 0.96, -1.19, 1.32), 0.15, OJO, escala=(1, 0.65, 1.1), rugoso=0.1))
    pupilas.append(esfera((x * 0.96 + 0.055, -1.31, 1.39), 0.048, BLANCO, brillo=1.5))
    cabeza.append(esfera((x * 1.75, -0.95, 0.80), 0.16, ROSADO, escala=(1, 0.45, 0.65)))
cabeza += blancos + pupilas

cabeza.append(toro((0, 0.05, 1.25), 1.2, 0.09, OJO, rot=(R(90), 0, 0)))
for lado in (-1, 1):
    cabeza.append(cilindro((lado * 1.2, 0.02, 1.12), 0.36, 0.3, OJO, rot=(0, R(90), 0), bisel=0.1))
    cabeza.append(cilindro((lado * 1.37, 0.02, 1.12), 0.2, 0.08, PIES, rot=(0, R(90), 0), brillo=0.8))
cuello = pivote("cuello", (0, 0, 0.25), cabeza)

# ---------- animación y render ----------
os.makedirs(DESTINO, exist_ok=True)
escala_blanco = blancos[0].scale.copy()
for n in CUADROS:
    t = n / 30
    saludo = max(0.0, min(1.0, (t - 2.5) / 0.4)) * max(0.0, min(1.0, (5.6 - t) / 0.5))
    hombro.rotation_euler = (0, saludo * math.sin((t - 2.5) * 10) * R(17) + math.sin(t * 2.2) * R(3), 0)
    cuello.rotation_euler = (math.sin(t * 2.2) * R(2), math.sin(t * 1.6) * R(5), math.sin(t * 1.1) * R(6))
    cerrado = any(a <= t < a + 0.13 for a in (3.4, 5.0, 8.3))
    for o in blancos:
        o.scale = (escala_blanco.x, escala_blanco.y, escala_blanco.z * (0.14 if cerrado else 1))
    for o in pupilas:
        o.hide_render = cerrado
    s.render.filepath = os.path.join(DESTINO, "d%04d.png" % n)
    bpy.ops.render.render(write_still=True)
print("listo", len(CUADROS))
