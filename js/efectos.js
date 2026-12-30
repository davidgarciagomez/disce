/* =========================================================
   Disco Studio · efectos de la portada
   Cinta que se desliza, títulos que aparecen palabra por palabra,
   y botones "imán".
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
})();
