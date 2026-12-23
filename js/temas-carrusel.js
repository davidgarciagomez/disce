/* =========================================================
   Disco Studio · carrusel "Lo que verás en el curso"
   La tarjeta del centro va grande y las de los lados más pequeñas.
   Avanza solo; se detiene al pasar el mouse, al usar el teclado, al
   tocarlo o con el botón de pausa. Se puede arrastrar o deslizar.
   Se llama desde curso.js con window.disceTemas.iniciar(sección).
   ========================================================= */

(function () {
  const CADA = 3500; // milisegundos entre un tema y el siguiente

  function iniciar(caja) {
    const pista = caja.querySelector(".temas__pista");
    const cartas = [...pista.children];
    const total = cartas.length;
    if (!total) return;

    const calma = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pausa = caja.querySelector("[data-pausa]");
    let centro = 0, reloj = null, enPausa = calma, encima = false, enfocado = false, visible = true;

    // Distancia de una carta al centro, dando la vuelta (-3 … 3)
    const distancia = (i) => {
      let d = (i - centro + total) % total;
      if (d > total / 2) d -= total;
      return d;
    };

    function pintar() {
      const ancho = pista.clientWidth;
      const carta = cartas[0].offsetWidth;
      const lados = ancho >= 1000 ? 2 : 1;              // 5 a la vista en pantallas anchas, si no 3
      const paso = lados === 2 ? Math.min(carta * 0.74, (ancho - carta * 0.66) / 4)
                               : Math.min(carta * 0.9, Math.max((ancho - carta * 0.8) / 2, carta * 0.82));
      cartas.forEach((c, i) => {
        const d = distancia(i), a = Math.abs(d);
        const escala = a === 0 ? 1 : a === 1 ? 0.82 : 0.66;
        const fuera = a > lados;
        c.style.transform = `translateX(${(Math.sign(d) * Math.min(a, lados + 1) * paso).toFixed(1)}px) scale(${escala})`;
        c.style.zIndex = String(10 - a);
        c.style.opacity = fuera ? "0" : a === 0 ? "1" : a === 1 ? "0.85" : "0.5";
        c.style.visibility = fuera ? "hidden" : "visible";
        c.classList.toggle("is-centro", d === 0);
        c.setAttribute("aria-hidden", d === 0 ? "false" : "true");
      });
    }

    const ir = (i) => { centro = (i + total) % total; pintar(); };

    function programar() {
      clearInterval(reloj);
      reloj = null;
      if (!enPausa && !encima && !enfocado && visible && !document.hidden) reloj = setInterval(() => ir(centro + 1), CADA);
    }

    function pintarPausa() {
      pausa.textContent = enPausa ? "▶" : "❚❚";
      pausa.setAttribute("aria-label", enPausa ? "Reanudar el carrusel" : "Pausar el carrusel");
    }

    caja.querySelectorAll("[data-mover]").forEach((b) => b.addEventListener("click", () => { ir(centro + Number(b.dataset.mover)); programar(); }));
    pausa.addEventListener("click", () => {
      enPausa = !enPausa;
      enfocado = false; // al reanudar con el botón, que arranque aunque siga enfocado
      pintarPausa();
      programar();
    });

    pista.addEventListener("mouseenter", () => { encima = true; programar(); });
    pista.addEventListener("mouseleave", () => { encima = false; programar(); });
    pista.addEventListener("focusin", () => { enfocado = true; programar(); });
    pista.addEventListener("focusout", () => { enfocado = false; programar(); });
    pista.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); ir(centro + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); ir(centro - 1); }
    });

    // Arrastrar o deslizar; un toque en una carta del lado la trae al centro
    let x0 = null, tocada = -1;
    pista.addEventListener("pointerdown", (e) => {
      x0 = e.clientX;
      tocada = cartas.indexOf(e.target.closest(".tema"));
      clearInterval(reloj);
    });
    pista.addEventListener("pointerup", (e) => {
      if (x0 === null) return;
      const dx = e.clientX - x0;
      x0 = null;
      if (Math.abs(dx) > 40) ir(centro + (dx < 0 ? 1 : -1) * Math.max(1, Math.min(3, Math.round(Math.abs(dx) / 200))));
      else if (tocada >= 0 && tocada !== centro) ir(tocada);
      if (e.pointerType !== "mouse") encima = false;
      programar();
    });
    pista.addEventListener("pointercancel", () => { x0 = null; encima = false; programar(); });

    if ("IntersectionObserver" in window) {
      new IntersectionObserver((v) => { visible = v[0].isIntersecting; programar(); }, { threshold: 0.3 }).observe(pista);
    }
    document.addEventListener("visibilitychange", programar);
    window.addEventListener("resize", pintar);

    pintarPausa();
    pintar();
    // Las transiciones se activan después del primer acomodo, para que no "vuelen" al cargar
    requestAnimationFrame(() => requestAnimationFrame(() => caja.classList.add("is-listo")));
    programar();
  }

  window.disceTemas = { iniciar };
})();
