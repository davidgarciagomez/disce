/* =========================================================
   Disco Studio · temporada navideña (se activa sola por fecha)
   Del 1 de diciembre al 6 de enero (Reyes). Para verla fuera de
   temporada: agrega ?navidad=1 a la dirección.
   - Del 30 de diciembre al 6 de enero la tarjeta saluda el Año Nuevo
     y deja compartir el saludo (para probarlo antes: ?anonuevo=1).
   - Ícono de la pestaña con Disco y su bufanda.
   - Nieve suave (se apaga en el engranaje y con "reducir movimiento").
   - En el inicio, una tarjeta de saludo de Disco.
   - Luces colgadas en la sección de cursos.
   ========================================================= */

(function () {
  const hoy = new Date();
  const m = hoy.getMonth(), d = hoy.getDate();
  const enTemporada = m === 11 || (m === 0 && d <= 6);
  const forzada = /[?&]navidad=1\b/.test(location.search);
  const pruebaAnio = /[?&]anonuevo=1\b/.test(location.search);
  // El saludo lleva el 2027 dibujado: solo sale en ese cambio de año
  const a = hoy.getFullYear();
  const anioNuevo = pruebaAnio || (a === 2026 && m === 11 && d >= 30) || (a === 2027 && m === 0 && d <= 6);
  if (!enTemporada && !forzada && !pruebaAnio) return;

  const raiz = document.documentElement;
  raiz.classList.add("es-navidad");
  const leer = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* sin almacenamiento */ } };

  /* ---------- Tarjeta de Disco en el inicio ---------- */
  const portada = document.querySelector(".hero .hero__inner");
  if (portada) {
    const t = document.createElement("aside");
    t.className = "navidad-tarjeta";
    t.setAttribute("aria-label", "Saludo de temporada");
    const img = document.createElement("img");
    img.src = "assets/img/navidad-disco-tarjeta.webp?v=3";
    img.alt = "Disco, el rinoceronte de Disco Studio, con bufanda navideña y velitas";
    img.width = 400;
    img.height = 239;
    const texto = document.createElement("div");
    const titulo = document.createElement("strong");
    titulo.textContent = "¡Felices fiestas!";
    const p = document.createElement("p");
    p.textContent = "Disco ya prendió sus velitas. Que este diciembre venga lleno de luz, descanso y muchas ganas de crear.";
    texto.append(titulo, p);
    if (anioNuevo) saludarAnio(t, img, titulo, p, texto);
    t.append(img, texto); // fijo hasta el 6 de enero
    // Después de la portada: así el título sigue siendo lo primero que se ve
    portada.querySelector(".hero__split").after(t);
  }

  /* ---------- Saludo de Año Nuevo, con botón para compartirlo ---------- */
  function saludarAnio(t, img, titulo, p, texto) {
    const VISTA = "assets/img/ano-nuevo.webp", ARCHIVO = "assets/img/ano-nuevo.png", WEB = "https://discostudio.vercel.app/";
    t.classList.add("navidad-tarjeta--anio");
    img.src = VISTA;
    img.alt = "Saludo de Disco Studio: ¡Feliz 2027!, con Disco y fuegos artificiales";
    img.width = 1080;
    img.height = 1350;
    titulo.textContent = "¡Feliz 2027!";
    p.textContent = "Que este año salga tu primer juego.";
    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = "navidad-compartir";
    boton.textContent = "Compartir saludo";
    // La imagen se prepara antes: el menú de compartir solo abre justo al tocar
    let archivo = null;
    fetch(ARCHIVO).then((r) => (r.ok ? r.blob() : null)).then((b) => { if (b) archivo = new File([b], "feliz-2027-disco-studio.png", { type: "image/png" }); }).catch(() => {});
    boton.addEventListener("click", async () => {
      if (archivo && navigator.canShare && navigator.canShare({ files: [archivo] })) {
        try { await navigator.share({ files: [archivo], text: "¡Feliz 2027! " + WEB }); } catch (e) { /* la persona cerró el menú */ }
        return;
      }
      const a = document.createElement("a");          // sin menú de compartir: se descarga
      a.href = ARCHIVO;
      a.download = "feliz-2027-disco-studio.png";
      a.click();
      boton.textContent = "Imagen descargada";
    });
    texto.append(boton);
  }

  /* ---------- Luces colgadas en la sección de cursos ---------- */
  const cursos = document.getElementById("ruta");
  if (cursos) {
    const luces = document.createElement("div");
    luces.className = "navidad-luces";
    luces.setAttribute("aria-hidden", "true");
    const NS = "http://www.w3.org/2000/svg";
    const cable = document.createElementNS(NS, "svg");
    cable.setAttribute("viewBox", "0 0 1000 40");
    cable.setAttribute("preserveAspectRatio", "none");
    const camino = document.createElementNS(NS, "path");
    camino.setAttribute("vector-effect", "non-scaling-stroke");
    cable.append(camino);
    luces.append(cable);
    // En la mitad de la sección: entre el texto y las tarjetas de los cursos
    const tarjetas = cursos.querySelector(".courses");
    if (tarjetas) tarjetas.before(luces); else cursos.prepend(luces);
    function colgar() {
      const n = Math.max(5, Math.round(luces.clientWidth / 80));
      let d = "M0 4";
      for (let i = 0; i < n; i++) d += ` Q${(i + 0.5) * 1000 / n} 34 ${(i + 1) * 1000 / n} 4`;
      camino.setAttribute("d", d);
      luces.querySelectorAll(".bombillo").forEach((b) => b.remove());
      for (let i = 0; i < n; i++) {
        const b = document.createElement("span");
        b.className = "bombillo bombillo--" + (i % 5);
        b.style.left = (i + 0.5) * 100 / n + "%";
        luces.append(b);
      }
    }
    colgar();
    let ancho = luces.clientWidth;
    window.addEventListener("resize", () => { if (luces.clientWidth !== ancho) { ancho = luces.clientWidth; colgar(); } });
  }

  /* ---------- Disco 3D con gorro y bufanda ---------- */
  const vestirDisco = () => document.querySelectorAll('img[src*="mascota-rino.webp"]').forEach((i) => {
    i.src = "assets/img/mascota-rino-navidad.webp";
    i.alt = i.alt ? "Disco, el rinoceronte de Disco Studio, con gorro y bufanda de Navidad" : "";
  });
  vestirDisco();
  document.addEventListener("DOMContentLoaded", vestirDisco); // el que aparece junto al video lo crea curso.js después

  /* ---------- Interruptor de nieve en el engranaje ---------- */
  const calma = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let nieveOn = leer("disce-nieve") ? leer("disce-nieve") === "si" : !calma;
  if (/[?&]parallax=1\b/.test(location.search)) nieveOn = false;   // prueba del parallax sin nieve
  const panel = document.getElementById("ajustesPanel");
  let interruptor = null;
  if (panel) {
    const etiqueta = document.createElement("p");
    etiqueta.className = "settings__label";
    etiqueta.textContent = "Nieve";
    etiqueta.id = "lblNieve";
    interruptor = document.createElement("button");
    interruptor.type = "button";
    interruptor.className = "navidad-switch";
    interruptor.setAttribute("role", "switch");
    interruptor.setAttribute("aria-labelledby", "lblNieve");
    interruptor.addEventListener("click", () => {
      nieveOn = !nieveOn;
      guardar("disce-nieve", nieveOn ? "si" : "no");
      pintarSwitch();
      nieveOn ? encender() : apagar();
    });
    panel.append(etiqueta, interruptor);
  }
  function pintarSwitch() {
    if (!interruptor) return;
    interruptor.setAttribute("aria-checked", String(nieveOn));
    interruptor.textContent = nieveOn ? "Activada" : "Apagada";
  }
  pintarSwitch();

  /* ---------- Nieve (canvas, sin librerías) ---------- */
  let lienzo = null, ctx = null, copos = [], cuadro = 0, antes = 0;
  // En celular basta densidad 1 para puntitos de 1–3 px; más de 2 solo gasta batería
  const dpr = () => (window.innerWidth < 700 ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  let ultimoAncho = 0, ultimoAlto = 0;

  function crearCopos() {
    const n = window.innerWidth < 700 ? 35 : 70;
    copos = Array.from({ length: n }, () => nuevoCopo(true));
  }
  function nuevoCopo(cualquierAltura) {
    return {
      x: Math.random() * lienzo.width,
      y: cualquierAltura ? Math.random() * lienzo.height : -10,
      r: (Math.random() * 2 + 1) * dpr(),
      v: (Math.random() * 0.6 + 0.35) * dpr(),   // caída
      o: Math.random() * 0.5 + 0.35,                          // opacidad
      f: Math.random() * Math.PI * 2                          // fase del vaivén
    };
  }
  function medir() {
    ultimoAncho = innerWidth; ultimoAlto = innerHeight;
    lienzo.width = innerWidth * dpr();
    lienzo.height = innerHeight * dpr();
  }
  function paso(t) {
    cuadro = 0;
    if (document.hidden) { antes = 0; return; }
    const k = antes ? Math.min((t - antes) / 16.67, 3) : 1;
    antes = t;
    ctx.clearRect(0, 0, lienzo.width, lienzo.height);
    // Blancos en oscuro; lilas en claro (sobre fondo claro el blanco no se ve)
    const oscuro = raiz.getAttribute("data-theme") === "dark";
    for (const c of copos) {
      c.y += c.v * k;
      c.f += 0.015 * k;
      c.x += Math.sin(c.f) * 0.3 * dpr() * k;
      if (c.y > lienzo.height + 10) Object.assign(c, nuevoCopo(false));
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
      ctx.fillStyle = oscuro ? `rgba(255,255,255,${c.o})` : `rgba(255,177,125,${c.o * 0.7})`;
      ctx.fill();
    }
    cuadro = requestAnimationFrame(paso);
  }
  function encender() {
    if (!lienzo) {
      lienzo = document.createElement("canvas");
      lienzo.className = "nieve";
      lienzo.setAttribute("aria-hidden", "true");
      document.body.append(lienzo);
      ctx = lienzo.getContext("2d");
      medir();
      crearCopos();
      // En celular la barra del navegador cambia el alto al hacer scroll: solo se mide si el cambio es real
      window.addEventListener("resize", () => {
        if (!lienzo) return;
        if (innerWidth !== ultimoAncho || Math.abs(innerHeight - ultimoAlto) > 150) requestAnimationFrame(medir);
      });
      document.addEventListener("visibilitychange", () => { if (nieveOn && lienzo && !cuadro && !document.hidden) cuadro = requestAnimationFrame(paso); });
    }
    lienzo.hidden = false;
    if (!cuadro) cuadro = requestAnimationFrame(paso);
  }
  function apagar() {
    cancelAnimationFrame(cuadro);
    cuadro = 0;
    if (lienzo) lienzo.hidden = true;
  }
  if (nieveOn) encender();

  // Si la persona activa "reducir movimiento" con la página abierta, la nieve se detiene
  window.matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", (e) => {
    if (e.matches && !leer("disce-nieve")) { nieveOn = false; pintarSwitch(); apagar(); }
  });
})();
