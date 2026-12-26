// Disco Studio · logo en vectores (SVG), trazado desde el dibujo del diseñador en alta resolución.
// En una página del sitio servida localmente: await window.vectoresDisco() devuelve { "nombre.svg": texto }.
window.vectoresDisco = async function () {
  await Promise.all(["700"].map((p) => document.fonts.load(p + " 100px 'Space Grotesk'")));
  const img = new Image(); img.src = "/herramientas/rino-grande.png"; await img.decode();
  const W = img.naturalWidth, H = img.naturalHeight;
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, W, H).data;

  // ---- máscaras por color ----
  const PAL = { cuerpo: [251,232,245], lomo: [164,138,255], rosa: [250,156,201], patas: [4,39,247], fondo: [4,10,59] };
  const nombres = Object.keys(PAL), clase = new Int8Array(W * H).fill(4);
  for (let i = 0; i < W * H; i++) {
    if (d[i*4+3] < 128) continue;
    let mejor = 1e9;
    nombres.forEach((n, k) => { const p = PAL[n]; const v = (d[i*4]-p[0])**2 + (d[i*4+1]-p[1])**2 + (d[i*4+2]-p[2])**2; if (v < mejor) { mejor = v; clase[i] = k; } });
  }
  function componentes(prueba) {             // grupos de píxeles conectados
    const visto = new Uint8Array(W * H), grupos = [];
    for (let s = 0; s < W * H; s++) {
      if (visto[s] || !prueba(s)) continue;
      const g = [s], pila = [s]; visto[s] = 1; let borde = false;
      while (pila.length) {
        const p = pila.pop(), px = p % W, py = (p / W) | 0;
        if (!px || !py || px === W-1 || py === H-1) borde = true;
        for (const q of [px ? p-1 : -1, px < W-1 ? p+1 : -1, p-W, p+W]) if (q >= 0 && q < W*H && !visto[q] && prueba(q)) { visto[q] = 1; g.push(q); pila.push(q); }
      }
      if (g.length > 60) grupos.push({ px: g, borde });
    }
    return grupos;
  }
  const mascara = (grupos) => { const m = new Float32Array(W * H); grupos.forEach((g) => g.px.forEach((p) => { m[p] = 1; })); return m; };
  const figuras = componentes((i) => clase[i] !== 4);
  const rino = figuras.filter((g) => g.px.some((p) => clase[p] === 0));
  const rayas = figuras.filter((g) => !rino.includes(g));
  const huecos = componentes((i) => clase[i] === 4).filter((g) => !g.borde);   // el ojo

  // ---- contorno (marching squares) sobre la máscara suavizada ----
  function contornos(m) {
    const s = new Float32Array(W * H);
    for (let y = 1; y < H-1; y++) for (let k = 1; k < W-1; k++) { const i = y*W+k;
      s[i] = (4*m[i] + 2*(m[i-1]+m[i+1]+m[i-W]+m[i+W]) + m[i-W-1]+m[i-W+1]+m[i+W-1]+m[i+W+1]) / 16; }
    const punto = new Map(), sig = new Map();
    const borde = (a, b, ax, ay, bx, by) => { const id = a * 2 + (b === a+1 ? 0 : 1); if (!punto.has(id)) { const t = (0.5 - s[a]) / (s[b] - s[a]); punto.set(id, [ax + (bx-ax)*t + .5, ay + (by-ay)*t + .5]); } return id; };
    for (let y = 0; y < H-1; y++) for (let k = 0; k < W-1; k++) {
      const a = y*W+k, b = a+1, cc = a+W+1, e = a+W;
      const caso = (s[a]>.5?8:0) | (s[b]>.5?4:0) | (s[cc]>.5?2:0) | (s[e]>.5?1:0);
      if (caso === 0 || caso === 15) continue;
      const T = () => borde(a, b, k, y, k+1, y), R = () => borde(b, cc, k+1, y, k+1, y+1), B = () => borde(e, cc, k, y+1, k+1, y+1), L = () => borde(a, e, k, y, k, y+1);
      const seg = { 1:[[B,L]], 2:[[R,B]], 3:[[R,L]], 4:[[T,R]], 5:[[T,L],[B,R]], 6:[[T,B]], 7:[[T,L]], 8:[[L,T]], 9:[[B,T]], 10:[[L,B],[R,T]], 11:[[R,T]], 12:[[L,R]], 13:[[B,R]], 14:[[L,B]] }[caso];
      seg.forEach(([p, q]) => sig.set(p(), q()));
    }
    const lazos = [];
    for (const inicio of sig.keys()) {
      if (!sig.has(inicio)) continue;
      const l = []; let p = inicio;
      while (sig.has(p)) { l.push(punto.get(p)); const q = sig.get(p); sig.delete(p); p = q; }
      if (l.length > 20) lazos.push(l);
    }
    return lazos;
  }

  // ---- ajuste de curvas Bézier entre esquinas ----
  const resta = (a, b) => [a[0]-b[0], a[1]-b[1]], suma = (a, b) => [a[0]+b[0], a[1]+b[1]], por = (a, k) => [a[0]*k, a[1]*k];
  const punt = (a, b) => a[0]*b[0] + a[1]*b[1], uni = (a) => { const n = Math.hypot(a[0], a[1]) || 1; return [a[0]/n, a[1]/n]; };
  const bez = (b, t) => { const u = 1-t; return [0,1].map((i) => u*u*u*b[0][i] + 3*u*u*t*b[1][i] + 3*u*t*t*b[2][i] + t*t*t*b[3][i]); };
  function ajustar(p, t1, t2, salida) {
    const ini = p[0], fin = p[p.length-1], cuerda = Math.hypot(...resta(fin, ini));
    const u = [0]; for (let i = 1; i < p.length; i++) u[i] = u[i-1] + Math.hypot(...resta(p[i], p[i-1]));
    for (let i = 1; i < p.length; i++) u[i] /= u[p.length-1] || 1;
    let c00 = 0, c01 = 0, c11 = 0, x0 = 0, x1 = 0;
    p.forEach((q, i) => { const s = u[i], v = 1-s, a1 = por(t1, 3*v*v*s), a2 = por(t2, 3*v*s*s), r = resta(q, bez([ini, ini, fin, fin], s));
      c00 += punt(a1,a1); c01 += punt(a1,a2); c11 += punt(a2,a2); x0 += punt(a1,r); x1 += punt(a2,r); });
    const det = c00*c11 - c01*c01;
    let k1 = det ? (x0*c11 - x1*c01) / det : 0, k2 = det ? (c00*x1 - c01*x0) / det : 0;
    if (!(k1 > 1e-3 && k2 > 1e-3 && k1 < cuerda*2 && k2 < cuerda*2)) k1 = k2 = cuerda / 3;
    const b = [ini, suma(ini, por(t1, k1)), suma(fin, por(t2, k2)), fin];
    let peor = 0, donde = p.length >> 1;
    p.forEach((q, i) => { const e = Math.hypot(...resta(bez(b, u[i]), q)); if (e > peor) { peor = e; donde = i; } });
    if (peor < 1.1 || p.length < 8) return salida.push(b);
    donde = Math.max(3, Math.min(p.length-4, donde));
    const t = uni(resta(p[donde-3], p[donde+3]));
    ajustar(p.slice(0, donde+1), t1, t, salida);
    ajustar(p.slice(donde), por(t, -1), t2, salida);
  }
  function trazo(l, esc = 1, dx = 0, dy = 0) {
    const n = l.length, en = (i) => l[((i % n) + n) % n], K = 7;
    const giro = l.map((_, i) => Math.acos(Math.max(-1, Math.min(1, punt(uni(resta(en(i), en(i-K))), uni(resta(en(i+K), en(i))))))));
    let esquinas = [];
    for (let i = 0; i < n; i++) if (giro[i] > .62 && [...Array(2*K+1)].every((_, j) => giro[i] >= giro[((i+j-K) % n + n) % n])) if (!esquinas.length || i - esquinas[esquinas.length-1] > K) esquinas.push(i);
    const cortes = esquinas.length > 1 ? esquinas : [0, n >> 1];
    const curvas = [];
    cortes.forEach((a, k) => {
      const b = cortes[(k+1) % cortes.length], largo = ((b - a) % n + n) % n || n;
      const tramo = []; for (let i = 0; i <= largo; i++) tramo.push(en(a+i));
      const suave = !(esquinas.length > 1);
      const t1 = suave ? uni(resta(en(a+4), en(a-4))) : uni(resta(tramo[Math.min(6, largo)], tramo[Math.min(1, largo)]));
      const t2 = suave ? uni(resta(en(b-4), en(b+4))) : uni(resta(tramo[Math.max(0, largo-6)], tramo[Math.max(0, largo-1)]));
      ajustar(tramo, t1, t2, curvas);
    });
    const f = (q) => +(q[0]*esc+dx).toFixed(1) + " " + +(q[1]*esc+dy).toFixed(1);
    return "M" + f(curvas[0][0]) + curvas.map((b) => "C" + [b[1], b[2], b[3]].map(f).join(" ")).join("") + "Z";
  }
  const camino = (m) => contornos(m).map((l) => trazo(l)).join("");

  const color = (n) => mascara(componentes((i) => nombres[clase[i]] === n));
  const P = {
    silueta: camino(mascara(rino)), rayas: camino(mascara(rayas)), ojo: camino(mascara(huecos)),
    lomo: camino(mascara(componentes((i) => clase[i] === 1).filter((g) => !rayas.some((r) => r.px.includes(g.px[0]))))),
    rosa: camino(color("rosa")), patas: camino(color("patas"))
  };
  // caja del dibujo
  let x0 = W, y0 = H, x1 = 0, y1 = 0;
  figuras.forEach((g) => g.px.forEach((p) => { const a = p % W, b = (p / W) | 0; x0 = Math.min(x0, a); x1 = Math.max(x1, a+1); y0 = Math.min(y0, b); y1 = Math.max(y1, b+1); }));
  const caja = [x0, y0, x1 - x0, y1 - y0];

  const TEMAS = {
    "fondo-claro":  { cuerpo: "#FF8124", lomo: "#FFB27A", rosa: "#FFD0AC", patas: "#C24E00", ojo: "#161412", texto: "#161412", sub: "#B34700" },
    "fondo-oscuro": { cuerpo: "#FF8124", lomo: "#FFC499", rosa: "#FFE3CC", patas: "#C24E00", ojo: "#161412", texto: "#FFFFFF", sub: "#FF8124" },
    "negro": { uno: "#161412", texto: "#161412", sub: "#161412" },
    "blanco": { uno: "#FFFFFF", texto: "#FFFFFF", sub: "#FFFFFF" }
  };
  const path = (dd, f, extra = "") => `<path fill="${f}"${extra} d="${dd}"/>`;
  const rinoSVG = (t) => t.uno
    ? path(P.silueta, t.uno, ' fill-rule="evenodd"') + path(P.rayas, t.uno)
    : path(P.silueta, t.cuerpo) + path(P.lomo, t.lomo) + path(P.rosa, t.rosa) + path(P.patas, t.patas) + path(P.ojo, t.ojo) + path(P.rayas, t.lomo);

  // ---- letras: se dibujan grandes y se trazan igual ----
  function letras(texto, tam, espacio) {
    const m = document.createElement("canvas").getContext("2d");
    const fuente = `700 ${tam}px 'Space Grotesk'`;
    m.font = fuente; m.letterSpacing = espacio + "px";
    const t = m.measureText(texto), an = Math.ceil(t.width) + 40, al = Math.ceil(tam * 1.4);
    const cv = document.createElement("canvas"); cv.width = an; cv.height = al;
    const g = cv.getContext("2d", { willReadFrequently: true }); g.font = fuente; g.letterSpacing = espacio + "px"; g.fillText(texto, 20, tam);
    const a = g.getImageData(0, 0, an, al).data;
    return { a, an, al, base: tam, ancho: t.width - espacio };
  }
  function caminoLetras(l, esc, dx, dy) {            // dx/dy: posición del inicio y de la línea base
    const s = new Float32Array(l.an * l.al); for (let i = 0; i < s.length; i++) s[i] = l.a[i*4+3] / 255;
    return contornosDe(s, l.an, l.al).map((z) => trazo(z, esc, dx - 20*esc, dy - l.base*esc)).join("");
  }
  function contornosDe(m, an, al) {                  // mismo contorneado para otro tamaño de lienzo
    const punto = new Map(), sig = new Map();
    const borde = (a, b, ax, ay, bx, by) => { const id = a * 2 + (b === a+1 ? 0 : 1); if (!punto.has(id)) { const t = (0.5 - m[a]) / (m[b] - m[a]); punto.set(id, [ax + (bx-ax)*t + .5, ay + (by-ay)*t + .5]); } return id; };
    for (let y = 0; y < al-1; y++) for (let k = 0; k < an-1; k++) {
      const a = y*an+k, b = a+1, cc = a+an+1, e = a+an;
      const caso = (m[a]>.5?8:0) | (m[b]>.5?4:0) | (m[cc]>.5?2:0) | (m[e]>.5?1:0);
      if (caso === 0 || caso === 15) continue;
      const T = () => borde(a, b, k, y, k+1, y), R = () => borde(b, cc, k+1, y, k+1, y+1), B = () => borde(e, cc, k, y+1, k+1, y+1), L = () => borde(a, e, k, y, k, y+1);
      const seg = { 1:[[B,L]], 2:[[R,B]], 3:[[R,L]], 4:[[T,R]], 5:[[T,L],[B,R]], 6:[[T,B]], 7:[[T,L]], 8:[[L,T]], 9:[[B,T]], 10:[[L,B],[R,T]], 11:[[R,T]], 12:[[L,R]], 13:[[B,R]], 14:[[L,B]] }[caso];
      seg.forEach(([p, q]) => sig.set(p(), q()));
    }
    const lazos = [];
    for (const inicio of sig.keys()) {
      if (!sig.has(inicio)) continue;
      const l = []; let p = inicio;
      while (sig.has(p)) { l.push(punto.get(p)); const q = sig.get(p); sig.delete(p); p = q; }
      if (l.length > 20) lazos.push(l);
    }
    return lazos;
  }
  const disco = letras("Disco", 600, -20), studio = letras("STUDIO", 264, 51);

  const svg = (vb, cuerpo) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.map((v) => +v.toFixed(1)).join(" ")}" width="${Math.round(vb[2])}" height="${Math.round(vb[3])}">${cuerpo}</svg>`;
  const salida = {};
  for (const [nombre, t] of Object.entries(TEMAS)) {
    salida[`rino-${nombre}.svg`] = svg(caja, rinoSVG(t));
    // horizontal: en unidades del logo original (rino de 352 px de ancho, lienzo de 189 px de alto)
    const k = 330 / caja[2], xt = 330 + 26;
    const g = `<g transform="translate(0 ${(94 - caja[3]*k/2 + 4).toFixed(2)}) scale(${k.toFixed(5)}) translate(${-caja[0]} ${-caja[1]})">${rinoSVG(t)}</g>`;
    const anchoH = xt + Math.max(disco.ancho * .2, 4 + studio.ancho * .2) + 8;
    salida[`logo-horizontal-${nombre}.svg`] = svg([-4, -4, anchoH + 8, 197], g + path(caminoLetras(disco, .2, xt, 112), t.texto) + path(caminoLetras(studio, .2, xt + 4, 172), t.sub));
    // apilado: rino arriba y nombre centrado
    const k2 = 420 / caja[2], altoR = caja[3]*k2, anchoD = disco.ancho*.25, anchoS = studio.ancho*.25;
    const g2 = `<g transform="scale(${k2.toFixed(5)}) translate(${-caja[0]} ${-caja[1]})">${rinoSVG(t)}</g>`;
    salida[`logo-apilado-${nombre}.svg`] = svg([-10, -10, 440, altoR + 250], g2 + path(caminoLetras(disco, .25, 210 - anchoD/2, altoR + 140), t.texto) + path(caminoLetras(studio, .25, 210 - anchoS/2, altoR + 215), t.sub));
  }
  return salida;
};
