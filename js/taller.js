/* Disco Studio · Taller: chat grande donde Disco revisa sprites y modelos 3D.
   Los archivos se leen en el navegador. Solo si la persona lo pide, se envía una copia pequeña del sprite
   (o los datos del modelo) a la IA, a través de la función "taller" de Supabase. */
(function () {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const lista = $("#tallerMensajes"), form = $("#tallerForm"), texto = $("#tallerTexto"),
    entrada = $("#tallerArchivo"), caja = $("#taller");
  if (!caja) return;

  const calma = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const MB = 1024 * 1024, num = (n) => n.toLocaleString("es-CO");
  const IMAGEN = /\.(png|jpe?g|webp|gif)$/i, MODELO = /\.(glb|gltf|obj|stl|fbx|blend)$/i;

  function el(tag, clase, t) {
    const e = document.createElement(tag);
    if (clase) e.className = clase;
    if (t !== undefined) e.textContent = t;
    return e;
  }
  function mensaje(quien, ...partes) {
    const m = el("div", "tmsg tmsg--" + quien);
    if (quien === "disco") {
      const a = el("img", "tmsg__avatar");
      a.src = "assets/img/disco-cara.webp?v=2"; a.alt = ""; a.width = 40; a.height = 40;
      m.append(a);
    }
    const b = el("div", "tmsg__burbuja");
    partes.forEach((p) => b.append(typeof p === "string" ? el("p", "", p) : p));
    m.append(b);
    lista.append(m);
    // las respuestas largas de Disco se muestran desde el principio
    if (quien === "disco") lista.scrollTop += m.getBoundingClientRect().top - lista.getBoundingClientRect().top - 8;
    else lista.scrollTop = lista.scrollHeight;
    return m;
  }
  function opciones(items) {
    const c = el("div", "tchips");
    items.forEach(([t, fn]) => {
      const b = el("button", "tchip", t);
      b.type = "button";
      b.addEventListener("click", () => { mensaje("yo", t); fn(); });
      c.append(b);
    });
    return c;
  }
  function ficha(filas) {
    const d = el("dl", "tficha");
    filas.forEach(([k, v]) => { d.append(el("dt", "", k), el("dd", "", v)); });
    return d;
  }
  function consejos(items) {
    const u = el("ul", "tconsejos");
    items.forEach((t) => u.append(el("li", "", t)));
    return u;
  }

  /* ---------- IA ---------- */
  const historial = [];
  let ocupado = false;
  const sesion = () => window.disceAuth && window.disceAuth.client && window.disceAuth.user;
  // visitantes: 2 mensajes gratis (el servidor también lleva la cuenta)
  const GRATIS = 2;
  const usados = () => { try { return +localStorage.getItem("disco-gratis-2") || 0; } catch (e) { return 0; } };
  const gastar = () => { try { localStorage.setItem("disco-gratis-2", usados() + 1); } catch (e) { /* sin almacenamiento */ } };
  const puedeIA = () => !!(window.disceAuth && window.disceAuth.client) && (!!sesion() || usados() < GRATIS);

  function pedirCuenta(extra) {
    const a = el("a", "tenlace", "Ingresar o crear cuenta");
    a.href = "cuenta.html";
    mensaje("disco", ...(extra ? [extra] : []), usados() >= GRATIS ? "Ya usaste tus 2 mensajes gratis. Crea una cuenta y tienes 5 cada día." : "Para preguntarle a la IA necesitas iniciar sesión.", a);
  }
  // La API de Google exige mayores de 18: se confirma una vez antes de la primera consulta
  const esMayor = () => { try { return localStorage.getItem("disco-18") === "1"; } catch (e) { return false; } };
  let confirmado = esMayor();
  function pedirEdad(seguir) {
    const b = el("button", "tchip", "Tengo 18 años o más");
    b.type = "button";
    b.addEventListener("click", () => {
      confirmado = true; b.disabled = true;
      try { localStorage.setItem("disco-18", "1"); } catch (e) { /* sin almacenamiento */ }
      seguir();
    });
    mensaje("disco", "La IA es solo para mayores de 18 años. Usa la IA de Google, que puede guardar y revisar lo que envías: no incluyas datos personales ni fotos de personas.", b);
  }
  // el motor elegido viaja junto a la última pregunta
  const conMotor = (m) => motor ? m.map((x, i) => i === m.length - 1 ? { role: x.role, content: "(Motor: " + motor + ") " + x.content } : x) : m;
  async function preguntarIA(pregunta, imagen, respaldo) {
    if (!confirmado) return pedirEdad(() => preguntarIA(pregunta, imagen, respaldo));
    if (ocupado) return mensaje("disco", "Dame un segundo, todavía estoy pensando en lo anterior.");
    ocupado = true;
    const espera = mensaje("disco", "Pensando…");
    historial.push({ role: "user", content: pregunta });
    let respuesta = "", fallo = "";
    try {
      const { data, error } = await window.disceAuth.client.functions.invoke("taller", { body: { messages: conMotor(historial.slice(-10)), imagen, mayor: true } });
      if (error) {
        const j = error.context && error.context.json ? await error.context.json().catch(() => null) : null;
        fallo = (j && j.error) || "La IA no está disponible ahora. Inténtalo en un momento.";
      } else respuesta = String((data && data.reply) || "");
    } catch (e) { fallo = "No hay conexión con la IA. Revisa tu internet."; }
    espera.remove();
    ocupado = false;
    if (respuesta) {
      historial.push({ role: "assistant", content: respuesta });
      if (sesion()) { const r = mensaje("disco", respuesta); preguntarMotor(); return r; }
      gastar();
      const quedan = GRATIS - usados();
      const m = mensaje("disco", respuesta, el("p", "tmenor", quedan > 0 ? "Te queda " + quedan + " mensaje gratis." : "Ese fue tu último mensaje gratis. Con una cuenta tienes 5 cada día."));
      preguntarMotor();
      return m;
    }
    historial.pop();
    mensaje("disco", fallo || "No pude responder eso.", ...(respaldo ? [respaldo] : [])).dataset.fallo = "1";
  }
  function botonIA(t, fn) {
    const b = el("button", "tchip", t);
    b.type = "button";
    b.addEventListener("click", () => { if (!puedeIA()) return pedirCuenta(); b.disabled = true; Promise.resolve(fn()).then((m) => { if (!m || m.dataset.fallo) b.disabled = false; }); });
    const c = el("div", "tchips");
    c.append(b);
    return c;
  }
  function reducir(origen) {            // copia de máximo 512 px; el pixel art pequeño se amplía sin suavizar
    const mayor = Math.max(origen.width, origen.height);
    const k = mayor > 512 ? 512 / mayor : Math.max(1, Math.floor(512 / mayor));
    const c = el("canvas");
    c.width = Math.max(1, Math.round(origen.width * k)); c.height = Math.max(1, Math.round(origen.height * k));
    const x = c.getContext("2d");
    x.imageSmoothingEnabled = k < 1;
    x.drawImage(origen, 0, 0, c.width, c.height);
    const png = c.toDataURL("image/png");
    return png.length < 650000 ? png : c.toDataURL("image/jpeg", 0.85);
  }

  /* ---------- Sprites (2D) ---------- */
  async function revisarImagen(archivo, pregunta) {
    if (archivo.size > 10 * MB) return mensaje("disco", "Esa imagen pesa más de 10 MB. Prueba con una versión más liviana.");
    let bmp;
    try { bmp = await createImageBitmap(archivo); } catch (e) { return mensaje("disco", "No pude abrir esa imagen. ¿Puedes exportarla como PNG?"); }
    const w = bmp.width, h = bmp.height;
    if (w * h > 4096 * 4096) return mensaje("disco", "La imagen mide " + w + " × " + h + " px, demasiado para revisarla aquí. El máximo es 4096 × 4096.");

    const c = el("canvas"); c.width = w; c.height = h;
    const x = c.getContext("2d", { willReadFrequently: true });
    x.drawImage(bmp, 0, 0);
    const d = x.getImageData(0, 0, w, h).data, colores = new Set();
    let transparentes = 0, x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 255) transparentes++;
      if (!d[i + 3]) continue;
      if (colores.size <= 4096) colores.add((d[i] << 16) | (d[i + 1] << 8) | d[i + 2]);
      const px = (i / 4) % w, py = Math.floor(i / 4 / w);
      if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py;
    }
    const potencia = (n) => (n & (n - 1)) === 0;
    const margen = x1 < 0 ? 0 : 1 - ((x1 - x0 + 1) * (y1 - y0 + 1)) / (w * h);
    const r = window.analizarSprite(c);
    const extras = [];
    if (margen > 0.4) extras.push("Alrededor del " + Math.round(margen * 100) + " % es espacio vacío. Si no es una hoja de animación, recórtalo.");
    if (!potencia(w) || !potencia(h)) extras.push("Sus medidas no son potencia de 2 (32, 64, 128…). Para un atlas conviene ajustarlas.");

    const lista2 = el("ol", "tpasos");
    r.mejoras.forEach(([t, det]) => { const li = el("li"); li.append(el("strong", "", t), el("span", "", det)); lista2.append(li); });
    const partes = [el("p", "ttitulo", "Lo que ya funciona"), r.bien.join(" "),
      el("p", "ttitulo ttitulo--mejora", "Para que resalte"), lista2, el("p", "tunity", ajusteSprite(r.unity))];
    if (r.puedeMejorar) {
      const c2 = el("div", "tchips"), ver = el("button", "tchip", "Ver cómo quedaría");
      ver.type = "button";
      ver.addEventListener("click", () => {
        ver.disabled = true;
        mensaje("disco", "Así cambiaría con más contraste, luz, sombra y contorno. Es una guía: el retoque fino lo haces tú.", comparar(c));
      });
      c2.append(ver);
      partes.push(c2);
    }
    const det = el("details", "tdetalles");
    det.append(el("summary", "", "Ver detalles y animación"), vistaSprite(c),
      ficha([["Tamaño", w + " × " + h + " px"], ["Peso", num(Math.max(1, Math.round(archivo.size / 1024))) + " KB"],
        ["Colores", colores.size > 4096 ? "más de 4.096" : num(colores.size)], ["Transparencia", transparentes ? "Sí" : "No"]]),
      ...(extras.length ? [consejos(extras)] : []),
      el("p", "", "¿Es una hoja de animación? Escribe cuántas columnas y filas tiene y la pongo a moverse."));
    partes.push(det,
      botonIA("Que Disco lo mire con IA", () => preguntarIA((pregunta || "Mira mi sprite y dime qué mejorar.") + " (mide " + w + " × " + h + " px)", reducir(c))),
      el("p", "tmenor", "Al pulsarlo se envía una copia de la imagen a Google, el proveedor de IA."));
    mensaje("disco", ...partes);
    preguntarMotor();
  }

  // antes y después sobre un escenario de juego
  function comparar(origen) {
    const despues = window.mejorarSprite(origen);
    const caja3 = el("div", "tcomparar");
    [["Antes", origen, false], ["Después", despues, true]].forEach(([t, img, rebota]) => {
      const f = el("figure"), v = el("canvas", "tcomparar__vista");
      v.width = 280; v.height = 240;
      v.setAttribute("role", "img"); v.setAttribute("aria-label", t);
      const x = v.getContext("2d");
      const k = Math.min(190 / img.height, 220 / img.width), e = k >= 1 ? Math.floor(k) : k;
      const pintar = (salto) => {
        x.fillStyle = "#8d6a55"; x.fillRect(0, 0, 280, 240);
        x.fillStyle = "#4a342a"; x.fillRect(0, 214, 280, 26);
        x.imageSmoothingEnabled = false;
        x.drawImage(img, Math.round(140 - img.width * e / 2), Math.round(214 - img.height * e) - salto, img.width * e, img.height * e);
      };
      pintar(0);
      if (rebota && !calma) { let n = 0; const reloj = setInterval(() => { pintar(++n % 2 ? Math.max(2, e) : 0); if (n >= 30) clearInterval(reloj); }, 160); }
      f.append(v, el("figcaption", "", t));
      caja3.append(f);
    });
    return caja3;
  }

  function vistaSprite(origen) {
    const caja2 = el("div", "tsprite"), v = el("canvas", "tsprite__vista"), x = v.getContext("2d");
    const campo = (t) => {
      const l = el("label", "tsprite__campo", t), i = el("input");
      i.type = "number"; i.min = 1; i.max = 32; i.value = 1;
      l.append(i);
      return [l, i];
    };
    const [lc, cols] = campo("Columnas"), [lf, filas] = campo("Filas");
    let cuadro = 0, reloj = 0;
    function pintar() {
      const nc = Math.min(32, Math.max(1, +cols.value || 1)), nf = Math.min(32, Math.max(1, +filas.value || 1));
      const fw = Math.max(1, Math.floor(origen.width / nc)), fh = Math.max(1, Math.floor(origen.height / nf));
      const esc = Math.max(1, Math.floor(240 / Math.max(fw, fh)));
      const ancho = fw * esc > 240 ? 240 : fw * esc, alto = Math.round(fh * ancho / fw);
      if (v.width !== ancho || v.height !== alto) { v.width = ancho; v.height = alto; }
      x.imageSmoothingEnabled = false;
      x.clearRect(0, 0, ancho, alto);
      const i = cuadro % (nc * nf);
      x.drawImage(origen, (i % nc) * fw, Math.floor(i / nc) * fh, fw, fh, 0, 0, ancho, alto);
    }
    function cambiar() {
      clearInterval(reloj); cuadro = 0; pintar();
      if (!calma && (+cols.value > 1 || +filas.value > 1)) reloj = setInterval(() => { cuadro++; pintar(); }, 120);
    }
    cols.addEventListener("input", cambiar); filas.addEventListener("input", cambiar);
    v.setAttribute("role", "img"); v.setAttribute("aria-label", "Vista previa del sprite");
    const controles = el("div", "tsprite__controles");
    controles.append(lc, lf);
    caja2.append(v, controles);
    pintar();
    return caja2;
  }

  /* ---------- Modelos (3D) ---------- */
  function leerGltf(j) {
    const acc = j.accessors || [];
    let tris = 0, verts = 0;
    (j.meshes || []).forEach((m) => (m.primitives || []).forEach((p) => {
      const pos = acc[p.attributes && p.attributes.POSITION];
      const n = p.indices !== undefined && acc[p.indices] ? acc[p.indices].count : pos ? pos.count : 0;
      if (p.mode === undefined || p.mode === 4) tris += Math.floor(n / 3);
      if (pos) verts += pos.count;
    }));
    return { tris, verts, mallas: (j.meshes || []).length, materiales: (j.materials || []).length,
      texturas: (j.textures || []).length, animaciones: (j.animations || []).length, huesos: (j.skins || []).length };
  }

  async function analizar(archivo, tipo) {
    if (tipo === "gltf") return leerGltf(JSON.parse(await archivo.text()));
    if (tipo === "glb") {
      const buf = await archivo.arrayBuffer(), v = new DataView(buf);
      if (v.getUint32(0, true) !== 0x46546c67) throw new Error("no es glb");
      return leerGltf(JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 20, v.getUint32(12, true)))));
    }
    if (tipo === "obj") {
      let tris = 0, verts = 0;
      const mats = new Set();
      for (const l of (await archivo.text()).split("\n")) {
        if (l.startsWith("v ")) verts++;
        else if (l.startsWith("f ")) tris += Math.max(0, l.trim().split(/\s+/).length - 3);
        else if (l.startsWith("usemtl ")) mats.add(l.trim());
      }
      if (!verts) throw new Error("obj vacío");
      return { tris, verts, materiales: mats.size };
    }
    const buf = await archivo.arrayBuffer();   // stl: binario o texto
    if (buf.byteLength >= 84) {
      const n = new DataView(buf).getUint32(80, true);
      if (84 + n * 50 === buf.byteLength) return { tris: n };
    }
    const n = (new TextDecoder().decode(buf).match(/facet normal/g) || []).length;
    if (!n) throw new Error("stl vacío");
    return { tris: n };
  }

  async function revisarModelo(archivo) {
    const tipo = archivo.name.split(".").pop().toLowerCase();
    if (archivo.size > 50 * MB) return mensaje("disco", "Ese modelo pesa más de 50 MB. Prueba con una versión más liviana.");
    const peso = archivo.size < MB ? num(Math.max(1, Math.round(archivo.size / 1024))) + " KB"
      : (archivo.size / MB).toLocaleString("es-CO", { maximumFractionDigits: 1 }) + " MB";
    if (tipo === "fbx" || tipo === "blend") {
      return mensaje("disco", "Recibí " + archivo.name + " (" + peso + "). Todavía no puedo leer por dentro los archivos ." + tipo + ".",
        "Expórtalo desde Blender como GLB (File → Export → glTF 2.0) o como OBJ y te cuento polígonos, materiales y animaciones.");
    }
    let r;
    try { r = await analizar(archivo, tipo); } catch (e) { return mensaje("disco", "No pude leer ese archivo. Vuelve a exportarlo como GLB u OBJ e inténtalo otra vez."); }
    const filas = [["Peso", peso], ["Triángulos", num(r.tris)]];
    [["verts", "Vértices"], ["mallas", "Mallas"], ["materiales", "Materiales"], ["texturas", "Texturas"], ["animaciones", "Animaciones"], ["huesos", "Esqueletos"]]
      .forEach(([k, t]) => { if (r[k] !== undefined) filas.push([t, num(r[k])]); });
    const tips = [];
    if (r.tris > 100000) tips.push("Es pesado para un juego. Reduce polígonos con el modificador Decimate o haz una retopología.");
    else if (r.tris > 20000) tips.push("Sirve para un personaje principal en PC; para móvil u objetos repetidos conviene bajarlo.");
    else tips.push("La cantidad de triángulos está bien para un juego.");
    if (r.materiales > 4) tips.push("Tiene varios materiales. Unirlos en un atlas de texturas mejora el rendimiento.");
    if (r.materiales === 0) tips.push("No trae materiales: asígnale al menos uno antes de exportar.");
    tips.push("Antes de exportar, aplica las transformaciones en Blender (Ctrl + A → All Transforms).");
    mensaje("disco", "Revisé " + archivo.name + ". Esto es lo que veo:", ficha(filas), consejos(tips),
      botonIA("Pedir consejo a la IA", () => preguntarIA("Mi modelo 3D (" + tipo + ") tiene: " + filas.map((f) => f.join(": ")).join(", ") + ". ¿Qué me recomiendas?")));
  }

  let pendiente = null;                 // imagen adjunta que espera el botón Enviar
  const chip = $("#tallerAdjunto"), chipImg = $("#tallerAdjuntoImg");
  function adjuntar(archivo) {
    pendiente = archivo;
    if (chipImg.src) URL.revokeObjectURL(chipImg.src);
    if (archivo) chipImg.src = URL.createObjectURL(archivo);
    chip.hidden = !archivo;
    texto.placeholder = archivo ? "Añade tu duda" : "Escribe tu duda";
    if (archivo) texto.focus();
  }
  async function enviarAdjunto(pregunta) {
    const archivo = pendiente;
    const foto = el("img", "tmsg__foto");
    foto.src = URL.createObjectURL(archivo); foto.alt = archivo.name;
    adjuntar(null);
    mensaje("yo", foto, ...(pregunta ? [pregunta] : []));
    const espera = mensaje("disco", "Analizando tu sprite…");
    await new Promise((ok) => setTimeout(ok, calma ? 0 : 900));
    espera.remove();
    await revisarImagen(archivo, pregunta);
  }
  async function recibir(archivos) {
    for (const a of Array.from(archivos).slice(0, 5)) {
      if (IMAGEN.test(a.name)) { adjuntar(a); continue; }
      mensaje("yo", "📎 " + a.name);
      if (MODELO.test(a.name)) await revisarModelo(a);
      else mensaje("disco", "Ese formato no lo reviso todavía. Acepto PNG, JPG, WEBP, GIF, GLB, GLTF, OBJ, STL, FBX y BLEND.");
    }
  }

  /* ---------- Respuestas preparadas ---------- */
  const RESPUESTAS = [
    [/pixel|borros/, "Para pixel art en Unity: Filter Mode en Point, Compression en None y el mismo Pixels Per Unit en todos tus sprites."],
    [/tama[nñ]o|resoluci|medida/, "Para empezar, usa 32 × 32 o 64 × 64 px por personaje y respeta la misma escala en todo el juego."],
    [/anim/, "En 2D empieza con 4 a 8 cuadros para caminar. Súbeme la hoja y te la muestro moviéndose."],
    [/pol[ií]gon|tri[aá]ng|pesad|optimi/, "Menos triángulos, mejor rendimiento: quita caras que no se ven y usa texturas para el detalle. Súbeme el modelo y lo reviso."],
    [/\buv\b|textur|material/, "En Blender marca los bordes con Mark Seam y luego usa U → Unwrap. Menos materiales significa un juego más rápido."],
    [/rig|hueso|esqueleto/, "Para un rig: aplica transformaciones, centra el modelo en el origen y agrega una Armature antes de pintar los pesos."],
    [/export|unity|fbx|glb/, "De Blender a Unity usa FBX, con Apply Transform activado. Para revisarlo aquí, exporta en GLB u OBJ."],
    [/idea|juego|historia/, "Cuéntame tu idea en tres frases: qué hace el jugador, qué se lo impide y cómo gana. Con eso se arma el primer prototipo."],
    [/curso|clase|precio|aprend/, "Puedes ver los cursos en la sección Cursos de la página principal."]
  ];
  const elegirArchivo = () => { entrada.click(); };

  /* ---------- Motor de juegos: se pregunta una vez, después de la primera respuesta ---------- */
  let motor = "", preguntado = false;
  const SPRITE_EN = {   // [pixel art, arte suave]
    "Unreal Engine": ["En Unreal: Filter Nearest, sin mipmaps y compresión UserInterface2D", "En Unreal: Filter Default o Bilinear y compresión UserInterface2D"],
    "Godot": ["En Godot: filtro Nearest, compresión Lossless y sin mipmaps", "En Godot: filtro Linear y compresión Lossless"]
  };
  const ajusteSprite = (unity) => SPRITE_EN[motor] ? SPRITE_EN[motor][unity.includes("Point") ? 0 : 1] : unity;
  const PREPARADAS_EN = {
    "Unreal Engine": {
      0: "Para pixel art en Unreal: en la textura usa Filter Nearest, Mip Gen Settings en NoMipmaps y compresión UserInterface2D. Con Paper2D, clic derecho → Sprite Actions.",
      6: "De Blender a Unreal usa FBX y aplica transformaciones antes de exportar; revisa la escala al importar. Para revisarlo aquí, exporta en GLB u OBJ."
    },
    "Godot": {
      0: "Para pixel art en Godot: pon el filtro de textura en Nearest en la configuración del proyecto e importa sin mipmaps.",
      6: "De Blender a Godot usa GLB (glTF 2.0): conserva materiales y animaciones."
    }
  };
  const preparada = (i) => (PREPARADAS_EN[motor] && PREPARADAS_EN[motor][i]) || RESPUESTAS[i][1];
  function preguntarMotor() {
    if (motor || preguntado) return;
    preguntado = true;
    const y = lista.scrollTop;
    mensaje("disco", "Por cierto, ¿para qué motor es tu proyecto? Así te respondo mejor.",
      opciones(["Unity", "Unreal Engine", "Godot", "Otro o aún no sé"].map((t) => [t, () => {
        motor = t.startsWith("Otro") ? "sin definir" : t;
        mensaje("disco", t.startsWith("Otro") ? "Sin problema, te respondo de forma general." : "Listo, te respondo pensando en " + t + ".");
      }])));
    lista.scrollTop = y;
  }
  function idea() { mensaje("disco", RESPUESTAS[7][1]); }
  function responder(t) {
    if (/unreal/i.test(t)) motor = "Unreal Engine";
    else if (/godot/i.test(t)) motor = "Godot";
    else if (/unity/i.test(t)) motor = "Unity";
    const hoja = t.match(/(\d{1,2})\s*(columnas|x|×|por)\s*(\d{1,2})/i);
    const ultima = Array.from(lista.querySelectorAll(".tsprite")).pop();
    if (hoja && ultima) {
      const [c, f] = ultima.querySelectorAll("input");
      c.value = hoja[1]; f.value = hoja[3];
      c.dispatchEvent(new Event("input"));
      ultima.scrollIntoView({ block: "nearest" });
      return mensaje("disco", "Listo, puse la animación en la vista previa de arriba.");
    }
    const i = RESPUESTAS.findIndex(([re]) => re.test(t.toLowerCase()));
    const r = i < 0 ? null : preparada(i);
    if (sesion()) return preguntarIA(t, undefined, r);
    // sin cuenta, las respuestas rápidas no gastan mensajes gratis
    if (r) { mensaje("disco", r); preguntarMotor(); }
    else if (puedeIA()) preguntarIA(t);
    else pedirCuenta("Esa no la tengo entre mis respuestas rápidas.");
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const t = texto.value.trim();
    if (pendiente) { texto.value = ""; enviarAdjunto(t); return; }
    if (!t) return;
    mensaje("yo", t);
    texto.value = "";
    responder(t);
  });
  $("#tallerAdjuntar").addEventListener("click", elegirArchivo);
  $("#tallerQuitar").addEventListener("click", () => adjuntar(null));
  entrada.addEventListener("change", () => { recibir(entrada.files).then(() => { entrada.value = ""; }); });
  ["dragenter", "dragover"].forEach((ev) => caja.addEventListener(ev, (e) => { e.preventDefault(); caja.classList.add("taller--soltar"); }));
  ["dragleave", "drop"].forEach((ev) => caja.addEventListener(ev, (e) => { e.preventDefault(); caja.classList.remove("taller--soltar"); }));
  caja.addEventListener("drop", (e) => { if (e.dataTransfer) recibir(e.dataTransfer.files); });

  mensaje("disco", "¡Hola! ¿En qué te ayudo?",
    opciones([["Revisar un sprite", elegirArchivo], ["Revisar un modelo 3D", elegirArchivo], ["Tengo una idea", idea]]));
})();
