// Disco Studio · video "Conoce a Disco" (vertical 1080×1920, 14 s a 30 fps).
// Disco en 2D plano: herramientas/disco_2d.js.
// Se ejecuta en el navegador, en una página del sitio servida localmente:
//   const v = await window.videoDisco();  v.cuadro(n) dibuja el cuadro n en v.lienzo
window.videoDisco = async function () {
  const W = 1080, H = 1920, FPS = 30, TOTAL = 14 * FPS;
  const NARANJA = "#FF6B0A", CARBON = "#161412", CREMA = "#FFF7F0", CLARO = "#FF8124";
  await Promise.all(["500", "700"].map((p) => document.fonts.load(p + " 60px 'Space Grotesk'")));
  const imagen = async (src) => { const i = new Image(); i.src = src; await i.decode(); return i; };

  await new Promise((ok, mal) => {
    const s = document.createElement("script"); s.src = "/herramientas/disco_2d.js?" + Date.now(); s.onload = ok; s.onerror = mal; document.head.appendChild(s);
  });
  await window.disco2d.listo;
  const heroe = await imagen("/assets/img/carrusel-pixel-heroe.svg");
  const marca = await imagen("/redes/perfil-carbon.png");

  // Coordenadas en el cuadro final: la tarjeta del logo ocupa 760 px desde (160, 320)
  const K = 1080 / 760, aImg = ([px, py]) => [(px - 160) * K, (py - 320) * K];
  const CABEZA = [[585, 540], [615, 530], [690, 560], [920, 560], [920, 835], [700, 835], [640, 775], [600, 725], [562, 695], [558, 600]].map(aImg);
  const RAYAS = [...aImg([688, 440]), 140 * K, 120 * K];
  const capa = (recorte) => {
    const c = document.createElement("canvas"); c.width = c.height = 1080;
    const g = c.getContext("2d"); g.save(); g.beginPath(); recorte(g); g.clip("evenodd"); g.drawImage(marca, 0, 0); g.restore();
    const d = g.getImageData(0, 0, 1080, 1080);
    for (let i = 0; i < d.data.length; i += 4) {                 // quitar el fondo carbón
      const dist = Math.abs(d.data[i] - 22) + Math.abs(d.data[i + 1] - 20) + Math.abs(d.data[i + 2] - 18);
      d.data[i + 3] = Math.min(d.data[i + 3], Math.max(0, (dist - 10) * 5));
    }
    g.putImageData(d, 0, 0);
    return c;
  };
  const trazar = (g, puntos) => { puntos.forEach(([px, py], i) => g[i ? "lineTo" : "moveTo"](px, py)); g.closePath(); };
  // el cuerpo conserva una franja bajo el cuello para que no se abra al mover la cabeza
  const cuerpo = capa((g) => { g.rect(0, 0, 1080, 1080); trazar(g, [[622, 525], [930, 430], [930, 850], [700, 850], [640, 780], [612, 722], [612, 590]].map(aImg)); });
  const cabeza = capa((g) => trazar(g, CABEZA));
  const rayas = capa((g) => g.rect(...RAYAS));
  const sinRayas = cuerpo.getContext("2d"); sinRayas.clearRect(...RAYAS);
  cabeza.getContext("2d").clearRect(...RAYAS);

  const lienzo = document.createElement("canvas"); lienzo.width = W; lienzo.height = H;
  const x = lienzo.getContext("2d");

  const lim = (v) => Math.min(1, Math.max(0, v));
  const tramo = (t, a, b) => lim((t - a) / (b - a));
  const suave = (p) => 1 - Math.pow(1 - p, 3);
  const rebote = (p) => { const c = 1.9; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); };

  function fondo(t) {
    x.fillStyle = CARBON; x.fillRect(0, 0, W, H);
    [[540 + Math.sin(t * .7) * 120, 700, 820, .34], [150, 1750 + Math.cos(t * .9) * 60, 620, .22]].forEach(([cx, cy, r, a]) => {
      const g = x.createRadialGradient(cx, cy, 0, cx, cy, r);
      g.addColorStop(0, `rgba(255,107,10,${a})`); g.addColorStop(1, "rgba(255,107,10,0)");
      x.fillStyle = g; x.fillRect(0, 0, W, H);
    });
    for (let i = 0; i < 46; i++) {                       // chispas que suben
      const px = (i * 263) % W, py = H - ((i * 397 + t * (40 + (i % 5) * 18)) % H), r = 2 + (i % 4);
      x.fillStyle = `rgba(255,170,90,${.18 + (i % 3) * .1})`;
      x.beginPath(); x.arc(px, py, r, 0, 7); x.fill();
    }
  }
  function texto(t, y, tam, color, alfa, peso = 700) {
    if (alfa <= 0) return;
    x.save(); x.globalAlpha = alfa; x.fillStyle = color; x.textAlign = "center"; x.textBaseline = "middle";
    x.font = `${peso} ${tam}px 'Space Grotesk'`; x.fillText(t, W / 2, y + (1 - alfa) * 40); x.restore();
  }
  function pose(t) {
    const onda = (ini, fin) => tramo(t, ini, ini + .25) * (1 - tramo(t, fin - .25, fin));
    const golpe = (ini, dur) => Math.sin(Math.PI * tramo(t, ini, ini + dur));
    const saluda = onda(2.9, 5.2) + onda(7.6, 9.4);
    const mira = tramo(t, 5.6, 6.0) * (1 - tramo(t, 7.0, 7.4));
    return {
      brazo: .12 + saluda * Math.sin(t * 11) * .22 + (1 - Math.min(1, saluda)) * .18,
      cabeza: Math.sin(t * 1.9) * .035 + onda(3.3, 4.9) * .07,
      parpadeo: Math.max(golpe(3.15, .18), golpe(4.7, .18), golpe(6.6, .18), golpe(8.5, .18)),
      boca: t > 3.4 && t < 4.6 ? Math.abs(Math.sin((t - 3.4) * 9)) : onda(2.75, 3.3),
      miraX: Math.sin(t * 2.2) * 5 * mira, miraY: 6 * mira,
      orejas: (golpe(3.9, .3) + golpe(8.0, .3)) * .2
    };
  }
  function disco(t, cx, cy, lado) {          // (200, 236) es el centro del personaje en su espacio 400×450
    const k = lado / 520, piso = cy + (430 - 236) * k;
    x.save(); x.translate(cx, piso); x.scale(1, .18);
    const sombra = x.createRadialGradient(0, 0, 0, 0, 0, lado * .38);
    sombra.addColorStop(0, "rgba(0,0,0,.55)"); sombra.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = sombra; x.beginPath(); x.arc(0, 0, lado * .38, 0, 7); x.fill(); x.restore();
    const halo = x.createRadialGradient(cx, cy, 0, cx, cy, lado * .6);
    halo.addColorStop(0, "rgba(255,129,36,.35)"); halo.addColorStop(1, "rgba(255,129,36,0)");
    x.fillStyle = halo; x.fillRect(cx - lado * .6, cy - lado * .6, lado * 1.2, lado * 1.2);
    const estira = Math.sin(tramo(t, 2.35, 3.35) * Math.PI * 3) * .09 * (1 - tramo(t, 2.35, 3.35)) + Math.sin(t * 3.4) * .012;
    x.save(); x.translate(cx, piso); x.scale(k * (1 - estira), k * (1 + estira)); x.translate(-200, -430);
    window.disco2d(x, pose(t));
    x.restore();
  }
  function posBola(t) {                      // recorrido en espiral que se acelera
    const p = tramo(t, .35, 1.7), ang = p * p * Math.PI * 7 - Math.PI / 2, r = 330 * Math.sin(Math.PI * Math.min(1, p * 1.0)) * (1 - p * .25);
    return [W / 2 + Math.cos(ang) * r, 900 + Math.sin(ang) * r, ang];
  }
  function bola(cx, cy, r, alfa) {
    x.save(); x.globalAlpha = alfa; x.shadowColor = "rgba(255,129,36,.95)"; x.shadowBlur = r * 1.1;
    const g = x.createRadialGradient(cx - r * .35, cy - r * .4, r * .1, cx, cy, r);
    g.addColorStop(0, "#FFD9B8"); g.addColorStop(.4, CLARO); g.addColorStop(1, NARANJA);
    x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.restore();
  }
  function transicion(t) {
    if (t < 2.0) {
      for (let i = 16; i > 0; i--) {         // estela
        const tt = t - i * .018;
        if (tt > .35) { const [px, py] = posBola(tt); bola(px, py, 70 * (1 - i / 19), .5 * (1 - i / 17)); }
      }
      const [px, py] = posBola(t), late = 1 + Math.sin(tramo(t, 1.7, 2.0) * Math.PI) * .45;
      const r = 72 * rebote(tramo(t, 0, .35)) * (1 + tramo(t, .35, 1.7) * .4) * late;
      bola(px, py, Math.max(1, r), 1);
      x.save(); x.translate(px, py); x.rotate(t * t * 6); x.strokeStyle = CREMA; x.lineWidth = 7; x.lineCap = "round";
      [0, Math.PI].forEach((a) => { x.beginPath(); x.arc(0, 0, r + 26, a, a + 1.3); x.stroke(); });
      x.restore();
    } else if (t < 2.35) {
      const p = Math.pow(tramo(t, 2.0, 2.35), 2.2);
      x.fillStyle = NARANJA; x.beginPath(); x.arc(W / 2, 900, 100 + p * 1500, 0, 7); x.fill();
    } else if (t < 2.85) {                   // se abre un círculo que descubre a Disco
      const r = suave(tramo(t, 2.35, 2.85)) * 1500;
      x.fillStyle = NARANJA; x.beginPath(); x.rect(0, 0, W, H); x.arc(W / 2, 900, r, 0, Math.PI * 2, true); x.fill();
      x.strokeStyle = CREMA; x.lineWidth = 14; x.beginPath(); x.arc(W / 2, 900, r, 0, 7); x.stroke();
    }
  }
  function tarjeta(t, i, titulo, dibujar) {
    const ini = 5.5 + i * .45;
    const entra = suave(tramo(t, ini, ini + .6)), sale = tramo(t, 9.5, 9.9);
    if (!entra) return;
    const ancho = 300, alto = 370, cx = 190 + i * 350 + (1 - entra) * 1100, cy = 1340 + Math.sin(t * 2.4 + i * 1.7) * 12;
    x.save(); x.globalAlpha = 1 - sale; x.translate(cx, cy);
    x.fillStyle = "rgba(46,40,37,.95)"; x.strokeStyle = "rgba(255,129,36,.55)"; x.lineWidth = 3;
    x.beginPath(); x.roundRect(-ancho / 2, -alto / 2, ancho, alto, 44); x.fill(); x.stroke();
    dibujar();
    x.fillStyle = CREMA; x.textAlign = "center"; x.textBaseline = "middle"; x.font = "700 44px 'Space Grotesk'";
    x.fillText(titulo, 0, 128);
    x.restore();
  }
  function encajar(img, lado, cy) {
    const k = lado / Math.max(img.naturalWidth, img.naturalHeight), w = img.naturalWidth * k, h = img.naturalHeight * k;
    x.drawImage(img, -w / 2, cy - h / 2, w, h);
  }
  function cubo(t) {                                     // cubo 3D girando
    const a = t * 1.5, b = .55;
    const v = [];
    for (let i = 0; i < 8; i++) {
      const px = i & 1 ? 1 : -1, py = i & 2 ? 1 : -1, pz = i & 4 ? 1 : -1;
      const rx = px * Math.cos(a) + pz * Math.sin(a), rz = -px * Math.sin(a) + pz * Math.cos(a);
      v.push([rx * 68, (py * Math.cos(b) - rz * Math.sin(b)) * 68 - 45, py * Math.sin(b) + rz * Math.cos(b)]);
    }
    const caras = [[0, 1, 3, 2, "#FF8124"], [4, 6, 7, 5, "#FF8124"], [0, 4, 5, 1, "#FFC499"], [2, 3, 7, 6, "#B34700"], [0, 2, 6, 4, "#FF6B0A"], [1, 5, 7, 3, "#FF6B0A"]];
    caras.map((f) => ({ f, z: f.slice(0, 4).reduce((s, i) => s + v[i][2], 0) })).sort((p, q) => p.z - q.z).forEach(({ f }) => {
      x.beginPath(); f.slice(0, 4).forEach((i, k) => x[k ? "lineTo" : "moveTo"](v[i][0], v[i][1])); x.closePath();
      x.fillStyle = f[4]; x.fill(); x.strokeStyle = CREMA; x.lineWidth = 4; x.lineJoin = "round"; x.stroke();
    });
  }
  function bombillo(t) {
    x.save(); x.translate(0, -50);
    x.strokeStyle = CLARO; x.lineWidth = 9; x.lineCap = "round";
    for (let i = 0; i < 7; i++) {
      const a = Math.PI + i * Math.PI / 6, r = 92 + Math.sin(t * 6) * 6;
      x.beginPath(); x.moveTo(Math.cos(a) * r, Math.sin(a) * r - 10); x.lineTo(Math.cos(a) * (r + 26), Math.sin(a) * (r + 26) - 10); x.stroke();
    }
    x.fillStyle = NARANJA; x.beginPath(); x.arc(0, -10, 62, 0, 7); x.fill();
    x.fillStyle = CREMA; x.beginPath(); x.roundRect(-32, 46, 64, 50, 12); x.fill();
    x.strokeStyle = CARBON; x.lineWidth = 6;
    [62, 78].forEach((y) => { x.beginPath(); x.moveTo(-32, y); x.lineTo(32, y); x.stroke(); });
    x.restore();
  }

  function logoVivo(t, lado) {                   // levanta la cabeza, "brama" y salen las rayitas
    const x0 = W / 2 - lado / 2, y0 = 700 - lado / 2, k = lado / 1080;
    const golpe = (ini, dur) => Math.sin(Math.PI * tramo(t, ini, ini + dur));
    const giro = -.17 * golpe(10.9, .45) - .13 * golpe(11.38, .5) + .03 * golpe(10.7, .2);
    x.save(); x.translate(x0, y0); x.scale(k, k);
    x.fillStyle = CARBON; x.fillRect(0, 0, 1080, 1080);
    x.drawImage(cuerpo, 0, 0);
    const [px, py] = aImg([598, 655]);           // el cuello
    x.save(); x.translate(px, py); x.rotate(giro); x.drawImage(cabeza, -px, -py); x.restore();
    const sale = rebote(tramo(t, 11.05, 11.4));
    if (t > 11.05) {
      const pulso = sale * (1 + .22 * golpe(11.55, .35));
      const [bx, by] = aImg([712, 562]);         // nacen junto a la cabeza
      x.save(); x.translate(bx, by); x.scale(pulso, pulso); x.drawImage(rayas, -bx, -by); x.restore();
    }
    x.restore();
  }
  function cuadro(n) {
    const t = n / FPS;
    fondo(t);
    const fin = tramo(t, 9.7, 10.1);

    if (fin < 1) {
      x.save(); x.globalAlpha = 1 - fin;
      const mover = suave(tramo(t, 5.0, 5.7));
      const lado = (1120 - 330 * mover) * (.55 + .45 * rebote(tramo(t, 2.35, 3.0)));
      if (t >= 2.3) disco(t, W / 2, 920 - 140 * mover + Math.sin(t * 2.4) * 9, lado);

      texto("¡Hola!", 300, 160, CLARO, suave(tramo(t, 2.8, 3.2)) * (1 - tramo(t, 4.9, 5.3)));
      texto("Soy Disco", 1540, 128, CREMA, suave(tramo(t, 3.4, 3.9)) * (1 - tramo(t, 4.9, 5.3)));
      const pregunta = suave(tramo(t, 7.0, 7.5)) * (1 - fin);
      texto("¿Qué quieres", 250, 104, CREMA, pregunta);
      texto("crear?", 375, 124, CLARO, pregunta);
      texto("Unity · Unreal · Blender", 1650, 64, CREMA, pregunta);

      tarjeta(t, 0, "Sprites", () => { x.imageSmoothingEnabled = false; encajar(heroe, 180, -45); x.imageSmoothingEnabled = true; });
      tarjeta(t, 1, "Modelos 3D", () => cubo(t));
      tarjeta(t, 2, "Ideas", () => bombillo(t));
      x.restore();
    }

    transicion(t);

    if (fin > 0) {                                        // cierre con la marca
      const p = rebote(tramo(t, 10.0, 10.7));
      x.save(); x.globalAlpha = fin;
      const lado = 760 * (.7 + .3 * p);
      x.beginPath(); x.roundRect(W / 2 - lado / 2, 700 - lado / 2, lado, lado, lado * .22); x.clip();
      logoVivo(t, lado);
      x.restore();
      texto("Disco Studio", 1180, 132, CREMA, suave(tramo(t, 10.3, 10.8)));
      texto("Videojuegos 2D y 3D", 1320, 64, CLARO, suave(tramo(t, 10.6, 11.1)), 500);
      texto("Unity · Unreal · Blender", 1430, 50, CREMA, suave(tramo(t, 10.9, 11.4)), 500);
    }
  }
  return { lienzo, cuadro, FPS, TOTAL };
};
