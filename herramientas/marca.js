// Disco Studio · paquete de marca: logos, íconos de app, pantallas de inicio y animación de intro.
// Antes: blender -b -P herramientas/marca_rino.py (crea los rinocerontes sin fondo en marca/).
//   await window.marcaDisco()  devuelve { piezas: {ruta: canvas}, intro(horizontal) }
window.marcaDisco = async function () {
  const NARANJA = "#FF6B0A", CLARO = "#FF8124", OSCURO = "#B34700", CARBON = "#161412", CREMA = "#FFF7F0";
  const imagen = async (src) => { const i = new Image(); i.src = src + "?" + Date.now(); await i.decode(); return i; };
  await Promise.all(["500", "700"].map((p) => document.fonts.load(p + " 60px 'Space Grotesk'")));
  const rino = {};
  for (const n of ["claro", "oscuro", "blanco", "negro"]) rino[n] = await imagen(`/marca/rino-${n}.png`);
  const perfil = await imagen("/redes/perfil-instagram.png");
  const lienzo = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };
  const texto = (x, s, px, py, tam, color, espacio = 0, alinear = "left") => {
    x.font = `700 ${tam}px 'Space Grotesk'`; x.letterSpacing = espacio + "px"; x.fillStyle = color; x.textAlign = alinear; x.fillText(s, px, py); x.letterSpacing = "0px";
  };
  const TEMAS = {
    "fondo-claro": { r: "claro", a: CARBON, b: OSCURO }, "fondo-oscuro": { r: "oscuro", a: "#FFFFFF", b: CLARO },
    blanco: { r: "blanco", a: "#FFFFFF", b: "#FFFFFF" }, negro: { r: "negro", a: CARBON, b: CARBON }
  };

  function horizontal(t) {
    const r = rino[t.r], alto = 760, rw = r.width * alto / r.height;
    const [c, x] = lienzo(Math.ceil(rw) + 1400, alto + 60);
    x.drawImage(r, 30, 30, rw, alto);
    texto(x, "Disco", rw + 150, 480, 460, t.a, -16);
    texto(x, "STUDIO", rw + 166, 690, 200, t.b, 46);
    return c;
  }
  function apilado(t) {
    const r = rino[t.r], [c, x] = lienzo(2048, 2048), an = 1500, al = r.height * an / r.width;
    x.drawImage(r, 274, 180, an, al);
    texto(x, "Disco", 1024, 180 + al + 380, 420, t.a, -14, "center");
    texto(x, "STUDIO", 1044, 180 + al + 610, 170, t.b, 40, "center");
    return c;
  }
  // rino centrado dentro de un cuadrado; ocupa la fracción pedida del ancho
  function centrado(lado, fondo, r, fraccion) {
    const [c, x] = lienzo(lado, lado);
    if (fondo) { x.fillStyle = fondo; x.fillRect(0, 0, lado, lado); }
    const an = lado * fraccion, al = r.height * an / r.width;
    x.drawImage(r, (lado - an) / 2, (lado - al) / 2, an, al);
    return c;
  }
  function pantalla(w, h) {
    const [c, x] = lienzo(w, h);
    x.fillStyle = CARBON; x.fillRect(0, 0, w, h);
    const r = rino.oscuro, an = Math.min(w, h) * .62, al = r.height * an / r.width, y = h / 2 - al * .72;
    x.drawImage(r, (w - an) / 2, y, an, al);
    texto(x, "Disco Studio", w / 2, y + al + Math.min(w, h) * .16, Math.min(w, h) * .11, CREMA, 0, "center");
    return c;
  }

  const piezas = {};
  for (const [nombre, t] of Object.entries(TEMAS)) {
    piezas[`marca/logo-horizontal-${nombre}.png`] = horizontal(t);
    piezas[`marca/logo-apilado-${nombre}.png`] = apilado(t);
  }
  piezas["marca/icono-app-1024.png"] = centrado(1024, CARBON, rino.oscuro, .82);
  piezas["marca/icono-google-play-512.png"] = centrado(512, CARBON, rino.oscuro, .82);
  piezas["marca/android-adaptable-frente-432.png"] = centrado(432, null, rino.oscuro, .58);   // dentro de la zona segura
  piezas["marca/android-adaptable-fondo-432.png"] = (() => { const [c, x] = lienzo(432, 432); x.fillStyle = CARBON; x.fillRect(0, 0, 432, 432); return c; })();
  piezas["marca/pantalla-inicio-vertical.png"] = pantalla(1080, 1920);
  piezas["marca/pantalla-inicio-horizontal.png"] = pantalla(1920, 1080);
  piezas["assets/img/disco-cara.webp"] = (() => {
    const [c, x] = lienzo(144, 144);
    x.fillStyle = "#FFAE6B"; x.beginPath(); x.arc(72, 72, 72, 0, 7); x.fill(); x.clip();
    x.translate(72, 76); x.scale(72 / 165, 72 / 165); x.translate(-200, -160); window.disco2d(x, {});
    return c;
  })();

  /* ---------- Intro animada: el rino levanta la cabeza, brama y salen las rayitas ---------- */
  const capa = (recorte) => {
    const [c, g] = lienzo(1080, 1080);
    g.save(); g.beginPath(); recorte(g); g.clip("evenodd"); g.drawImage(perfil, 0, 0); g.restore();
    const d = g.getImageData(0, 0, 1080, 1080);
    for (let i = 0; i < d.data.length; i += 4) {
      const dist = Math.abs(d.data[i] - 22) + Math.abs(d.data[i + 1] - 20) + Math.abs(d.data[i + 2] - 18);
      d.data[i + 3] = Math.min(d.data[i + 3], Math.max(0, (dist - 10) * 5));
    }
    g.putImageData(d, 0, 0);
    return c;
  };
  const trazar = (g, p) => { p.forEach(([px, py], i) => g[i ? "lineTo" : "moveTo"](px, py)); g.closePath(); };
  const RAYAS = [750, 200, 170, 160];
  const cuerpo = capa((g) => { g.rect(0, 0, 1080, 1080); trazar(g, [[668, 325], [1000, 325], [1000, 725], [760, 725], [690, 655], [662, 590], [662, 390]]); });
  const cabeza = capa((g) => trazar(g, [[640, 300], [690, 320], [780, 400], [1000, 400], [1000, 710], [760, 710], [690, 650], [640, 600], [610, 560], [610, 370]]));
  const rayas = capa((g) => g.rect(...RAYAS));
  cuerpo.getContext("2d").clearRect(...RAYAS); cabeza.getContext("2d").clearRect(...RAYAS);

  function intro(horizontalmente) {
    const W = horizontalmente ? 1920 : 1080, H = horizontalmente ? 1080 : 1920, m = Math.min(W, H);
    const [c, x] = lienzo(W, H);
    const tramo = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
    const golpe = (t, i, d) => Math.sin(Math.PI * tramo(t, i, i + d));
    const rebote = (p) => { const k = 1.6; return 1 + (k + 1) * Math.pow(p - 1, 3) + k * Math.pow(p - 1, 2); };
    function cuadro(n) {
      const t = n / 30, sale = 1 - tramo(t, 3.6, 4.0);
      x.fillStyle = CARBON; x.fillRect(0, 0, W, H);
      x.globalAlpha = sale;
      const lado = m * .86 * (.7 + .3 * rebote(tramo(t, 0, .7))), k = lado / 1080;
      x.save(); x.globalAlpha *= tramo(t, 0, .35);
      x.translate(W / 2 - lado / 2 - 25 * k, H * .44 - lado / 2); x.scale(k, k);
      x.drawImage(cuerpo, 0, 0);
      const giro = -.17 * golpe(t, 1.1, .45) - .13 * golpe(t, 1.58, .5) + .03 * golpe(t, .9, .2);
      x.save(); x.translate(650, 470); x.rotate(giro); x.drawImage(cabeza, -650, -470); x.restore();
      if (t > 1.25) {
        const s = rebote(tramo(t, 1.25, 1.6)) * (1 + .22 * golpe(t, 1.75, .35));
        x.save(); x.translate(770, 350); x.scale(s, s); x.drawImage(rayas, -770, -350); x.restore();
      }
      x.restore();
      const a = tramo(t, 1.9, 2.4);
      x.save(); x.globalAlpha = a * sale; texto(x, "Disco Studio", W / 2, H * .44 + lado * .36 + (1 - a) * 30, m * .11, CREMA, 0, "center"); x.restore();
      x.globalAlpha = 1;
    }
    return { lienzo: c, cuadro, TOTAL: 120 };
  }
  return { piezas, intro, NARANJA };
};
