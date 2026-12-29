// Saludo de Año Nuevo para compartir. En una pestaña del sitio local:
//   const piezas = await window.anoNuevo();   // { "ruta": Blob }
window.anoNuevo = async function () {
  await Promise.all(["500", "700"].map((p) => document.fonts.load(p + " 60px 'Space Grotesk'")));
  await import("/herramientas/disco_2d.js?t=" + Date.now());
  await window.disco2d.listo;
  const logo = new Image(); logo.src = "/assets/img/logo-disco-oscuro.webp"; await logo.decode();

  function pieza(H) {                        // 1080 de ancho; H = 1350 (publicación) o 1920 (historia)
    const c = document.createElement("canvas"); c.width = 1080; c.height = H;
    const x = c.getContext("2d");
    const base = (H - 1350) / 2;             // en la historia todo se centra
    x.fillStyle = "#161412"; x.fillRect(0, 0, 1080, H);
    const g = x.createRadialGradient(540, base + 870, 40, 540, base + 870, 760);
    g.addColorStop(0, "rgba(255,129,36,.5)"); g.addColorStop(1, "rgba(255,129,36,0)");
    x.fillStyle = g; x.fillRect(0, 0, 1080, H);

    let semilla = 7;                          // siempre el mismo dibujo
    const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
    function fuego(cx, cy, r, color) {
      x.save(); x.translate(cx, cy); x.strokeStyle = x.fillStyle = color; x.lineCap = "round"; x.shadowColor = color; x.shadowBlur = 18;
      for (let i = 0; i < 16; i++) {
        const a = i * Math.PI / 8, l = r * (i % 2 ? .72 : 1);
        x.lineWidth = i % 2 ? 4 : 6;
        x.beginPath(); x.moveTo(Math.cos(a) * l * .38, Math.sin(a) * l * .38); x.lineTo(Math.cos(a) * l * .82, Math.sin(a) * l * .82); x.stroke();
        x.beginPath(); x.arc(Math.cos(a) * l, Math.sin(a) * l, i % 2 ? 4 : 6, 0, 7); x.fill();
      }
      x.restore();
    }
    fuego(150, base + 250, 112, "#FF8124"); fuego(935, base + 190, 96, "#FFC499"); fuego(950, base + 610, 74, "#FF6B0A");
    fuego(120, base + 690, 62, "#FFF0E2"); if (H > 1400) { fuego(260, 150, 92, "#FFC499"); fuego(860, 1760, 100, "#FF8124"); fuego(190, 1800, 60, "#FF6B0A"); }
    for (let i = 0; i < 110; i++) {           // confeti
      const px = azar() * 1080, py = azar() * H;
      if (px > 230 && px < 850 && py > base + 180 && py < base + 1300) continue;
      x.save(); x.translate(px, py); x.rotate(azar() * 6);
      x.fillStyle = ["#FF8124", "#FFC499", "#FF6B0A", "#FFF7F0"][i % 4]; x.globalAlpha = .75;
      x.fillRect(-7, -3, 14, 6); x.restore();
    }

    x.drawImage(logo, 360, base + 60, 360, 360 * logo.naturalHeight / logo.naturalWidth);
    const texto = (s, y, tam, color, peso = 700) => { x.font = `${peso} ${tam}px 'Space Grotesk'`; x.fillStyle = color; x.textAlign = "center"; x.fillText(s, 540, base + y); };
    texto("¡Feliz", 300, 104, "#FFF7F0");
    texto("2027!", 540, 270, "#FF8124");
    x.save(); x.translate(540, base + 1150); x.scale(1.3, 1.3); x.translate(-200, -430); window.disco2d(x, { brazo: .2 }); x.restore();
    texto("Que este año salga tu primer juego", 1232, 48, "#FFF7F0");
    texto("discostudio.vercel.app", 1302, 36, "#FFC499", 500);
    return c;
  }
  const blob = (c, tipo) => new Promise((r) => c.toBlob(r, tipo, .92));
  const post = pieza(1350);
  return {
    "assets/img/ano-nuevo.webp": await blob(post, "image/webp"),
    "redes/ano-nuevo-publicacion.png": await blob(post, "image/png"),
    "redes/ano-nuevo-historia.png": await blob(pieza(1920), "image/png")
  };
};
