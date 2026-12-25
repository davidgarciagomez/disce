// Imágenes de Disco para la página. En una pestaña del sitio local:
//   const piezas = await window.discoWeb();   // { ruta: Blob }
window.discoWeb = async function () {
  await import("/herramientas/disco_2d.js?t=" + Date.now());
  await window.disco2d.listo;
  const lienzo = (lado) => { const c = document.createElement("canvas"); c.width = c.height = lado; return [c, c.getContext("2d")]; };
  const entero = (pose) => { const [c, x] = lienzo(900); x.scale(2, 2); x.translate(25, 0); window.disco2d(x, pose); return c; };
  const cara = (lado) => {
    const [c, x] = lienzo(lado), r = lado / 2;
    x.fillStyle = "#FFAE6B"; x.beginPath(); x.arc(r, r, r, 0, 7); x.fill(); x.clip();
    x.translate(r, r * 1.06); x.scale(r / 140, r / 140); x.translate(-200, -160); window.disco2d(x, { camiseta: "oscura" });
    return c;
  };
  const piezas = {
    "assets/img/mascota-rino.webp": entero({ camiseta: "oscura" }),
    "assets/img/mascota-rino-navidad.webp": entero({ camiseta: "oscura", navidad: true }),
    "assets/img/disco-cara.webp": cara(144),
    "assets/img/rino-asistente.webp": cara(240)
  };
  // Tarjeta de fiestas: Disco con gorro y bufanda entre velitas
  const tarjeta = document.createElement("canvas"); tarjeta.width = 400; tarjeta.height = 239;
  const t = tarjeta.getContext("2d");
  t.fillStyle = "#2E2825"; t.fillRect(0, 0, 400, 239);
  [30, 58, 86, 314, 342, 370].forEach((cx, i) => {
    const alto = [34, 46, 28, 28, 46, 34][i];
    t.fillStyle = "#FFF7F0"; t.fillRect(cx - 5, 226 - alto, 10, alto);
    t.fillStyle = "#FF8124"; t.beginPath(); t.ellipse(cx, 216 - alto, 5, 9, 0, 0, 7); t.fill();
  });
  t.save(); t.translate(200, 232); t.scale(.5, .5); t.translate(-200, -430); window.disco2d(t, { navidad: true, camiseta: "oscura" }); t.restore();
  piezas["assets/img/navidad-disco-tarjeta.webp"] = tarjeta;
  const salida = {};
  for (const [ruta, c] of Object.entries(piezas)) salida[ruta] = await new Promise((r) => c.toBlob(r, "image/webp", .92));
  return salida;
};
