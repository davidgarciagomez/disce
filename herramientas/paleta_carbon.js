// disce · pasa a "naranja y carbón" los colores escritos en CSS, SVG, HTML, JS y generadores.
// Uso (desde la carpeta del proyecto), partiendo de los archivos de main:  node herramientas/paleta_carbon.js
const fs = require('fs');

function convertir(r, g, b) {
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  let v = max / 255, s = max ? d / max : 0, h = 0;
  if (d) h = 60 * (max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4);
  if (!(h >= 172 && h <= 345 && s > 0.03)) return [r, g, b];      // solo azules, morados y rosas
  if (v < 0.45) { h = 25; s = Math.min(s * 0.2, 0.18); v *= 0.92; }       // azul noche -> carbón
  else if (v < 0.9 && s < 0.5) { h = 26; s *= 0.3; }                      // grises azulados -> grises cálidos
  else { h = s < 0.2 ? 28 : 24; }                                         // azules y lilas -> naranjas
  const f = (n) => { const k = (n + h / 60) % 6; return Math.round(255 * v * (1 - s * Math.max(0, Math.min(k, 4 - k, 1)))); };
  return [f(5), f(3), f(1)];
}
const hex = (t) => t.replace(/#([0-9a-fA-F]{6})\b/g, (m, x) =>
  '#' + convertir(...[0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16))).map((n) => n.toString(16).padStart(2, '0')).join('').toUpperCase());
const rgba = (t) => t.replace(/rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,/g, (m, r, g, b) => `rgba(${convertir(+r, +g, +b).join(',')},`);

// CSS: además, texto oscuro sobre los botones naranja
let css = fs.readFileSync('css/styles.css', 'utf8');
css = css.replace(/(^|[;{\s])color:\s*var\(--azul\)/gm, '$1color: var(--acento-texto)');
css = css.split('\n').map((l) => /var\(--grad\)/.test(l) ? l.replace(/(^|[;{\s])color:\s*(#fff|var\(--blanco\))/, '$1color: var(--sobre-acento)') : l).join('\n');
css = rgba(hex(css));
css = css.replace(/--grad: linear-gradient\([^;]*;/, '--grad: linear-gradient(135deg, #FF8124 0%, #FF6B0A 100%);');
css = css.replace('  --lima:', '  --acento-texto: #B34700;\n  --sobre-acento: #161412;\n  --lima:');
css = css.replace('  color-scheme: dark;', '  color-scheme: dark;\n  --acento-texto: #FF8124;');
css = css.split('linear-gradient(120deg,').map((t, i) => i ? t.replace(/^[^;}]*\)/, ' #161412 0%, #1F1B19 62%, #2E2825 100%)') : t).join('linear-gradient(120deg,');
css += `
/* ---------- Naranja y carbón: encabezado naranja y portada carbón ---------- */
.header, html[data-theme="dark"] .header { background: #FF6B0A; border-bottom: 0; }
.header { --texto: #161412; --azul-noche: #161412; --negro: #161412; --acento-texto: #161412; }
.header .nav a { color: #161412; }
.header .btn--lime { background: #161412; color: #FFFFFF; box-shadow: none; }
.header .btn--ghost, html[data-theme="dark"] .header .btn--ghost, .header .settings__btn, .header .menu-toggle { background: #FFF7F0; color: #161412; border-color: transparent; }
.header .menu-toggle span { background: #161412; }
@media (max-width: 1120px) { .header .nav, html[data-theme="dark"] .header .nav { background: #FF6B0A; } }
.hero, html[data-theme="dark"] .hero {
  background: #161412; color: #FFFFFF;
  --texto: #FFFFFF; --gris: #D9D4CF; --azul-noche: #FFFFFF; --acento-texto: #FF8124; --linea: rgba(255,255,255,.2);
}
.hero h1 { color: #FFFFFF; }
.hero .hl, html[data-theme="dark"] .hero .hl { background-image: linear-gradient(90deg, #FF9A4D, #FF6B0A); }
.hero .btn--ghost, .hero .eyebrow, .hero .tag { background: rgba(255,255,255,.08); color: #FFFFFF; border-color: rgba(255,255,255,.3); }
.hero::before, .hero::after { background: rgba(255,107,10,.14); }
/* carbón en los bloques grandes, naranja en los acentos */
.hl { background-image: linear-gradient(90deg, #FF6B0A, #C24E00); }
html[data-theme="dark"] .hl { background-image: linear-gradient(90deg, #FF9A4D, #FF6B0A); }
:root { --grad-hondo: linear-gradient(135deg, #2E2825 0%, #161412 100%); }
`;
fs.writeFileSync('css/styles.css', css);

const lista = (dir, re) => fs.readdirSync(dir).filter((n) => re.test(n)).map((n) => dir + '/' + n);
const otros = [...lista('.', /\.html$/), ...lista('assets/img', /\.svg$/), 'js/navidad.js',
  ...lista('herramientas', /\.(py|js)$/).filter((n) => !n.includes('paleta_carbon'))];
for (const f of otros) {
  const antes = fs.readFileSync(f, 'utf8');
  const despues = rgba(hex(antes)).replace(/(og-[a-z0-9-]+\.jpg)\?v=\d+/g, '$1?v=5').replace(/rino-asistente\.svg\?v=\d+/g, 'rino-asistente.svg?v=3');
  if (antes !== despues) { fs.writeFileSync(f, despues); console.log('color:', f); }
}
for (const f of lista('js', /\.js$/)) {
  const antes = fs.readFileSync(f, 'utf8'), despues = antes.replace(/rino-asistente\.svg\?v=\d+/g, 'rino-asistente.svg?v=3');
  if (antes !== despues) fs.writeFileSync(f, despues);
}
