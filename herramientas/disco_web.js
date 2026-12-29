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
    x.translate(r, r * 1.03); x.scale(r / 162, r / 162); x.translate(-200, -160); window.disco2d(x, { camiseta: "oscura", brazo: 1.4 });
    return c;
  };
  const piezas = {
    "assets/img/mascota-rino.webp": entero({ camiseta: "oscura" }),
    "assets/img/mascota-rino-navidad.webp": entero({ camiseta: "oscura", navidad: true }),
    "assets/img/disco-cara.webp": cara(144),
    "assets/img/rino-asistente.webp": cara(240)
  };
  const salida = {};
  for (const [ruta, c] of Object.entries(piezas)) salida[ruta] = await new Promise((r) => c.toBlob(r, "image/webp", .92));
  return salida;
};
