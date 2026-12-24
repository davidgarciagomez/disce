/* Disco Studio · revisión de sprites sin IA: mide la imagen y propone mejoras.
   La usan el Taller y el video de ejemplo (herramientas/video_asesoria.js), para que muestren lo mismo. */
(function () {
  "use strict";
  const CONTORNO = [22, 20, 18];
  const luz = (r, g, b) => 0.299 * r + 0.587 * g + 0.114 * b;

  function leer(origen) {
    const c = document.createElement("canvas"); c.width = origen.width; c.height = origen.height;
    const x = c.getContext("2d", { willReadFrequently: true });
    x.drawImage(origen, 0, 0);
    return x.getImageData(0, 0, c.width, c.height);
  }

  window.analizarSprite = function (origen) {
    const { data: d, width: w, height: h } = leer(origen);
    const visible = (i, j) => i >= 0 && j >= 0 && i < w && j < h && d[(j * w + i) * 4 + 3] > 127;
    const colores = new Set(), luces = [];
    let transparentes = 0, borde = 0, oscuros = 0;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const p = (j * w + i) * 4;
      if (d[p + 3] < 255) transparentes++;
      if (d[p + 3] <= 127) continue;
      const l = luz(d[p], d[p + 1], d[p + 2]);
      luces.push(l);
      if (colores.size <= 4096) colores.add((d[p] << 16) | (d[p + 1] << 8) | d[p + 2]);
      if (!visible(i - 1, j) || !visible(i + 1, j) || !visible(i, j - 1) || !visible(i, j + 1)) { borde++; if (l < 60) oscuros++; }
    }
    luces.sort((a, b) => a - b);
    const rango = luces.length ? luces[Math.floor(luces.length * 0.97)] - luces[Math.floor(luces.length * 0.03)] : 0;
    const recortado = transparentes > 0;
    const contorno = recortado && borde > 0 && oscuros / borde > 0.6;
    const contraste = rango >= 110;
    const pixel = colores.size <= 64;
    const hoja = w >= h * 2;

    const bien = [];
    if (recortado) bien.push("Fondo transparente y silueta clara.");
    if (contorno) bien.push("El contorno oscuro lo separa bien.");
    if (contraste) bien.push("Buen contraste entre luces y sombras.");
    if (!bien.length) bien.push("La imagen se abrió bien y tiene un tamaño manejable.");

    const mejoras = [];
    if (!recortado) mejoras.push(["Quita el fondo", "Guárdalo como PNG transparente."]);
    else if (!contorno) mejoras.push(["Contorno oscuro", "Separa al personaje del fondo."]);
    if (!contraste) mejoras.push(["Más contraste y 3 tonos", "Base, luz y sombra en cada color."]);
    if (!hoja) mejoras.push(["Caminar en 4 cuadros", "Con un pequeño rebote al pisar."]);
    if (mejoras.length < 2) mejoras.push(["Pruébalo en tu escena", "Míralo sobre el fondo real del juego."]);

    return {
      bien, mejoras: mejoras.slice(0, 3),
      unity: pixel ? "En Unity: Filter Mode Point · Compression None" : "En Unity: Filter Mode Bilinear",
      colores: colores.size, recortado,
      puedeMejorar: recortado && Math.max(w, h) <= 256
    };
  };

  /* Vista de cómo quedaría: más contraste, una luz, una sombra y contorno de 1 px. */
  window.mejorarSprite = function (origen) {
    const { data: d, width: w, height: h } = leer(origen);
    const visible = (i, j) => i >= 0 && j >= 0 && i < w && j < h && d[(j * w + i) * 4 + 3] > 127;
    const luces = [];
    for (let p = 0; p < d.length; p += 4) if (d[p + 3] > 127) luces.push(luz(d[p], d[p + 1], d[p + 2]));
    luces.sort((a, b) => a - b);
    const min = luces[Math.floor(luces.length * 0.03)] || 0, max = luces[Math.floor(luces.length * 0.97)] || 255;
    const c = document.createElement("canvas"); c.width = w + 2; c.height = h + 2;
    const x = c.getContext("2d"), salida = x.createImageData(w + 2, h + 2), s = salida.data;
    const pintar = (i, j, color) => { const p = ((j + 1) * (w + 2) + i + 1) * 4; s[p] = color[0]; s[p + 1] = color[1]; s[p + 2] = color[2]; s[p + 3] = 255; };
    for (let j = -1; j <= h; j++) for (let i = -1; i <= w; i++) {
      if (!visible(i, j)) {
        if (visible(i - 1, j) || visible(i + 1, j) || visible(i, j - 1) || visible(i, j + 1)) pintar(i, j, CONTORNO);
        continue;
      }
      const p = (j * w + i) * 4, l = luz(d[p], d[p + 1], d[p + 2]);
      const nueva = max - min > 8 ? 45 + Math.min(1, Math.max(0, (l - min) / (max - min))) * 185 : l;
      let color = [0, 1, 2].map((k) => nueva + (d[p + k] - l) * 1.7);
      if (!visible(i + 1, j) || !visible(i + 2, j)) color = color.map((v) => v * 0.74);
      else if (!visible(i - 1, j) || !visible(i, j - 1)) color = color.map((v) => v + (255 - v) * 0.3);
      pintar(i, j, color.map((v) => Math.max(0, Math.min(255, v))));
    }
    x.putImageData(salida, 0, 0);
    return c;
  };
})();
