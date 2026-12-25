// Disco Studio · tarjetas de enlace (Open Graph) de 1200×630 para WhatsApp y redes
// Dibuja las tarjetas en un <canvas>. Se ejecuta en el navegador, en una página
// de Disco Studio servida localmente: window.tarjetasDisce() devuelve { nombre: Blob JPG }.
// Para cambiar los textos, edita la lista TARJETAS.
window.tarjetasDisce = async function () {
  const TARJETAS = [
    { nombre: "og-inicio", etiqueta: "VIDEOJUEGOS 2D Y 3D", titulo: ["Crea tu primer", "videojuego"], chips: ["2D y 3D", "Desde cero", "Virtual"],
      arte: "assets/img/carrusel-control-mando.webp", caja: [640, 150, 520, 340] },
    { nombre: "og-curso-2d", etiqueta: "CURSO 2D", titulo: ["Videojuegos 2D", "con Unity"], chips: ["7 niveles", "Virtual", "Desde cero"],
      arte: "assets/img/curso-2d.webp", caja: [590, 130, 600, 375] },
    { nombre: "og-curso-3d", etiqueta: "CURSO 3D · PRÓXIMAMENTE", titulo: ["Videojuegos 3D", "con Unity"], chips: ["Blender", "Modelado", "Virtual"],
      arte: "assets/img/curso-3d.webp", caja: [580, 100, 640, 400] },
    { nombre: "og-taller", etiqueta: "TALLER DE DISCO", titulo: ["¿Revisamos", "tu trabajo?"], chips: ["Sprites", "Modelos 3D", "Ideas"],
      arte: "disco2d", caja: [690, 90, 420, 472] },
    { nombre: "og-info", etiqueta: "INFORMACIÓN", titulo: ["Aprende con", "reglas claras"], chips: ["Datos personales", "Términos", "Reembolsos"],
      arte: "assets/img/nivel-2d-1.webp", caja: [640, 140, 560, 350] }
  ];

  const cargar = async (src) => { const i = new Image(); i.src = "/" + src + "?t=" + Date.now(); await i.decode(); return i; };
  await Promise.all(["500", "700"].map((p) => document.fonts.load(p + " 40px 'Space Grotesk'")));
  const F = (peso, px) => `${peso} ${px}px 'Space Grotesk'`;
  const logo = await cargar("assets/img/logo-disco-oscuro.webp");
  await import("/herramientas/disco_2d.js?t=" + Date.now());
  await window.disco2d.listo;
  const disco = () => {
    const c = document.createElement("canvas");
    c.width = 830; c.height = 900;
    const x = c.getContext("2d");
    x.scale(2, 2); x.translate(5, 0); window.disco2d(x, {});
    c.naturalWidth = 830; c.naturalHeight = 900;
    return c;
  };
  const salida = {};

  for (const t of TARJETAS) {
    const c = document.createElement("canvas");
    c.width = 1200; c.height = 630;
    const x = c.getContext("2d");

    // Fondo: azul noche a azul eléctrico, con un brillo lila detrás del arte
    let g = x.createLinearGradient(0, 0, 1200, 630);
    g.addColorStop(0, "#161412"); g.addColorStop(0.62, "#1F1B19"); g.addColorStop(1, "#2E2825");
    x.fillStyle = g; x.fillRect(0, 0, 1200, 630);
    g = x.createRadialGradient(900, 300, 20, 900, 300, 440);
    g.addColorStop(0, "rgba(255,177,125,.75)"); g.addColorStop(1, "rgba(255,177,125,0)");
    x.fillStyle = g; x.fillRect(0, 0, 1200, 630);

    // Rejilla en perspectiva (como el carrusel de la portada)
    x.save();
    x.lineWidth = 1.5;
    for (let i = 0; i <= 7; i++) {
      const y = 480 + Math.pow(i / 7, 1.7) * 150;
      x.strokeStyle = `rgba(255,177,125,${0.08 + i * 0.045})`;
      x.beginPath(); x.moveTo(0, y); x.lineTo(1200, y); x.stroke();
    }
    for (let i = -12; i <= 12; i++) {
      g = x.createLinearGradient(0, 480, 0, 630);
      g.addColorStop(0, "rgba(255,177,125,0)"); g.addColorStop(1, "rgba(255,177,125,.4)");
      x.strokeStyle = g;
      x.beginPath(); x.moveTo(600 + i * 45, 480); x.lineTo(600 + i * 150, 630); x.stroke();
    }
    x.restore();

    // Arte, conservando su proporción dentro de la caja
    const arte = t.arte === "disco2d" ? disco() : await cargar(t.arte);
    const [ax, ay, aw, ah] = t.caja;
    const k = Math.min(aw / arte.naturalWidth, ah / arte.naturalHeight);
    const w = arte.naturalWidth * k, h = arte.naturalHeight * k;
    x.save();
    x.shadowColor = "rgba(56,50,46,.65)"; x.shadowBlur = 40; x.shadowOffsetY = 26;
    x.drawImage(arte, ax + (aw - w) / 2, ay + (ah - h) / 2, w, h);
    x.restore();

    // Logo: cubo + "Disco Studio" con el píxel lima en la i (igual que en la página, sobre fondo oscuro)
    // Logo oficial, versión para fondo oscuro
    x.drawImage(logo, 70, 54, 260, 260 * 189 / 834);

    // Etiqueta, título y datos
    x.letterSpacing = "4px"; x.font = F(700, 24); x.fillStyle = "#FFD2B4";
    x.fillText(t.etiqueta, 74, 215);
    x.letterSpacing = "-2.5px"; x.fillStyle = "#FFFFFF";
    let tam = 80;
    x.font = F(700, tam);
    while (Math.max(...t.titulo.map((l) => x.measureText(l).width)) > 560) x.font = F(700, --tam);
    t.titulo.forEach((l, i) => x.fillText(l, 70, 305 + i * (tam + 8)));

    x.letterSpacing = "0px"; x.font = F(700, 25);
    let px = 72;
    for (const chip of t.chips) {
      const ancho = x.measureText(chip).width + 38;
      x.fillStyle = "rgba(255,255,255,.13)";
      x.beginPath(); x.roundRect(px, 438, ancho, 52, 26); x.fill();
      x.fillStyle = "#FFFFFF"; x.fillText(chip, px + 19, 473);
      px += ancho + 12;
    }
    x.font = F(500, 24); x.fillStyle = "#F6E6D8";
    x.fillText("discostudio.vercel.app", 74, 572);

    salida[t.nombre] = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.9));
  }
  return salida;
};
