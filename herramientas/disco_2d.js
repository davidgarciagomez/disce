// Disco en 2D, plano y con los colores del logo. Se dibuja por piezas para poder animarlo.
// window.disco2d(x, pose) dibuja en un espacio de 400×450 con los pies en (200, 430).
//   pose = { brazo: giro del brazo que saluda, cabeza: giro, parpadeo: 0..1, boca: 0..1, miraX, miraY, orejas }
(function () {
  const NAR = "#FF8124", VIVO = "#FF6B0A", CLARO = "#FFC499", CREMA = "#FFE9D8", SOMBRA = "#C24E00", CARBON = "#161412", GRIS = "#35302C";

  window.disco2d = function (x, pose = {}) {
    const { brazo = 0, cabeza = 0, parpadeo = 0, boca = 0, miraX = 0, miraY = 0, orejas = 0 } = pose;
    const forma = (d, color) => { x.fillStyle = color; x.fill(new Path2D(d)); };
    const linea = (d, color, grosor) => { x.strokeStyle = color; x.lineWidth = grosor; x.lineCap = "round"; x.lineJoin = "round"; x.stroke(new Path2D(d)); };
    const elipse = (cx, cy, rx, ry, color, giro = 0) => { x.fillStyle = color; x.beginPath(); x.ellipse(cx, cy, rx, ry, giro, 0, Math.PI * 2); x.fill(); };
    const girar = (px, py, a, dibujar) => { x.save(); x.translate(px, py); x.rotate(a); x.translate(-px, -py); dibujar(); x.restore(); };

    // brazo que saluda (queda detrás del cuerpo)
    girar(272, 318, brazo, () => {
      forma("M250 302 C300 304 336 290 350 250 C358 228 396 236 394 264 C388 322 340 354 272 354 Z", NAR);
      elipse(374, 247, 31, 30, NAR);
      elipse(357, 224, 9, 10, CREMA, -.5); elipse(377, 217, 9.5, 10.5, CREMA); elipse(396, 227, 9, 10, CREMA, .55);
    });

    // cuerpo
    const CUERPO = "M200 232 C276 232 310 300 310 352 C310 402 264 422 200 422 C136 422 90 402 90 352 C90 300 124 232 200 232 Z";
    forma(CUERPO, NAR);
    x.save(); x.clip(new Path2D(CUERPO));
    elipse(200, 268, 104, 36, SOMBRA);                    // sombra bajo la cabeza
    elipse(200, 366, 62, 58, CLARO);                      // barriga
    x.restore();

    // patas
    [[140, -1], [260, 1]].forEach(([cx, lado]) => {
      forma(`M${cx - 42} 430 C${cx - 46} 388 ${cx - 26} 372 ${cx} 372 C${cx + 26} 372 ${cx + 46} 388 ${cx + 42} 430 Z`, NAR);
      [-22, 0, 22].forEach((dx) => forma(`M${cx + dx - 10} 430 C${cx + dx - 10} 411 ${cx + dx + 10} 411 ${cx + dx + 10} 430 Z`, CREMA));
      linea(`M${cx - lado * 40} 392 C${cx - lado * 47} 404 ${cx - lado * 45} 418 ${cx - lado * 42} 428`, SOMBRA, 5);
    });

    // brazo en reposo
    forma("M113 292 C88 308 76 340 84 362 C90 379 118 376 124 358 C129 340 132 322 140 312 Z", NAR);
    linea("M126 356 C130 338 133 322 141 312", SOMBRA, 6);

    girar(200, 252, cabeza, () => {
      // orejas
      [[-1, 108], [1, 292]].forEach(([lado, px]) => girar(px, 104, lado * orejas, () => {
        const m = (v) => 200 + lado * v;
        forma(`M${m(58)} 92 C${m(70)} 46 ${m(98)} 20 ${m(124)} 14 C${m(140)} 48 ${m(132)} 98 ${m(108)} 126 Z`, NAR);
        forma(`M${m(80)} 84 C${m(89)} 60 ${m(102)} 45 ${m(116)} 38 C${m(122)} 60 ${m(117)} 86 ${m(104)} 102 Z`, CLARO);
      }));

      // cabeza
      const CABEZA = "M200 52 C290 52 330 112 330 172 C330 244 280 280 200 280 C120 280 70 244 70 172 C70 112 110 52 200 52 Z";
      forma(CABEZA, NAR);
      x.save(); x.clip(new Path2D(CABEZA));
      forma("M60 40 L228 40 L150 108 C142 114 134 114 126 108 L60 92 Z", CLARO);        // brillo, como el lomo del logo
      x.restore();

      // hocico
      forma("M200 182 C258 182 296 204 296 234 C296 268 252 286 200 286 C148 286 104 268 104 234 C104 204 142 182 200 182 Z", "#FF9A4D");

      // ojos
      [146, 254].forEach((cx) => {
        if (parpadeo > .6) { linea(`M${cx - 17} 162 C${cx - 8} 172 ${cx + 8} 172 ${cx + 17} 162`, CARBON, 7); return; }
        const alto = 25 * (1 - parpadeo);
        elipse(cx + miraX, 160 + miraY, 19, alto, CARBON);
        elipse(cx + miraX + 6, 160 + miraY - alto * .36, 6.5, 6.5 * (1 - parpadeo), "#FFFFFF");
        elipse(cx + miraX - 6, 160 + miraY + alto * .34, 3, 3 * (1 - parpadeo), "#FFFFFF");
      });
      [106, 294].forEach((cx) => elipse(cx, 196, 17, 10, "rgba(230,70,0,.55)"));

      // cuernos
      forma("M184 108 C188 90 194 79 201 70 C209 79 214 92 217 108 C208 115 193 115 184 108 Z", CREMA);
      forma("M201 70 C209 79 214 92 217 108 C212 111 207 113 203 113 Z", CLARO);
      forma("M169 214 C173 178 185 152 207 132 C223 152 232 182 233 214 C216 226 187 226 169 214 Z", CREMA);
      forma("M207 132 C223 152 232 182 233 214 C225 220 217 222 209 222 C216 192 214 160 207 132 Z", CLARO);

      // nariz y boca
      elipse(142, 228, 7, 10, SOMBRA, -.35); elipse(258, 228, 7, 10, SOMBRA, .35);
      if (boca > .12) {
        const h = 6 + boca * 24;
        forma(`M171 240 C186 248 214 248 229 240 C226 ${248 + h} 214 ${252 + h} 200 ${252 + h} C186 ${252 + h} 174 ${248 + h} 171 240 Z`, CARBON);
        elipse(200, 246 + h * .82, 13, 3 + boca * 5, "#FF6B5A");
      } else linea("M167 243 C184 262 216 262 233 243", CARBON, 7);

      // audífonos
      linea("M66 158 C56 66 122 34 200 34 C278 34 344 66 334 158", GRIS, 17);
      linea("M112 56 C136 43 166 37 200 37", "#5A524C", 4);
      [[52, -1], [316, 1]].forEach(([cx, lado]) => {
        x.fillStyle = GRIS; x.beginPath(); x.roundRect(cx, 136, 32, 70, 16); x.fill();
        x.fillStyle = VIVO; x.beginPath(); x.roundRect(cx + (lado > 0 ? 18 : 4), 150, 10, 42, 5); x.fill();
      });
    });
  };
})();
