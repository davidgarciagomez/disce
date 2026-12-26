# Arte de la diapositiva de Unreal Engine: fondo y piezas en SVG. Uso: python herramientas/unreal_carrusel.py
import json, pathlib
def svg(nombre, w, h, cuerpo):
    pathlib.Path(f'assets/img/carrusel-unreal-{nombre}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">{cuerpo}</svg>', encoding='utf-8')
def p(puntos, color): return f'<polygon points="{puntos}" fill="{color}"/>'
def bloque(cx, cy, a, alto, arriba, izq, der):   # prisma isométrico; (cx,cy) = centro de la cara superior
    m = a / 2
    return (p(f'{cx-a},{cy} {cx},{cy+m} {cx},{cy+m+alto} {cx-a},{cy+alto}', izq) +
            p(f'{cx},{cy+m} {cx+a},{cy} {cx+a},{cy+alto} {cx},{cy+m+alto}', der) +
            p(f'{cx},{cy-m} {cx+a},{cy} {cx},{cy+m} {cx-a},{cy}', arriba))
fondo = bloque(250, 250, 210, 36, '#5A4638', '#3A2D25', '#2E2825')
fondo += bloque(250, 244, 170, 6, '#7A5A44', '#4A3629', '#3A2D25')
for cx, cy, alto in ((170, 190, 80), (330, 190, 80), (250, 150, 120)):
    fondo += bloque(cx, cy, 34, alto, '#FFC499', '#FF8124', '#B34700')
    fondo += p(f'{cx-34},{cy} {cx},{cy-52} {cx},{cy+17}', '#FF6B0A') + p(f'{cx},{cy-52} {cx+34},{cy} {cx},{cy+17}', '#B34700')
fondo += p('238,262 262,274 262,300 238,288', '#161412')
svg('fondo', 500, 400, fondo)
svg('cristal', 80, 110, p('40,0 72,40 40,110 8,40', '#FF8124') + p('40,0 72,40 40,52', '#FFC499') + p('40,52 72,40 40,110', '#B34700'))
svg('caja', 100, 100, bloque(50, 26, 46, 48, '#FFC499', '#FF8124', '#B34700'))
svg('esfera', 80, 80, '<defs><radialGradient id="g" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#FFF7F0"/><stop offset=".55" stop-color="#FF8124"/><stop offset="1" stop-color="#7A3000"/></radialGradient></defs><circle cx="40" cy="40" r="38" fill="url(#g)"/>')
def pieza(n, x, y, w, h): return {'src': f'assets/img/carrusel-unreal-{n}.svg', 'x': x, 'y': y, 'w': w, 'h': h}
arte = {'fondo': 'assets/img/carrusel-unreal-fondo.svg', 'piezas': [pieza('cristal', .08, .12, .13, .22), pieza('caja', .76, .66, .17, .21), pieza('esfera', .78, .12, .13, .16), pieza('caja', .06, .68, .14, .175)]}
f = pathlib.Path('js/arte-piezas.js'); t = f.read_text(encoding='utf-8')
t = ''.join(l for l in t.splitlines(True) if not l.startswith('window.DISCE_ARTE.unreal'))
f.write_text(t.rstrip('\n') + '\nwindow.DISCE_ARTE.unreal = ' + json.dumps(arte) + ';\n', encoding='utf-8')
