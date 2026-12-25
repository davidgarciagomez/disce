// Disco definitivo (2D). Se dibuja por piezas para poder animarlo.
// window.disco2d(x, pose) dibuja en un espacio de 400×450: cara centrada en (200, 160) y pies en (200, 430).
//   pose = { brazo: giro del brazo que saluda, cabeza: giro, parpadeo: 0..1, boca: 0..1, miraX, miraY, orejas,
//            camiseta: "clara" | "oscura", navidad: true }
// Antes de dibujar: await window.disco2d.listo (carga el logo de la camiseta desde marca/).
(function () {
  const L = "#5A2A10", NAR = "#FF8124", VIVO = "#FF6B0A", DURAZNO = "#FFB27A", CREMA = "#FFF0E2", CARBON = "#2E2825";
  const CABEZA = "M540 226 C690 226 776 322 786 468 C790 540 846 592 852 690 C860 822 728 900 540 900 C352 900 220 822 228 690 C234 592 290 540 294 468 C304 322 390 226 540 226 Z";
  const logos = {};
  const cargar = (nombre) => { const i = new Image(); i.src = "/marca/" + nombre + ".png"; logos[nombre] = i; return i.decode(); };

  window.disco2d = function (x, pose = {}) {
    const { brazo = 0, cabeza = 0, parpadeo = 0, boca = 0, miraX = 0, miraY = 0, orejas = 0, camiseta = "clara", navidad = false } = pose;
    const oscura = camiseta === "oscura";
    const forma = (d, color) => { x.fillStyle = color; x.fill(new Path2D(d)); };
    const linea = (d, color, grosor) => { x.strokeStyle = color; x.lineWidth = grosor; x.lineCap = "round"; x.lineJoin = "round"; x.stroke(new Path2D(d)); };
    const contorneada = (d, color, grosor) => { forma(d, color); linea(d, L, grosor); };
    const elipse = (cx, cy, rx, ry, color, giro = 0) => { x.fillStyle = color; x.beginPath(); x.ellipse(cx, cy, rx, ry, giro, 0, Math.PI * 2); x.fill(); };
    const girar = (px, py, a, dibujar) => { x.save(); x.translate(px, py); x.rotate(a); x.translate(-px, -py); dibujar(); x.restore(); };

    // piernas
    [164, 236].forEach((cx) => {
      contorneada(`M${cx - 34} 430 C${cx - 37} 396 ${cx - 24} 372 ${cx} 372 C${cx + 24} 372 ${cx + 37} 396 ${cx + 34} 430 Z`, CREMA, 3.4);
      [-16, 0, 16].forEach((dx) => elipse(cx + dx, 422, 6, 7, DURAZNO));
    });

    // brazo que saluda y brazo en reposo (quedan detrás de la camiseta)
    const reposo = "M136 328 C112 340 104 362 106 390";
    linea(reposo, L, 40); linea(reposo, CREMA, 33);
    girar(266, 326, brazo, () => {
      const d = "M262 326 C300 342 334 322 338 274";
      linea(d, L, 40);
      elipse(340, 265, 28, 28, L);
      linea(d, CREMA, 33);
      elipse(340, 265, 24.6, 24.6, CREMA);
      elipse(328, 258, 5.5, 7, DURAZNO); elipse(340, 251, 5.5, 7, DURAZNO); elipse(352, 258, 5.5, 7, DURAZNO);
    });

    // cuello y camiseta
    contorneada("M170 268 C171 296 168 306 162 312 C182 332 218 332 238 312 C232 306 229 296 230 268 Z", "#FFE3CB", 3.4);
    contorneada("M142 406 C144 388 146 370 147 350 C140 358 132 363 125 362 C112 360 101 340 100 328 C100 322 101 319 105 315 C121 296 142 285 167 302 C172 315 186 321 200 321 C214 321 228 315 233 302 C258 285 279 296 295 315 C299 319 300 322 300 328 C299 340 288 360 275 362 C268 363 260 358 253 350 C254 370 256 388 258 406 C240 413 160 413 142 406 Z",
      oscura ? CARBON : "#FFF7F0", 3.4);
    const pliegue = oscura ? "#5A504A" : "#E9C9AD";
    linea("M147 350 C148 338 150 330 154 323 M253 350 C252 338 250 330 246 323", pliegue, 3.4);
    linea("M170 307 C181 320 219 320 230 307", pliegue, 5.5);
    const logo = logos[oscura ? "rino-blanco" : "rino-negro"];
    if (logo && logo.complete) x.drawImage(logo, 166, 335, 68, 68 * logo.naturalHeight / logo.naturalWidth);

    if (navidad) {   // bufanda
      contorneada("M162 298 C182 322 218 322 238 298 C246 306 246 316 240 322 C216 342 184 342 160 322 C154 316 154 306 162 298 Z", VIVO, 3);
      contorneada("M172 326 C158 340 150 358 148 376 C155 382 166 382 172 377 C172 362 180 348 192 336 Z", VIVO, 3);
    }

    // cabeza (en las coordenadas del diseño original de 1080×1080)
    x.save(); x.translate(200, 160); x.scale(.36, .36); x.translate(-540, -525);
    girar(540, 860, cabeza, () => {
      const piel = x.createLinearGradient(0, 226, 0, 900);
      piel.addColorStop(0, "#FFFAF4"); piel.addColorStop(1, "#FFE7D3");
      girar(386, 296, -orejas, () => {
        contorneada("M352 322 C286 300 236 232 240 150 C318 148 392 196 420 270 Z", piel, 9.5);
        forma("M350 290 C310 272 280 232 274 188 C322 196 362 224 386 264 Z", DURAZNO);
      });
      girar(694, 296, orejas, () => {
        contorneada("M728 322 C794 300 844 232 840 150 C762 148 688 196 660 270 Z", piel, 9.5);
        forma("M730 290 C770 272 800 232 806 188 C758 196 718 224 694 264 Z", DURAZNO);
      });
      forma(CABEZA, piel);
      x.save(); x.clip(new Path2D(CABEZA)); forma("M250 200 L660 200 L540 322 C524 338 500 342 478 332 L290 260 Z", "#FFC499"); x.restore();
      linea(CABEZA, L, 9.5);
      x.save(); x.globalAlpha *= .7; forma("M540 612 C698 612 818 654 818 744 C818 836 696 882 540 882 C384 882 262 836 262 744 C262 654 382 612 540 612 Z", "#FFD9BA"); x.restore();

      [396, 684].forEach((cx) => {
        if (parpadeo > .6) { linea(`M${cx - 48} 512 C${cx - 24} 540 ${cx + 24} 540 ${cx + 48} 512`, L, 14); return; }
        const k = 1 - parpadeo;
        elipse(cx + miraX * 2, 512 + miraY * 2, 52, 66 * k, "#2A1509");
        elipse(cx + 18 + miraX * 2, 512 - 26 * k + miraY * 2, 21, 21 * k, "#FFFFFF");
        elipse(cx - 18 + miraX * 2, 512 + 25 * k + miraY * 2, 10, 10 * k, "#FFFFFF");
      });
      linea("M346 416 C368 396 404 390 434 402 M734 416 C712 396 676 390 646 402", L, 10);
      elipse(316, 622, 44, 27, "rgba(255,122,69,.42)"); elipse(764, 622, 44, 27, "rgba(255,122,69,.42)");
      elipse(350, 722, 16, 25, "#C24E00", .56); elipse(730, 722, 16, 25, "#C24E00", -.56);

      // boca: la sonrisa abierta del diseño; al hablar se abre y se cierra
      x.save(); x.translate(540, 776); x.scale(1, boca > 0 ? .4 + boca * .75 : 1); x.translate(-540, -776);
      contorneada("M452 776 C505 798 575 798 628 776 C620 840 586 866 540 866 C494 866 460 840 452 776 Z", L, 9);
      forma("M492 842 C515 818 565 818 588 842 C574 856 558 862 540 862 C522 862 506 856 492 842 Z", "#FF7A6B");
      x.restore();

      // cuernos
      contorneada("M500 468 C506 436 532 410 568 394 C560 422 564 448 576 470 C554 487 520 487 500 468 Z", NAR, 9.5);
      contorneada("M446 690 C454 610 506 530 598 498 C576 555 582 624 612 690 C568 736 492 736 446 690 Z", NAR, 9.5);
      forma("M592 508 C572 562 578 628 603 686 C594 697 582 705 572 709 C536 642 540 560 592 508 Z", DURAZNO);

      if (navidad) {
        contorneada("M330 300 C360 170 470 90 590 120 C660 138 720 130 790 190 C740 190 710 200 700 230 C716 252 730 280 740 310 C620 250 450 250 330 300 Z", VIVO, 9.5);
        contorneada("M316 300 C440 236 630 236 756 300 C764 330 752 352 728 356 C612 304 460 304 344 356 C318 352 308 330 316 300 Z", "#FFF7F0", 9.5);
        x.beginPath(); x.arc(804, 196, 40, 0, Math.PI * 2); x.fillStyle = "#FFF7F0"; x.fill(); x.strokeStyle = L; x.lineWidth = 9.5; x.stroke();
      }
    });
    if (!navidad) linea("M812 172 L832 112 M850 210 L896 172", VIVO, 30);   // las dos rayitas del logo
    x.restore();
  };
  window.disco2d.listo = Promise.all([cargar("rino-negro"), cargar("rino-blanco")]);
})();
