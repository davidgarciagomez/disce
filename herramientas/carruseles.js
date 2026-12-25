// Disco Studio · carruseles de 1080×1350 para Instagram.
// Se ejecuta en una página de Disco Studio servida localmente:
// window.carruselesDisco() devuelve { "nombre-1": Blob JPG, ... }. Los textos están en CARRUSELES.
window.carruselesDisco = async function () {
  const NAR = "#FF8124", CLARO = "#FFC499", CREMA = "#FFF7F0", CARBON = "#161412", GRIS = "#2E2825";
  const CARRUSELES = [
    { nombre: "1-cosas-que-dejo", etiqueta: "BLENDER Y UNITY",
      portada: ["Cosas que", "dejo en 2026", "haciendo mi juego"],
      laminas: [
        { t: ["Exportar sin", "aplicar la escala"], d: "Tu modelo llega gigante, diminuto o torcido a Unity.", c: "En Blender: Ctrl + A y aplica rotación y escala antes de exportar." },
        { t: ["Dejar todo como", "“Cube.001”"], d: "A la semana nadie sabe cuál es la puerta y cuál la mesa.", c: "Nombra cada objeto apenas lo creas." },
        { t: ["Mezclar tamaños", "de píxel"], d: "Un personaje se ve fino y el piso se ve grueso.", c: "Usa el mismo Pixels Per Unit en todos tus sprites." },
        { t: ["Empezar por un", "juego enorme"], d: "Meses de trabajo y nada que se pueda jugar.", c: "Haz primero uno pequeño y termínalo." }
      ] },
    { nombre: "2-pixel-art-nitido", etiqueta: "UNITY 2D",
      portada: ["¿Tu pixel art", "se ve borroso", "en Unity?"],
      laminas: [
        { t: ["Antes y después"], comparar: true, c: "Es el mismo sprite. Cambian los ajustes de importación." },
        { t: ["Filter Mode:", "Point"], d: "Unity suaviza las imágenes por defecto y eso emborrona los píxeles.", c: "Selecciona el sprite → Filter Mode → Point (no filter)." },
        { t: ["Compression:", "None"], d: "La compresión cambia colores y deja manchas en los bordes.", c: "En los ajustes del sprite → Compression → None → Apply." },
        { t: ["El mismo", "Pixels Per Unit"], d: "Así todos tus píxeles miden igual dentro del juego.", c: "Elige un valor, por ejemplo 16 o 32, y úsalo siempre." }
      ] },
    { nombre: "3-global-game-jam", etiqueta: "GLOBAL GAME JAM 2027",
      portada: ["Haz un juego", "en pocos días", "del 25 al 31 de enero"],
      laminas: [
        { t: ["¿Qué es", "una game jam?"], d: "Un encuentro para crear un juego en poco tiempo, sobre un tema que se revela al empezar.", c: "Se puede ir solo o en equipo." },
        { t: ["La fecha"], grande: "25 – 31", d: "de enero de 2027. Cada sede define sus días y horarios.", c: "Confirma los de tu sede antes de inscribirte." },
        { t: ["Cómo encontrar", "una sede"], d: "Entra a globalgamejam.org y busca las sedes por país o ciudad.", c: "Disco Studio no organiza el evento ni es aliado." },
        { t: ["Tres consejos"], lista: ["Elige una idea pequeña.", "Prueba el juego pronto.", "Termina, aunque sea sencillo."], c: "¿Te animas? Etiqueta a tu equipo." }
      ] }
  ];

  // Sprite propio de 12×14 píxeles para el antes y después
  const MAPA = ["....kkkk....", "...kooook...", "..koooooook.", "..kosssssok.", "..ksksssksk.", "..ksssssssk.", "...kssssk...",
    "..kkbbbbkk..", ".kbbbbbbbbk.", ".kskbbbbksk.", "..kkbbbbkk..", "...kppppk...", "...kpk.kpk..", "..kkk..kkk.."];
  const COLOR = { k: "#1B1210", o: "#FF6B0A", s: "#FFC499", b: "#FFF7F0", p: "#B34700" };

  const cargar = async (src) => { const i = new Image(); i.src = "/" + src; await i.decode(); return i; };
  await Promise.all(["500", "700"].map((p) => document.fonts.load(p + " 40px 'Space Grotesk'")));
  await import("/herramientas/disco_2d.js?t=" + Date.now());
  await window.disco2d.listo;
  const logo = await cargar("assets/img/logo-disco-oscuro.webp");
  const F = (peso, px) => `${peso} ${px}px 'Space Grotesk'`;

  function lienzo(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; }

  function fondo(x) {
    const g = x.createLinearGradient(0, 0, 1080, 1350);
    g.addColorStop(0, CARBON); g.addColorStop(1, GRIS);
    x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
    const r = x.createRadialGradient(920, 180, 20, 920, 180, 700);
    r.addColorStop(0, "rgba(255,129,36,.34)"); r.addColorStop(1, "rgba(255,129,36,0)");
    x.fillStyle = r; x.fillRect(0, 0, 1080, 1350);
  }

  // Escribe líneas reduciendo el tamaño hasta que quepan; devuelve la y siguiente
  function titular(x, lineas, y, tam, color, resaltar) {
    x.font = F(700, tam);
    while (Math.max(...lineas.map((l) => x.measureText(l).width)) > 910) x.font = F(700, --tam);
    lineas.forEach((l, i) => { x.fillStyle = i === resaltar ? NAR : color; x.fillText(l, 85, y + i * tam * 1.1); });
    return y + lineas.length * tam * 1.1;
  }

  function parrafo(x, texto, y, tam, color, peso = 500, ancho = 910, izq = 85) {
    x.font = F(peso, tam); x.fillStyle = color;
    let linea = "";
    for (const p of texto.split(" ")) {
      const prueba = linea ? linea + " " + p : p;
      if (x.measureText(prueba).width > ancho && linea) { x.fillText(linea, izq, y); y += tam * 1.35; linea = p; }
      else linea = prueba;
    }
    x.fillText(linea, izq, y);
    return y + tam * 1.35;
  }

  function mascota(x, cx, piso, k, pose) {
    x.save(); x.translate(cx, piso); x.scale(k, k); x.translate(-200, -430); window.disco2d(x, pose || {}); x.restore();
  }

  function comparar(x, y) {
    const peque = lienzo(12, 14), p = peque.getContext("2d");
    MAPA.forEach((fila, j) => [...fila].forEach((ch, i) => { if (COLOR[ch]) { p.fillStyle = COLOR[ch]; p.fillRect(i, j, 1, 1); } }));
    [["Borroso", true, 85], ["Nítido", false, 555]].forEach(([nombre, suave, izq]) => {
      x.fillStyle = "rgba(255,255,255,.08)"; x.beginPath(); x.roundRect(izq, y, 440, 600, 36); x.fill();
      x.save(); x.imageSmoothingEnabled = suave; x.imageSmoothingQuality = "high";
      x.drawImage(peque, izq + 40, y + 40, 360, 420); x.restore();
      x.font = F(700, 40); x.fillStyle = suave ? "#C9BDB4" : NAR; x.textAlign = "center";
      x.fillText(nombre, izq + 220, y + 550); x.textAlign = "left";
    });
  }

  const salida = {};
  const guardar = async (nombre, c) => { salida[nombre] = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.92)); };

  for (const car of CARRUSELES) {
    const total = car.laminas.length + 1;
    for (let n = 0; n < total; n++) {
      const c = lienzo(1080, 1350), x = c.getContext("2d");
      fondo(x);
      x.drawImage(logo, 85, 75, 290, 290 * logo.naturalHeight / logo.naturalWidth);
      x.textAlign = "right"; x.font = F(700, 30); x.fillStyle = CLARO; x.fillText((n + 1) + " / " + total, 995, 122); x.textAlign = "left";

      if (n === 0) {
        x.font = F(700, 30); x.letterSpacing = "4px"; x.fillStyle = CLARO; x.fillText(car.etiqueta, 88, 290); x.letterSpacing = "0px";
        titular(x, car.portada, 405, 96, CREMA, 1);
        mascota(x, 700, 1250, 1.28, { brazo: -.15, boca: .5 });
        x.font = F(700, 34); x.fillStyle = NAR; x.fillText("Desliza →", 85, 1240);
      } else {
        const l = car.laminas[n - 1];
        x.font = F(700, 30); x.letterSpacing = "4px"; x.fillStyle = CLARO; x.fillText(car.etiqueta, 88, 270); x.letterSpacing = "0px";
        let y = titular(x, l.t, 380, 88, CREMA, l.t.length - 1);
        if (l.comparar) comparar(x, y - 18);
        if (l.grande) { x.font = F(700, 210); x.fillStyle = NAR; x.fillText(l.grande, 75, y + 190); y += 250; }
        if (l.d) parrafo(x, l.d, y + 40, 44, "#EADFD7");
        if (l.lista) {
          let yy = y + 50;
          l.lista.forEach((t, i) => {
            x.fillStyle = NAR; x.beginPath(); x.arc(120, yy - 15, 34, 0, 7); x.fill();
            x.font = F(700, 36); x.fillStyle = CARBON; x.textAlign = "center"; x.fillText(String(i + 1), 120, yy - 3); x.textAlign = "left";
            yy = parrafo(x, t, yy, 42, CREMA, 500, 800, 190) + 50;
          });
        }
        if (!l.comparar) mascota(x, 850, 1075, l.lista || l.grande ? .5 : .74, { boca: n % 2 ? .4 : 0, brazo: n % 2 ? -.2 : .15, miraX: -4 });
        // recuadro con la solución
        x.fillStyle = "rgba(255,129,36,.16)"; x.beginPath(); x.roundRect(65, 1085, 950, 190, 34); x.fill();
        x.font = F(700, 38);
        const ancho = 860;
        const filas = x.measureText(l.c).width > ancho ? 2 : 1;
        parrafo(x, l.c, filas === 2 ? 1165 : 1193, 38, CREMA, 700, ancho, 105);
      }
      await guardar(car.nombre + "-" + (n + 1), c);
    }
  }
  return salida;
};
