# precio y horario publicados (no borrar al regenerar)
PRECIOS = {'unreal2d': ('<dd>8 semanas · 16 sesiones de 2 h<br><small>Incluye el proyecto final</small></dd>', '<dd>Domingos, 9:00 a. m. – 1:00 p. m.<br><small>Hora de Colombia</small></dd>', '<dd>$150.000 COP<br><small>o 3 cuotas de $50.000</small><br><small>Universitarios verificados: $120.000</small></dd>'), 'unreal3d': ('<dd>10 semanas · 20 sesiones de 2 h<br><small>Incluye el proyecto final</small></dd>', '<dd>Domingos, 2:00 – 6:00 p. m.<br><small>Hora de Colombia</small></dd>', '<dd>$220.000 COP<br><small>o 4 cuotas de $55.000</small><br><small>Universitarios verificados: $180.000</small></dd>')}
# Disco Studio · arma los cursos de Unreal (datos, páginas y arte). Uso: python herramientas/cursos_unreal.py
# Las páginas salen de curso-2d.html: si cambia su cabecera o pie, vuelve a ejecutarlo.
import json, pathlib, re
leer = lambda f: pathlib.Path(f).read_text(encoding='utf-8')
escribir = lambda f, s: pathlib.Path(f).write_text(s, encoding='utf-8')

def nivel(titulo, aprendes, construyes): return {'titulo': titulo, 'aprendes': aprendes, 'construyes': construyes}
CURSOS = {
 'unreal2d': {
  'archivo': 'curso-unreal-2d.html', 'dim': '2D', 'nombre': 'Videojuegos 2D con Unreal Engine',
  'titulo': 'Curso de videojuegos 2D con Unreal Engine · Disco Studio',
  'desc': 'Curso de videojuegos 2D con Unreal Engine en español, virtual y desde cero: Paper2D, sprites, Blueprints y tu primer juego de plataformas. En preparación.',
  'lead': 'Un juego de plataformas 2D construido con Paper2D y Blueprints, nivel por nivel, sin escribir código al empezar.',
  'herramientas': 'Unreal Engine 5 (Paper2D y Blueprints) y un editor de pixel art',
  'niveles': [
   nivel('Primeros pasos en Unreal', ['Moverte por el editor y organizar el proyecto', 'Preparar una escena y una cámara para 2D', 'Entender actores, componentes y mapas'], 'Tu proyecto 2D listo para empezar.'),
   nivel('Sprites y pixel art nítido', ['Importar imágenes y configurar las texturas', 'Crear sprites y flipbooks con Paper2D', 'Mantener la misma escala de píxel'], 'Tu personaje en pantalla, sin bordes borrosos.'),
   nivel('Movimiento con Blueprints', ['Entradas de teclado y control', 'Caminar y saltar con Paper Character', 'Variables, eventos y condiciones en Blueprints'], 'Un personaje que puedes controlar.'),
   nivel('Escenarios y colisiones', ['Armar mapas con tile sets y tile maps', 'Configurar colisiones', 'Fondos con capas y cámara que sigue al jugador'], 'El primer nivel de tu juego.'),
   nivel('Animaciones', ['Flipbooks de reposo, caminata y salto', 'Cambiar de animación según lo que pasa', 'Efectos sencillos'], 'Un personaje que se siente vivo.'),
   nivel('Enemigos, objetos e interfaz', ['Monedas, vidas y puntaje', 'Enemigos con un comportamiento sencillo', 'Menús y marcador con UMG'], 'Un juego que se puede ganar y perder.'),
   nivel('Sonido y publicación', ['Música y efectos', 'Pantalla de inicio y de final', 'Empaquetar el juego para Windows'], 'Tu juego terminado para compartir.')]},
 'unreal3d': {
  'archivo': 'curso-unreal-3d.html', 'dim': '3D', 'nombre': 'Videojuegos 3D con Unreal Engine',
  'titulo': 'Curso de videojuegos 3D con Unreal Engine · Disco Studio',
  'desc': 'Curso de videojuegos 3D con Unreal Engine y Blender en español, virtual y desde cero: escenarios, materiales, Blueprints e iluminación. En preparación.',
  'lead': 'Modela en Blender, arma tu mundo en Unreal y dale reglas con Blueprints hasta tener un juego en tercera persona.',
  'herramientas': 'Unreal Engine 5 y Blender',
  'niveles': [
   nivel('El editor y el espacio 3D', ['Moverte por el editor de Unreal', 'Mover, rotar y escalar objetos', 'Armar un bloqueo del escenario'], 'La maqueta de tu primer nivel.'),
   nivel('Modelado en Blender', ['Modelar objetos sencillos', 'Escala, origen y UVs', 'Exportar en FBX e importar en Unreal'], 'Tus propios modelos dentro del juego.'),
   nivel('Materiales y texturas', ['Crear materiales y sus instancias', 'Color, rugosidad y relieve', 'Reutilizar materiales para cuidar el rendimiento'], 'Un escenario con identidad propia.'),
   nivel('Personaje y cámara', ['Personaje en tercera persona', 'Controles y cámara', 'Animaciones con Animation Blueprint'], 'Un personaje que recorre tu mundo.'),
   nivel('Reglas con Blueprints', ['Puertas, plataformas e interruptores', 'Objetos para recoger y metas', 'Comunicación entre Blueprints'], 'La mecánica principal de tu juego.'),
   nivel('Enemigos e interfaz', ['Enemigos que persiguen con navegación', 'Vida, daño y reinicio', 'Menús y marcador con UMG'], 'Un reto completo.'),
   nivel('Iluminación y sonido', ['Luces, cielo y ambiente', 'Partículas con Niagara', 'Música y efectos'], 'Un nivel que se ve y se oye bien.'),
   nivel('Optimizar y publicar', ['Medir el rendimiento', 'Ajustar calidad para equipos modestos', 'Empaquetar para Windows'], 'Tu juego 3D listo para compartir.')]}}

