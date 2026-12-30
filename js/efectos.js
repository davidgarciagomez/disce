/* =========================================================
   Disco Studio · efectos de la portada
   Cinta que se desliza, títulos que aparecen palabra por palabra,
   botones "imán" y, en prueba (?parallax=1), fondo con parallax.
   Con "reducir movimiento" activado nada se mueve.
   ========================================================= */
(function () {
  const calma = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const crear = (tag, clase, texto) => { const e = document.createElement(tag); if (clase) e.className = clase; if (texto) e.textContent = texto; return e; };

  /* ---------- Cinta (marquee) ---------- */
  const hero = document.getElementById("inicio");
  if (hero) {
    const temas = ["Unity", "Unreal Engine", "Godot", "Blender", "Pixel art", "Modelos 3D", "Sprites", "Páginas web"];
    const cinta = crear("div", "cinta"), pista = crear("div", "cinta__pista");
    const lista = () => { const ul = crear("ul", "cinta__lista"); temas.forEach((t) => ul.append(crear("li", "", t))); return ul; };
    const copia = lista(); copia.setAttribute("aria-hidden", "true");
    pista.append(lista(), copia);
    cinta.append(pista);
    if (!calma) {
      const pausa = crear("button", "cinta__pausa");
      pausa.type = "button";
      const pintar = (quieta) => { cinta.classList.toggle("is-quieta", quieta); pausa.textContent = quieta ? "▶" : "❚❚"; pausa.setAttribute("aria-label", quieta ? "Reanudar la cinta" : "Pausar la cinta"); };
      pausa.addEventListener("click", () => pintar(!cinta.classList.contains("is-quieta")));
      pintar(false);
      cinta.append(pausa);
    }
    hero.after(cinta);
  }

  if (calma) return;

  /* ---------- Títulos que aparecen palabra por palabra (text reveal) ---------- */
  if ("IntersectionObserver" in window) {
    const ver = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-dicho"); ver.unobserve(e.target); } }), { threshold: 0.3 });
    document.querySelectorAll("main .section h2").forEach((h2) => {
      let n = 0;
      (function partir(nodo) {
        Array.from(nodo.childNodes).forEach((hijo) => {
          if (hijo.nodeType === 1) return partir(hijo);
          if (hijo.nodeType !== 3) return;
          const trozos = document.createDocumentFragment();
          hijo.textContent.split(/([ \t\n]+)/).forEach((t) => {
            if (!t.trim()) return trozos.append(t);
            const s = crear("span", "palabra", t);
            s.style.transitionDelay = (n++ * 70) + "ms";
            trozos.append(s);
          });
          hijo.replaceWith(trozos);
        });
      })(h2);
      h2.classList.add("titulo-dicho");
      ver.observe(h2);
    });
  }

  /* ---------- Botón imán (solo con mouse) ---------- */
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.querySelectorAll(".hero__cta .btn, #taller-inicio .btn, .web-acciones .btn").forEach((b) => {
      b.classList.add("iman");
      b.addEventListener("pointermove", (e) => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${((e.clientX - r.left - r.width / 2) * 0.2).toFixed(1)}px, ${((e.clientY - r.top - r.height / 2) * 0.35).toFixed(1)}px)`;
      });
      b.addEventListener("pointerleave", () => { b.style.transform = ""; });
    });
  }

  /* ---------- Parallax (en prueba: se ve con ?parallax=1, sin nieve) ---------- */
  if (!/[?&]parallax=1\b/.test(location.search)) return;
  const piezas = [];
  const FIGURAS = ["cristal", "caja", "esfera"];
  ["inicio", "ruta", "juegos", "web", "gratis"].forEach((id, s) => {
    const seccion = document.getElementById(id);
    if (!seccion) return;
    const capa = crear("div", "fondo-px");
    capa.setAttribute("aria-hidden", "true");
    [[4, 14, 70, 0.45], [88, 22, 96, 0.25], [12, 72, 44, 0.7], [78, 76, 58, 0.55], [48, 6, 30, 0.85], [94, 58, 34, 0.75]].forEach(([x, y, lado, rapidez], i) => {
      const img = new Image();
      img.src = "assets/img/carrusel-unreal-" + FIGURAS[(i + s) % 3] + ".svg";
      img.alt = "";
      img.style.left = x + "%";
      img.style.top = y + "%";
      img.style.width = lado + "px";
      img.style.opacity = String(0.2 + rapidez * 0.4);
      capa.append(img);
      piezas.push({ img, seccion, rapidez });
    });
    seccion.classList.add("con-px");
    seccion.prepend(capa);
  });
  let pendiente = false;
  function mover() {
    pendiente = false;
    piezas.forEach(({ img, seccion, rapidez }) => {
      const r = seccion.getBoundingClientRect();
      if (r.bottom < -200 || r.top > innerHeight + 200) return;
      const d = Math.max(-160, Math.min(160, (r.top + r.height / 2 - innerHeight / 2) * rapidez));
      img.style.transform = `translate3d(0, ${d.toFixed(0)}px, 0) rotate(${(d / 14).toFixed(1)}deg)`;
    });
  }
  window.addEventListener("scroll", () => { if (!pendiente) { pendiente = true; requestAnimationFrame(mover); } }, { passive: true });
  mover();
})();
