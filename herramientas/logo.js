// Disco Studio · logo, íconos y fotos de perfil a partir del rinoceronte del diseñador.
// Se ejecuta en el navegador, en una página del sitio servida localmente:
// window.logoDisco() devuelve { "ruta/archivo.ext": Blob }.
window.logoDisco = async function () {
  const ORIGEN = ["#E5CDFA", "#A48AFF", "#FA9CC9", "#0427F7", "#040A3B"]; // cuerpo, lomo, rosa, patas, ojo
  const TEMAS = {
    claro:  { rino: ["#FF8124", "#FFB27A", "#FFD0AC", "#C24E00", "#161412"], texto: "#161412", sub: "#B34700" },
    oscuro: { rino: ["#FF8124", "#FFC499", "#FFE3CC", "#C24E00", "#161412"], texto: "#FFFFFF", sub: "#FF8124" },
    header: { rino: ["#FFF7F0", "#FFD0AC", "#FFB27A", "#2E2825", "#161412"], texto: "#161412", sub: "#161412" }
  };
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const original = new Image();
  original.src = "/herramientas/rino-original.webp";
  await original.decode();
  await Promise.all(["500", "700"].map((p) => document.fonts.load(p + " 40px 'Space Grotesk'")));
  const lienzo = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };

  function rino(tema) {
    const [c, x] = lienzo(352, original.naturalHeight);       // solo el rinoceronte, sin la palabra
    x.drawImage(original, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height), de = ORIGEN.map(rgb), a = TEMAS[tema].rino.map(rgb);
    for (let i = 0; i < d.data.length; i += 4) {
      if (!d.data[i + 3]) continue;
      let suma = 0; const out = [0, 0, 0];
      de.forEach((o, k) => {
        const dist = (d.data[i] - o[0]) ** 2 + (d.data[i + 1] - o[1]) ** 2 + (d.data[i + 2] - o[2]) ** 2;
        const p = 1 / Math.pow(dist + 60, 3);
        suma += p; for (let j = 0; j < 3; j++) out[j] += p * a[k][j];
      });
      for (let j = 0; j < 3; j++) d.data[i + j] = out[j] / suma;
    }
    x.putImageData(d, 0, 0);
    return c;
  }

  function logo(tema) {
    const r = rino(tema), t = TEMAS[tema];
    const [, m] = lienzo(10, 10);
    m.font = "700 118px 'Space Grotesk'"; m.letterSpacing = "-4px";
    const ancho = Math.ceil(r.width + 26 + m.measureText("Disco").width + 8);
    const [c, x] = lienzo(ancho, 189);
    x.drawImage(r, 0, 0);
    x.fillStyle = t.texto; x.font = m.font; x.letterSpacing = "-4px";
    x.fillText("Disco", r.width + 26, 112);
    x.fillStyle = t.sub; x.font = "700 52px 'Space Grotesk'"; x.letterSpacing = "10px";
    x.fillText("STUDIO", r.width + 30, 172);
    return c;
  }

  // ícono y fotos de perfil: parten del rinoceronte en alta resolución (1045 px)
  const grande = new Image();
  grande.src = "/herramientas/rino-grande.png";
  await grande.decode();

  function dibujo(tema, fondo) {
    const [c, x] = lienzo(grande.naturalWidth, grande.naturalHeight);
    x.drawImage(grande, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height), de = ORIGEN.map(rgb), a = TEMAS[tema].rino.map(rgb), f = rgb(fondo);
    for (let i = 0; i < d.data.length; i += 4) {
      if (!d.data[i + 3]) continue;
      const px = (i / 4) % c.width, py = Math.floor(i / 4 / c.width);
      const esOjo = px > 718 && px < 768 && py > 478 && py < 520;    // el ojo tiene el mismo color que el fondo
      let suma = 0; const out = [0, 0, 0];
      de.forEach((o, k) => {
        const dist = (d.data[i] - o[0]) ** 2 + (d.data[i + 1] - o[1]) ** 2 + (d.data[i + 2] - o[2]) ** 2;
        const p = 1 / Math.pow(dist + 60, 3), color = k === 4 && !esOjo ? f : a[k];
        suma += p; for (let j = 0; j < 3; j++) out[j] += p * color[j];
      });
      for (let j = 0; j < 3; j++) d.data[i + j] = out[j] / suma;
    }
    x.putImageData(d, 0, 0);
    return c;
  }

  function cuadro(lado, fondo, tema, radio, conNombre) {
    const [c, x] = lienzo(lado, lado);
    x.fillStyle = fondo; x.beginPath(); x.roundRect(0, 0, lado, lado, radio); x.fill(); x.save(); x.clip();
    const k = conNombre ? 0.82 : 1.04, w = lado * k;
    x.drawImage(dibujo(tema, fondo), (lado - w) / 2, conNombre ? -lado * 0.015 : (lado - w) / 2, w, w);
    x.restore();
    if (conNombre) {
      x.fillStyle = TEMAS[tema].texto; x.textAlign = "center"; x.font = `700 ${lado * 0.11}px 'Space Grotesk'`;
      x.fillText("Disco Studio", lado / 2, lado * 0.78);
    }
    return c;
  }

  // ícono del navegador y del buscador: el mismo logo del final del video, recortado para que se lea en pequeño
  function icono(lado) {
    const entero = cuadro(1080, "#161412", "oscuro", 0);
    const [c, x] = lienzo(lado, lado);
    x.beginPath(); x.roundRect(0, 0, lado, lado, lado * 0.22); x.clip();
    x.drawImage(entero, 125, 46, 880, 880, 0, 0, lado, lado);
    return c;
  }

  const salida = {};
  const poner = async (ruta, c) => { salida[ruta] = await new Promise((ok) => c.toBlob(ok, ruta.endsWith(".png") ? "image/png" : "image/webp", 0.95)); };
  await poner("assets/img/logo-disco.webp", logo("claro"));
  await poner("assets/img/logo-disco-oscuro.webp", logo("oscuro"));
  await poner("assets/img/logo-disco-header.webp", logo("header"));
  for (const n of [48, 180, 512]) await poner(`assets/rino-icono-${n}.png`, icono(n));
  await poner("redes/perfil-naranja.png", cuadro(1080, "#FF6B0A", "header", 0));
  await poner("redes/perfil-carbon.png", cuadro(1080, "#161412", "oscuro", 0));
  await poner("redes/perfil-con-nombre.png", cuadro(1080, "#161412", "oscuro", 0, true));
  return salida;
};