# ---------- datos para las páginas ----------
c = leer('data/contenido.js')
c = re.sub(r'\n  /\* ---------- Cursos de Unreal.*?/\* fin Unreal \*/\n', '\n', c, flags=re.S)
bloque = '\n  /* ---------- Cursos de Unreal (en preparación; los arma herramientas/cursos_unreal.py) ---------- */\n'
SESIONES = {'unreal2d': [2,2,3,2,2,3,2], 'unreal3d': [2,3,2,3,3,3,2,2]}
for k, v in CURSOS.items():
    v['niveles'] = [{'duracion': f'{n} sesiones', **nivel} for n, nivel in zip(SESIONES[k], v['niveles'])]
    bloque += f'  curso{k}: {{ video: "", niveles: {json.dumps(v["niveles"], ensure_ascii=False)} }},\n'
bloque += '  /* fin Unreal */\n'
marca = '\n  /* ---------- Juegos que estamos creando'
assert marca in c
escribir('data/contenido.js', c.replace(marca, bloque + marca, 1))

# ---------- arte: la misma escena del carrusel en una sola imagen ----------
escenas = dict(re.findall(r'window\.DISCE_ARTE\.(\w+) ?= ?(\{.*\});', leer('js/arte-piezas.js')))
def anidar(ruta, x, y, w, h):
    s = leer(ruta); s = s[s.index('<svg'):]
    cab = s[:s.index('>')]; vb = re.search(r'viewBox="([^"]+)"', cab).group(1)
    extra = ' shape-rendering="crispEdges"' if 'pixel' in ruta else ''
    return f'<svg x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" viewBox="{vb}" preserveAspectRatio="none"{extra}>{s[s.index(">")+1:s.rindex("</svg>")]}</svg>'
def escena(nombre):
    a = json.loads(escenas[nombre])
    g = anidar(a['fondo'], 70, 0, 500, 400)
    for p in a['piezas']: g += anidar(p['src'], 70 + p['x'] * 500, p['y'] * 400, p['w'] * 500, p['h'] * 400)
    return '<rect width="640" height="400" fill="#2E2825"/>' + g
