// Disco Studio · video 2: una asesoría de ejemplo y un paseo por los cursos (1080×1920, 32 s a 30 fps).
// Se ejecuta en el navegador, en una página del sitio servida localmente:
//   const v = await window.videoAsesoria();  v.cuadro(n) dibuja el cuadro n en v.lienzo
window.videoAsesoria = async function () {
  const W = 1080, H = 1920, FPS = 30, TOTAL = 32 * FPS;
  const NARANJA = "#FF6B0A", CLARO = "#FF8124", DURAZNO = "#FFC499", CARBON = "#161412", GRIS = "#2E2825", CREMA = "#FFF7F0";
  await Promise.all(["500", "700"].map((p) => document.fonts.load(p + " 60px 'Space Grotesk'")));
  await new Promise((ok, mal) => {
    const s = document.createElement("script"); s.src = "/herramientas/disco_2d.js?" + Date.now(); s.onload = ok; s.onerror = mal; document.head.appendChild(s);
  });
  await new Promise((ok, mal) => {
    const s = document.createElement("script"); s.src = "/js/analisis-sprite.js?" + Date.now(); s.onload = ok; s.onerror = mal; document.head.appendChild(s);
  });
  const imagen = async (src) => { const i = new Image(); i.src = src; await i.decode(); return i; };
  await window.disco2d.listo;
  const marca = await imagen("/redes/perfil-instagram.png");
  const nivel = {};
  for (const curso of ["2d", "3d"]) for (let n = 1; n <= 7; n++) nivel[curso + n] = await imagen(`/assets/img/nivel-${curso}-${n}.webp`);

  const lienzo = document.createElement("canvas"); lienzo.width = W; lienzo.height = H;
  const x = lienzo.getContext("2d");
  const lim = (v) => Math.min(1, Math.max(0, v));
  const tramo = (t, a, b) => lim((t - a) / (b - a));
  const suave = (p) => 1 - Math.pow(1 - p, 3);
  const rebote = (p) => { const c = 1.6; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); };
  const golpe = (t, ini, dur) => Math.sin(Math.PI * tramo(t, ini, ini + dur));

  const fuente = (tam, peso = 700) => { x.font = `${peso} ${tam}px 'Space Grotesk'`; };
  function escribir(s, px, py, tam, color, { peso = 700, alinear = "center", alfa = 1 } = {}) {
    if (alfa <= 0) return;
    x.save(); x.globalAlpha *= alfa; x.fillStyle = color; x.textAlign = alinear; x.textBaseline = "middle"; fuente(tam, peso); x.fillText(s, px, py); x.restore();
  }
  function caja(px, py, w, h, r, color, borde) {
    x.fillStyle = color; x.beginPath(); x.roundRect(px, py, w, h, r); x.fill();
    if (borde) { x.strokeStyle = borde; x.lineWidth = 2.5; x.stroke(); }
  }
  // aparece subiendo un poco
  function entrar(t, ini, dibujar, dur = .4) {
    const p = suave(tramo(t, ini, ini + dur));
    if (!p) return;
    x.save(); x.globalAlpha *= p; x.translate(0, (1 - p) * 46); dibujar(); x.restore();
  }

  function fondo(t) {
    x.fillStyle = CARBON; x.fillRect(0, 0, W, H);
    [[540 + Math.sin(t * .5) * 160, 520, 900, .26], [120, 1700, 700, .18]].forEach(([cx, cy, r, a]) => {
      const g = x.createRadialGradient(cx, cy, 0, cx, cy, r);
      g.addColorStop(0, `rgba(255,107,10,${a})`); g.addColorStop(1, "rgba(255,107,10,0)");
      x.fillStyle = g; x.fillRect(0, 0, W, H);
    });
  }

  /* ---------- El personaje de ejemplo, píxel a píxel ---------- */
  const TORSO = [
    "....HHHHHH....", "...HHHHHHHH...", "..HHHHHHHHHH..", "..HHSSSSSSHH..", "..HSSSSSSSSH..", "..SSESSSSESS..", "..SSESSSSESS..",
    "...SSSSSSSS...", "....RRRRRR....", "...TTRRTTTT...", "..TTTTRTTTTT..", ".STTTTTTTTTTS.", ".S.TTTTTTTT.S.", "...BBBBBBBB..."];
  const QUIETO = ["...PPP..PPP...", "...PPP..PPP...", "...PPP..PPP...", "..ZZZZ..ZZZZ.."];
  const APAGADO = { H: "#7d5a48", S: "#b3917a", E: "#755443", R: "#9a6a54", T: "#8f6c58", B: "#7a5a4a", P: "#735548", Z: "#684d41" };
  // el personaje a su tamaño real (un píxel por casilla): lo que recibe el Taller
  const ejemplo = (() => {
    const m = TORSO.concat(QUIETO), c = document.createElement("canvas"); c.width = 14; c.height = m.length;
    const g = c.getContext("2d");
    m.forEach((fila, j) => [...fila].forEach((k, i) => { if (k !== ".") { g.fillStyle = APAGADO[k]; g.fillRect(i, j, 1, 1); } }));
    return c;
  })();
  const REVISION = window.analizarSprite(ejemplo), MEJORADO = window.mejorarSprite(ejemplo);
  // mejorado: false = como lo envió la persona; true = la vista "Ver cómo quedaría"
  function sprite(cx, base, p, mejorado, rebote2 = 0) {
    const img = mejorado ? MEJORADO : ejemplo;
    x.imageSmoothingEnabled = false;
    x.drawImage(img, Math.round(cx - img.width * p / 2), Math.round(base - img.height * p + (mejorado ? p : 0) - rebote2), img.width * p, img.height * p);
    x.imageSmoothingEnabled = true;
  }
  /* escenario de plataformas en tonos parecidos a los del personaje sin mejorar */
  function escenario(px, py, w, h, t, r = 36) {
    x.save(); x.beginPath(); x.roundRect(px, py, w, h, r); x.clip();
    const g = x.createLinearGradient(0, py, 0, py + h);
    g.addColorStop(0, "#6b4a3c"); g.addColorStop(1, "#9c7460");
    x.fillStyle = g; x.fillRect(px, py, w, h);
    [[.35, "#80604f", 18, 190], [.7, "#735345", 34, 120]].forEach(([frac, color, vel, alto]) => {
      x.fillStyle = color;
      for (let i = -1; i < 7; i++) {
        const bx = px + i * 260 - ((t * vel) % 260), h2 = alto * (.75 + .25 * ((i + 9) % 3) / 2);
        x.beginPath(); x.ellipse(bx + 130, py + h - 70, 190, h2 * frac * 2, 0, 0, Math.PI * 2); x.fill();
      }
    });
    for (let i = -1; i < 20; i++) {
      const bx = px + i * 72 - ((t * 120) % 72);
      x.fillStyle = "#4a342a"; x.fillRect(bx, py + h - 72, 72, 72);
      x.fillStyle = "#8d6a55"; x.fillRect(bx + 3, py + h - 72, 66, 16);
    }
    x.restore();
  }

  function cabezaDisco(cx, cy, r) {
    x.save(); x.fillStyle = "#FFAE6B"; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.clip();
    x.translate(cx, cy + r * .06); const k = r / 165; x.scale(k, k); x.translate(-200, -160); window.disco2d(x, {}); x.restore();
    x.strokeStyle = CLARO; x.lineWidth = 3; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke();
  }

  /* ---------- 1. Gancho ---------- */
  function gancho(t) {
    entrar(t, .1, () => { escribir("¿Tu personaje", W / 2, 370, 104, CREMA); escribir("se pierde en el juego?", W / 2, 492, 80, CLARO); });
    entrar(t, .5, () => {
      escenario(110, 640, 860, 780, t);
      sprite(W / 2, 1348, 27, false);
      const d = Math.sin(t * 6) * 8;
      escribir("?", 260, 830 + d, 150, CREMA, { alfa: golpe(t, .9, 2.4) });
      escribir("?", 830, 900 - d, 110, CREMA, { alfa: golpe(t, 1.2, 2.1) });
    });
    entrar(t, 1.5, () => escribir("Pídele una mirada a Disco", W / 2, 1530, 56, DURAZNO, { peso: 500 }));
  }

  /* ---------- 2. La asesoría ---------- */
  const MENSAJE = ["Hice este personaje para mi juego", "en Unity, pero se pierde con el", "fondo. ¿Qué puedo mejorar?"];
  function miniatura(px, py, lado, t) {
    escenario(px, py, lado, lado, 0, 22);
    sprite(px + lado / 2, py + lado - 22, lado / 22, false);
    const p = tramo(t, 9.0, 10.3);
    if (p > 0 && p < 1) {                                   // barrido de análisis
      const y = py + (1 - Math.abs(1 - 2 * p)) * lado;
      x.fillStyle = "rgba(255,129,36,.28)"; x.fillRect(px, py, lado, y - py);
      x.fillStyle = CREMA; x.fillRect(px - 8, y - 3, lado + 16, 6);
    }
  }
  function chat(t) {
    const z = suave(tramo(t, 10.8, 11.6));                 // acercamiento para leer la respuesta
    x.translate(540, 1240 - 170 * z); x.scale(1 + .15 * z, 1 + .15 * z); x.translate(-540, -1240);
    caja(40, 180, 1000, 1500, 56, "#1F1B18", "rgba(255,129,36,.35)");
    cabezaDisco(135, 282, 56);
    escribir("Taller de Disco", 218, 262, 46, CREMA, { alinear: "left" });
    escribir("Asesoría de sprites y modelos", 218, 312, 30, DURAZNO, { peso: 500, alinear: "left" });
    x.fillStyle = "rgba(255,247,240,.12)"; x.fillRect(40, 362, 1000, 2);

    entrar(t, 3.5, () => { caja(80, 392, 600, 92, 34, GRIS); escribir("¡Hola! ¿En qué te ayudo?", 116, 439, 38, CREMA, { peso: 500, alinear: "left" }); });

    // lo que la persona escribe antes de enviar (el botón de la respuesta lo cubre al final)
    const enviado = t >= 7.2, letras = Math.floor(tramo(t, 4.6, 6.7) * MENSAJE.join(" ").length);
    caja(80, 1550, 920, 100, 50, GRIS, "rgba(255,129,36,.3)");
    if (!enviado && letras > 0) {
      const s = MENSAJE.join(" ").slice(0, letras);
      fuente(34, 500);
      let visible = s; while (x.measureText(visible).width > 640) visible = visible.slice(1);
      escribir(visible, 205, 1601, 34, CREMA, { peso: 500, alinear: "left" });
    } else escribir("Escribe tu duda…", 205, 1601, 34, "#A39A93", { peso: 500, alinear: "left" });
    if (!enviado && t > 4.2) { caja(100, 1562, 76, 76, 18, "#000"); escenario(104, 1566, 68, 68, 0, 14); sprite(138, 1630, 3, false); }
    else { escribir("+", 138, 1598, 60, CLARO, { peso: 500 }); }
    const pulso = 1 + .25 * golpe(t, 6.9, .35);
    x.fillStyle = NARANJA; x.beginPath(); x.arc(945, 1600, 38 * pulso, 0, 7); x.fill();
    x.strokeStyle = CARBON; x.lineWidth = 7; x.lineCap = "round"; x.lineJoin = "round";
    x.beginPath(); x.moveTo(945, 1618); x.lineTo(945, 1584); x.moveTo(930, 1598); x.lineTo(945, 1583); x.lineTo(960, 1598); x.stroke();

    entrar(t, 7.2, () => {
      caja(230, 510, 770, 420, 40, "#7A3306");
      miniatura(480, 534, 270, t);
      MENSAJE.forEach((l, i) => escribir(l, 270, 832 + i * 40, 33, CREMA, { peso: 500, alinear: "left" }));
    });

    if (t > 8.2 && t < 10.4) entrar(t, 8.2, () => {          // Disco analizando
      caja(80, 960, 560, 96, 36, GRIS);
      escribir("Analizando tu sprite", 116, 1009, 36, DURAZNO, { peso: 500, alinear: "left" });
      for (let i = 0; i < 3; i++) { x.fillStyle = CLARO; x.beginPath(); x.arc(520 + i * 34, 1012 - Math.max(0, Math.sin(t * 7 - i)) * 14, 9, 0, 7); x.fill(); }
    });
    if (t >= 10.4) entrar(t, 10.4, () => {
      caja(80, 955, 920, 570, 40, GRIS);
      escribir("Lo que ya funciona", 120, 1004, 34, DURAZNO, { alinear: "left" });
      escribir(REVISION.bien.join(" "), 120, 1048, 32, CREMA, { peso: 500, alinear: "left" });
      escribir("Para que resalte", 120, 1112, 34, CLARO, { alinear: "left" });
      REVISION.mejoras.forEach(([titulo, detalle], i) => entrar(t, 11.5 + i * 1.3, () => {
        const y = 1170 + i * 90;
        x.fillStyle = NARANJA; x.beginPath(); x.arc(143, y + 16, 24, 0, 7); x.fill();
        escribir(String(i + 1), 143, y + 18, 30, CARBON);
        escribir(titulo, 188, y, 34, CREMA, { alinear: "left" });
        escribir(detalle, 188, y + 40, 29, "#CFC5BD", { peso: 500, alinear: "left" });
      }));
      entrar(t, 15.6, () => {
        caja(110, 1430, 860, 74, 24, CARBON, "rgba(255,129,36,.5)");
        escribir(REVISION.unity, W / 2, 1468, 31, DURAZNO, { peso: 500 });
      });
    });
    boton(t);
  }

  function boton(t) {                                    // la persona toca "Ver cómo quedaría"
    entrar(t, 16.3, () => {
      const k = 1 - .07 * golpe(t, 17.2, .35);
      x.save(); x.translate(540, 1600); x.scale(k, k);
      caja(-230, -38, 460, 76, 38, NARANJA); escribir("Ver cómo quedaría", 0, 3, 36, CARBON);
      x.restore();
      if (t > 17.15) { x.strokeStyle = `rgba(255,247,240,${1 - tramo(t, 17.15, 17.8)})`; x.lineWidth = 6; x.beginPath(); x.arc(650, 1612, 20 + tramo(t, 17.15, 17.8) * 70, 0, 7); x.stroke(); }
    });
  }

  /* ---------- 3. Antes y después ---------- */
  function cambio(t) {
    entrar(t, 18.1, () => { escribir("Así cambia", W / 2, 330, 112, CREMA); });
    entrar(t, 18.3, () => {
      escenario(110, 450, 860, 520, 0);
      sprite(W / 2, 898, 19, false);
      caja(140, 480, 200, 76, 38, CARBON); escribir("Antes", 240, 520, 40, DURAZNO);
    });
    entrar(t, 19.1, () => {
      escenario(110, 1010, 860, 520, t);
      sprite(W / 2, 1458, 19, true, Math.floor(t * 6) % 2 ? 19 : 0);
      caja(140, 1040, 240, 76, 38, NARANJA); escribir("Después", 260, 1080, 40, CARBON);
    });
    entrar(t, 20.0, () => escribir("Mismo personaje, mejor leído", W / 2, 1620, 50, CLARO, { peso: 500 }));
  }

  /* ---------- 4. Paseo por los cursos ---------- */
  const CURSOS = [
    { id: "2d", titulo: "Videojuegos 2D", sub: "con Unity", temas: [[1, "Escenas"], [3, "Menús e interfaz"], [4, "Tilemaps"], [5, "Físicas"], [6, "Animaciones"], [7, "Enemigos"]] },
    { id: "3d", titulo: "Videojuegos 3D", sub: "con Blender + Unity", temas: [[2, "Modelado"], [3, "Materiales"], [4, "Físicas 3D"], [5, "Cámara"], [6, "Animación 3D"], [7, "Proyecto final"]] }
  ];
  function curso(t, c, ini, fin) {
    if (t < ini || t >= fin) return;
    const sale = tramo(t, fin - .25, fin);
    x.save(); x.globalAlpha = 1 - sale; x.translate(-sale * 90, 0);
    entrar(t, ini, () => {
      escribir("¿Quieres aprenderlo?", W / 2, 215, 42, DURAZNO, { peso: 500 });
      escribir(c.titulo, W / 2, 312, 96, CREMA);
      escribir(c.sub, W / 2, 402, 56, CLARO);
    });
    c.temas.forEach(([n, nombre], i) => entrar(t, ini + .3 + i * .2, () => {
      const px = 80 + (i % 2) * 470, py = 480 + Math.floor(i / 2) * 390;
      caja(px, py, 450, 366, 40, CREMA);
      x.drawImage(nivel[c.id + n], px + 15, py + 8 + Math.sin(t * 2.6 + i) * 6, 420, 262);
      caja(px + 14, py + 272, 422, 80, 28, CARBON);
      escribir(nombre, px + 225, py + 314, 38, CREMA);
    }));
    x.restore();
  }

  /* ---------- 5. Cierre con el logo ---------- */
  const capa = (recorte) => {
    const c = document.createElement("canvas"); c.width = c.height = 1080;
    const g = c.getContext("2d"); g.save(); g.beginPath(); recorte(g); g.clip("evenodd"); g.drawImage(marca, 0, 0); g.restore();
    const d = g.getImageData(0, 0, 1080, 1080);
    for (let i = 0; i < d.data.length; i += 4) {
      const dist = Math.abs(d.data[i] - 22) + Math.abs(d.data[i + 1] - 20) + Math.abs(d.data[i + 2] - 18);
      d.data[i + 3] = Math.min(d.data[i + 3], Math.max(0, (dist - 10) * 5));
    }
    g.putImageData(d, 0, 0);
    return c;
  };
  const trazar = (g, puntos) => { puntos.forEach(([px, py], i) => g[i ? "lineTo" : "moveTo"](px, py)); g.closePath(); };
  // coordenadas sobre perfil-instagram.png
  const CABEZA = [[640, 300], [690, 320], [780, 400], [1000, 400], [1000, 710], [760, 710], [690, 650], [640, 600], [610, 560], [610, 370]];
  const RAYAS = [750, 200, 170, 160];
  const cuerpo = capa((g) => { g.rect(0, 0, 1080, 1080); trazar(g, [[668, 325], [1000, 325], [1000, 725], [760, 725], [690, 655], [662, 590], [662, 390]]); });
  const cabeza = capa((g) => trazar(g, CABEZA));
  const rayas = capa((g) => g.rect(...RAYAS));
  cuerpo.getContext("2d").clearRect(...RAYAS); cabeza.getContext("2d").clearRect(...RAYAS);

  function cierre(t) {
    const p = rebote(tramo(t, 28.0, 28.7)), lado = 760 * (.7 + .3 * p), k = lado / 1080;
    x.save(); x.beginPath(); x.roundRect(W / 2 - lado / 2, 700 - lado / 2, lado, lado, lado * .22); x.clip();
    x.translate(W / 2 - lado / 2, 700 - lado / 2); x.scale(k, k);
    x.fillStyle = CARBON; x.fillRect(0, 0, 1080, 1080);
    x.drawImage(cuerpo, 0, 0);
    const giro = -.17 * golpe(t, 29.2, .45) - .13 * golpe(t, 29.68, .5) + .03 * golpe(t, 29.0, .2);
    x.save(); x.translate(650, 470); x.rotate(giro); x.drawImage(cabeza, -650, -470); x.restore();
    if (t > 29.35) {
      const s = rebote(tramo(t, 29.35, 29.7)) * (1 + .22 * golpe(t, 29.85, .35));
      x.save(); x.translate(770, 350); x.scale(s, s); x.drawImage(rayas, -770, -350); x.restore();
    }
    x.restore();
    entrar(t, 28.4, () => escribir("Disco Studio", W / 2, 1180, 132, CREMA));
    entrar(t, 28.7, () => escribir("¿Qué quieres crear?", W / 2, 1320, 68, CLARO, { peso: 500 }));
  }

  // cada escena entra y sale con un fundido corto
  function escena(t, ini, fin, dibujar) {
    if (t < ini || t >= fin) return;
    x.save(); x.globalAlpha = Math.min(tramo(t, ini, ini + .25), 1 - tramo(t, fin - .25, fin)); dibujar(); x.restore();
  }
  function cuadro(n) {
    const t = n / FPS;
    fondo(t);
    if (t < 3.1) { x.save(); x.globalAlpha = 1 - tramo(t, 2.85, 3.1); gancho(t); x.restore(); }
    escena(t, 3.1, 18.0, () => chat(t));
    escena(t, 18.0, 22.0, () => cambio(t));
    if (t >= 22.0 && t < 28.0) { curso(t, CURSOS[0], 22.0, 25.0); curso(t, CURSOS[1], 25.0, 28.0); }
    if (t >= 28.0) cierre(t);
    if (t >= 3.1 && t < 22.0) escribir("Ejemplo ilustrativo", W / 2, 1722, 28, "#8E857E", { peso: 500 });
  }
  return { lienzo, cuadro, FPS, TOTAL };
};