ESCENA = {'unreal2d': 'pixel', 'unreal3d': 'unreal'}
for k, v in CURSOS.items():
    img = f'assets/img/curso-{k}.svg'
    escribir(img, f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400" width="960" height="600">{escena(ESCENA[k])}</svg>')

# ---------- páginas ----------
base = leer('curso-2d.html')
def cambiar(s, a, b):
    assert a in s, a; return s.replace(a, b, 1)
def bloque_re(s, patron, nuevo):
    s2, n = re.subn(patron, lambda m: nuevo, s, count=1, flags=re.S); assert n == 1, patron; return s2
for k, v in CURSOS.items():
    s = base; url = 'https://discostudio.vercel.app/' + v['archivo']; n = len(v['niveles'])
    s = bloque_re(s, r'<title>.*?</title>', f'<title>{v["titulo"]}</title>')
    s = bloque_re(s, r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{v["desc"]}">')
    s = cambiar(s, 'href="https://discostudio.vercel.app/curso-2d.html"', f'href="{url}"')
    s = bloque_re(s, r'<meta property="og:title" content="[^"]*">', f'<meta property="og:title" content="{v["titulo"]}">')
    s = bloque_re(s, r'<meta property="og:description" content="[^"]*">', f'<meta property="og:description" content="{v["desc"]}">')
    s = cambiar(s, 'content="https://discostudio.vercel.app/curso-2d.html"', f'content="{url}"')
    s = cambiar(s, 'assets/img/og-curso-2d.jpg?v=7', f'assets/img/og-curso-{k}.png')
    s = cambiar(s, 'content="image/jpeg"', 'content="image/png"')
    s = cambiar(s, 'content="Curso Videojuegos 2D con Unity de Disco Studio"', f'content="Curso {v["nombre"]} de Disco Studio"')
    s = cambiar(s, '<body data-curso="2d">', f'<body data-curso="{k}">')
    s = cambiar(s, '<p class="eyebrow">Curso 2D</p>', f'<p class="eyebrow">Curso {v["dim"]}</p>')
    s = bloque_re(s, r'<h1>.*?</h1>', f'<h1>Videojuegos {v["dim"]} con <span class="hl">Unreal Engine</span></h1>')
    s = bloque_re(s, r'<p class="lead">Tu ruta, nivel por nivel\..*?</p>', f'<p class="lead">{v["lead"]}</p>')
    s = bloque_re(s, r'<div class="course-hero__tags">.*?</div>', f'<div class="course-hero__tags">\n          <span class="badge badge--off">En preparación</span>\n          <span class="badge">Virtual</span>\n          <span class="badge">{n} niveles</span>\n          <span class="badge">Desde cero</span>\n        </div>')
    s = bloque_re(s, r'<img class="course-hero__arte"[^>]*>', f'<img class="course-hero__arte" src="assets/img/curso-{k}.svg" alt="Ilustración del curso {v["nombre"]}" width="960" height="600" fetchpriority="high">')
    s = bloque_re(s, r'\n      <div class="temas" id="temas".*?\n      </div>\n    </div>\n  </section>', '\n    </div>\n  </section>')
    s = cambiar(s, '<a class="video-aviso__btn" href="#temas">', '<a class="video-aviso__btn" href="#ruta-curso">')
    s = cambiar(s, '<h3 class="levels__count">7 niveles</h3>', f'<h3 class="levels__count">{n} niveles</h3>')
    s = cambiar(s, '<span class="badge badge--off">Sin cupos disponibles</span>\n          </div>', '<span class="badge badge--off">En preparación</span>\n          </div>')
    s = cambiar(s, '<dd class="off">Sin cupos disponibles</dd>', '<dd class="off">En preparación</dd>')
    s = bloque_re(s, r'<dd>8 semanas.*?</dd>', PRECIOS[k][0])
    s = bloque_re(s, r'<dd>Sábados.*?</dd>', PRECIOS[k][1])
    s = bloque_re(s, r'<dd>\$150\.000 COP.*?</dd>', PRECIOS[k][2])
    s = cambiar(s, '<dd>Desde cero</dd></div>', f'<dd>Desde cero</dd></div>\n            <div class="spec__item"><dt><span class="spec__ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 6a4 4 0 0 0 5 5l-8 8a2.8 2.8 0 0 1-4-4z"/></svg></span>Herramientas</dt><dd>{v["herramientas"]}<br><small>Recomendado: 16 GB de RAM y tarjeta gráfica dedicada</small></dd></div>')
    s = cambiar(s, 'Avísame cuando haya cupos', 'Avísame cuando se abra')
    s = bloque_re(s, r'\n\n      <!-- Bitácora.*?</section>\n    </div>', '\n    </div>')
    s = bloque_re(s, r'\n  <!-- ================= TESTIMONIO AL TERMINAR.*?</section>\n', '')
    s = cambiar(s, '· <a href="privacidad.html">', '· Unreal Engine es una marca de Epic Games · <a href="privacidad.html">')
    s = cambiar(s, '<script src="js/temas-carrusel.js"></script>\n', '')
    escribir(v['archivo'], s)
    # imagen para compartir (se convierte a PNG con Edge)
    nombre = v['nombre'].replace(' con Unreal Engine', '')
    og = (f'<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#161412"/>'
          f'<svg x="560" y="115" width="640" height="400" viewBox="0 0 640 400">{escena(ESCENA[k])}</svg>'
          f'<g font-family="Space Grotesk, Arial" font-weight="700"><text x="70" y="200" fill="#FF8124" font-size="30" letter-spacing="4">CURSO {v["dim"]} · EN PREPARACIÓN</text>'
          f'<text x="70" y="300" fill="#FFFFFF" font-size="68">{nombre}</text><text x="70" y="380" fill="#FFFFFF" font-size="56">con Unreal Engine</text>'
          f'<text x="70" y="510" fill="#FFC499" font-size="34">Disco Studio</text></g></svg>')
    escribir(f'herramientas/og-{k}.svg', og)
