(function () {
  // Espacio 3D con tres ejes: Bio (x), Psicosocial (y, hacia arriba) y Cultural (z).
  // Cada dimensión y subtema se ubica según su pertenencia a cada eje (NP_PERTENENCIA).
  // Todo se dibuja con granos blancos; el color vive solo en las líneas de conexión.
  const COLORES = Object.fromEntries(NP_NUCLEOS.map((x) => [x.n, x.color]));
  const nodos = NP_NODES.map((d) => ({ ...d, m: NP_PERTENENCIA[d.id] }));
  const porId = Object.fromEntries(nodos.map((d) => [d.id, d]));
  const links = NP_LINKS.filter((l) => l.tipo !== "anillo");
  const temasDe = {};
  nodos.forEach((d) => { if (d.tipo === "tema") (temasDe[d.n] = temasDe[d.n] || []).push(d); });

  const FONDO = "#0b0b0d";
  const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };

  // ---------- Azar con semilla ----------
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const rnd = mulberry32(2026);
  const gauss = () => {
    let u = 0, v = 0;
    while (u === 0) u = rnd();
    while (v === 0) v = rnd();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };

  // ---------- Granos (posiciones fijas en el cubo 0..1) ----------
  const granos = [];
  const BLANCO = "rgb(244,244,242)", GRIS = "rgb(206,206,212)";
  nodos.forEach((d) => {
    const esN = d.tipo === "nucleo";
    const cant = esN ? 1900 : 380, sigma = esN ? 0.034 : 0.021;
    for (let i = 0; i < cant; i++) {
      const gx = gauss(), gy = gauss(), gz = gauss();
      const g = Math.hypot(gx, gy, gz);
      granos.push({
        p: [d.m[0] + gx * sigma, d.m[1] + gy * sigma, d.m[2] + gz * sigma],
        id: d.id, n: d.n, s: 0.7 + rnd() * 1.1,
        al: Math.max(0.06, (esN ? 0.75 : 0.65) - g * 0.17), fill: esN ? BLANCO : GRIS,
      });
    }
  });
  // Corrientes: polvo de grano a lo largo de cada línea dimensión → subtema
  links.filter((l) => l.tipo === "estructura").forEach((l) => {
    const a = porId[l.source].m, b = porId[l.target].m;
    for (let i = 0; i < 380; i++) {
      const t = rnd(), ancho = 0.008 + 0.02 * Math.sin(Math.PI * t);
      granos.push({
        p: [a[0] + (b[0] - a[0]) * t + gauss() * ancho, a[1] + (b[1] - a[1]) * t + gauss() * ancho, a[2] + (b[2] - a[2]) * t + gauss() * ancho],
        id: l.target, n: porId[l.source].n, s: 0.6 + rnd() * 0.8, al: 0.12 + rnd() * 0.22, fill: GRIS,
      });
    }
  });
  const granosDe = {};
  granos.forEach((g) => (granosDe[g.n] = granosDe[g.n] || []).push(g));

  // ---------- Cámara y proyección ----------
  const cam = { yaw: -0.72, pitch: 0.38, dist: 2.7 };
  function proyectar(p, c, v) {
    const x = p[0] - 0.5, y = p[1] - 0.5, z = p[2] - 0.5;
    const cy = Math.cos(c.yaw), sy = Math.sin(c.yaw);
    const x1 = x * cy + z * sy, z1 = -x * sy + z * cy;
    const cp = Math.cos(c.pitch), sp = Math.sin(c.pitch);
    const y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
    const f = c.dist / (c.dist - z2);
    return [v.cx + x1 * f * v.S, v.cy - y2 * f * v.S, z2, f];
  }

  // ---------- Estado ----------
  const vecinos = {};
  nodos.forEach((d) => (vecinos[d.id] = []));
  links.forEach((l) => {
    vecinos[l.source].push({ id: l.target, link: l });
    vecinos[l.target].push({ id: l.source, link: l });
  });
  let seleccion = null, resaltados = new Set(), verCruces = true, hover = null, panelAbierto = false;

  const canvas = document.getElementById("grafo");
  const heroe = document.getElementById("heroe");
  const ctx = canvas.getContext("2d");
  let W = 0, H = 0, dpr = 1;
  let vista = { cx: 0, cy: 0, S: 100 }, meta = { cx: 0, cy: 0, S: 100 };
  const movil = () => W <= 760;

  function medir() {
    W = heroe.clientWidth; H = heroe.clientHeight; dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = W + "px"; canvas.style.height = H + "px";
    calcularMeta();
  }
  function calcularMeta() {
    const izq = movil() ? 16 : 24;
    const der = !movil() && panelAbierto ? 452 : 24;
    const arriba = movil() ? 90 : 80, abajo = movil() && panelAbierto ? H * 0.62 : 70;
    const aw = W - izq - der, ah = H - arriba - abajo;
    meta = { cx: izq + aw / 2, cy: arriba + ah / 2 + ah * 0.04, S: Math.max(120, Math.min(aw, ah) * (movil() ? 0.64 : 0.66)) };
  }

  // ---------- Dibujo ----------
  function puntos(c, x1, y1, x2, y2, col1, col2, alpha, paso, tam) {
    const n = Math.max(2, Math.floor(Math.hypot(x2 - x1, y2 - y1) / paso));
    const a1 = rgb(col1), a2 = rgb(col2);
    c.globalAlpha = alpha;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      c.fillStyle = `rgb(${Math.round(a1[0] + (a2[0] - a1[0]) * t)},${Math.round(a1[1] + (a2[1] - a1[1]) * t)},${Math.round(a1[2] + (a2[2] - a1[2]) * t)})`;
      c.fillRect(x1 + (x2 - x1) * t - tam / 2, y1 + (y2 - y1) * t - tam / 2, tam, tam);
    }
  }

  // Ejes y planos de referencia, punteados
  // Cada eje tiene su color: la línea, sus marcas, las líneas de rejilla que corren
  // paralelas a él y un velo en cada plano que mezcla los colores de sus dos ejes.
  const EJE_C = NP_EJES_COLOR;
  const unit = (i, t) => { const p = [0, 0, 0]; p[i] = t; return p; };
  const suma = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  function dibujarEjes(c, v, ca) {
    const P = (p) => proyectar(p, ca, v);
    const linea = (a, b, col1, col2, alpha, paso, tam) => {
      const [x1, y1] = P(a), [x2, y2] = P(b);
      puntos(c, x1, y1, x2, y2, col1, col2, alpha, paso, tam);
    };
    // velos de los tres planos: degradado del color de un eje al del otro
    for (const [i, j] of [[0, 2], [1, 2], [0, 1]]) {
      const o = P([0, 0, 0]), a = P(unit(i, 1)), b = P(unit(j, 1)), ab = P(suma(unit(i, 1), unit(j, 1)));
      const g = c.createLinearGradient(a[0], a[1], b[0], b[1]);
      g.addColorStop(0, EJE_C[i]); g.addColorStop(1, EJE_C[j]);
      c.globalAlpha = i === 0 && j === 2 ? 0.16 : 0.1;
      c.fillStyle = g;
      c.beginPath(); c.moveTo(o[0], o[1]); c.lineTo(a[0], a[1]); c.lineTo(ab[0], ab[1]); c.lineTo(b[0], b[1]); c.closePath(); c.fill();
    }
    // rejilla: cada línea toma el color del eje al que es paralela
    for (const t of [0.25, 0.5, 0.75, 1]) {
      for (const [i, j] of [[0, 2], [1, 2], [0, 1]]) {
        const al = i === 0 && j === 2 ? 0.42 : 0.26;
        linea(unit(j, t), suma(unit(j, t), unit(i, 1)), EJE_C[i], EJE_C[i], al, 6, 1);
        linea(unit(i, t), suma(unit(i, t), unit(j, 1)), EJE_C[j], EJE_C[j], al, 6, 1);
      }
    }
    // los tres ejes, con marcas cada cuarto
    for (let i = 0; i < 3; i++) {
      linea([0, 0, 0], unit(i, 1.12), "#ffffff", EJE_C[i], 0.95, 3, 2);
      const o = P([0, 0, 0]);
      for (const t of [0.25, 0.5, 0.75, 1]) {
        const [x, y] = P(unit(i, t));
        c.globalAlpha = 0.95;
        c.fillStyle = EJE_C[i];
        const s = t === 1 ? 5 : 3.5;
        c.fillRect(x - s / 2, y - s / 2, s, s);
      }
    }
    c.globalAlpha = 1;
  }

  const profundidad = (z) => Math.max(0.35, Math.min(1.15, 0.75 + z * 0.55));

  function dibujar() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.fillStyle = FONDO;
    ctx.fillRect(0, 0, W, H);
    dibujarEjes(ctx, vista, cam);

    // Sombra de cada dimensión sobre el piso (bio × cultural): una plomada punteada
    for (const d of nodos) {
      if (d.tipo !== "nucleo") continue;
      if (seleccion && !resaltados.has(d.id)) continue;
      const [x1, y1] = proyectar(d.m, cam, vista);
      const [x2, y2] = proyectar([d.m[0], 0, d.m[2]], cam, vista);
      puntos(ctx, x1, y1, x2, y2, NP_EJES_COLOR[1], NP_EJES_COLOR[1], 0.35, 5, 1.2);
      ctx.globalAlpha = 0.7;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(x2, y2, 5, 2.2, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.globalCompositeOperation = "lighter";
    const esc = Math.max(0.8, Math.min(1.3, vista.S / 420));
    for (const g of granos) {
      const [x, y, z, f] = proyectar(g.p, cam, vista);
      const vivo = !seleccion || resaltados.has(g.id);
      const al = g.al * 0.5 * profundidad(z) * (vivo ? 1 : 0.1);
      if (al < 0.015) continue;
      ctx.globalAlpha = al;
      ctx.fillStyle = g.fill;
      const s = g.s * esc * f;
      ctx.fillRect(x - s / 2, y - s / 2, s, s);
    }
    ctx.globalCompositeOperation = "source-over";

    for (const l of links) {
      if (l.tipo === "cruce" && !verCruces) continue;
      const s = porId[l.source], t = porId[l.target];
      const activa = seleccion && (l.source === seleccion.id || l.target === seleccion.id);
      if (seleccion && !activa) continue;
      const [x1, y1, z1] = proyectar(s.m, cam, vista), [x2, y2, z2] = proyectar(t.m, cam, vista);
      const prof = profundidad((z1 + z2) / 2);
      if (l.tipo === "estructura") puntos(ctx, x1, y1, x2, y2, COLORES[s.n], COLORES[t.n], (activa ? 1 : 0.85) * prof, 2.8, activa ? 2 : 1.7);
      else puntos(ctx, x1, y1, x2, y2, COLORES[s.n], COLORES[t.n], (activa ? 1 : 0.6) * prof, activa ? 2.8 : 3.6, activa ? 2 : 1.4);
    }

    for (const id of [hover, seleccion && seleccion.id]) {
      if (!id) continue;
      const d = porId[id];
      const [x, y] = proyectar(d.m, cam, vista);
      ctx.globalAlpha = 0.9;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 3]);
      ctx.beginPath();
      ctx.arc(x, y, radioToque(d) + 2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.globalAlpha = 1;
    pintarEtiquetas();
  }

  const radioToque = (d) => (d.tipo === "nucleo" ? Math.max(14, vista.S * 0.045) : Math.max(10, vista.S * 0.028));

  // ---------- Etiquetas HTML ----------
  const capa = document.getElementById("etiquetas");
  const etiquetas = nodos.map((d) => {
    const e = document.createElement("div");
    e.className = "et " + d.tipo;
    if (d.tipo === "nucleo") e.innerHTML = `<span>${d.titulo}</span>`;
    else e.textContent = d.titulo;
    capa.appendChild(e);
    return { d, e };
  });
  const etEjes = NP_EJES.map((nombre, i) => {
    const e = document.createElement("div");
    e.className = "et eje";
    e.textContent = nombre.toUpperCase();
    e.style.color = NP_EJES_COLOR[i];
    capa.appendChild(e);
    const p = [0, 0, 0]; p[i] = 1.2;
    return { e, p };
  });

  function pintarEtiquetas() {
    for (const { d, e } of etiquetas) {
      const [x, y, z] = proyectar(d.m, cam, vista);
      e.style.transform = `translate(${x}px, ${y + radioToque(d) * 0.9}px) translate(-50%, 0)`;
      e.style.zIndex = String(Math.round((z + 1) * 100));
      if (d.tipo === "nucleo") {
        const apagada = !!seleccion && !resaltados.has(d.id);
        e.classList.toggle("tenue", apagada);
      } else {
        const h = hover && porId[hover];
        const visible = (seleccion && resaltados.has(d.id)) || d.id === hover || (h && h.tipo === "nucleo" && h.n === d.n);
        e.classList.toggle("oculta", !visible);
        e.classList.toggle("fuerte", d.id === hover || (seleccion && resaltados.has(d.id)));
      }
    }
    for (const { e, p } of etEjes) {
      let [x, y] = proyectar(p, cam, vista);
      const m = e.offsetWidth / 2 + 10; // el nombre del eje nunca se sale de la pantalla
      x = Math.max(m, Math.min(W - m, x));
      e.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
    }
  }

  // ---------- Bucle: giro lento, encuadre suave ----------
  let arrastrando = false, ultimoToque = 0;
  function bucle() {
    for (const k of ["cx", "cy", "S"]) {
      const dlt = meta[k] - vista[k];
      vista[k] = Math.abs(dlt) > 0.3 ? vista[k] + dlt * 0.16 : meta[k];
    }
    if (!arrastrando && !seleccion && !hover && performance.now() - ultimoToque > 2500) cam.yaw += 0.0016;
    dibujar();
    requestAnimationFrame(bucle);
  }

  // ---------- Interacción: arrastrar para girar, tocar para leer ----------
  function nodoEn(x, y) {
    let mejor = null, mejorZ = -Infinity;
    for (const d of nodos) {
      const [nx, ny, nz] = proyectar(d.m, cam, vista);
      if (Math.hypot(nx - x, ny - y) < radioToque(d) && nz > mejorZ) { mejor = d; mejorZ = nz; }
    }
    return mejor;
  }
  const local = (ev) => { const r = canvas.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; };
  let inicio = null;
  canvas.addEventListener("pointerdown", (ev) => {
    inicio = { x: ev.clientX, y: ev.clientY, yaw: cam.yaw, pitch: cam.pitch, movio: false };
    canvas.setPointerCapture(ev.pointerId);
  });
  canvas.addEventListener("pointermove", (ev) => {
    if (inicio) {
      const dx = ev.clientX - inicio.x, dy = ev.clientY - inicio.y;
      if (Math.abs(dx) + Math.abs(dy) > 4) { inicio.movio = true; arrastrando = true; }
      if (inicio.movio) {
        cam.yaw = inicio.yaw + dx * 0.008;
        if (ev.pointerType !== "touch") cam.pitch = Math.max(-0.2, Math.min(1.3, inicio.pitch + dy * 0.006));
        ultimoToque = performance.now();
      }
      return;
    }
    const d = nodoEn(...local(ev));
    canvas.style.cursor = d ? "pointer" : "grab";
    hover = d ? d.id : null;
  });
  canvas.addEventListener("pointerup", (ev) => {
    if (inicio && !inicio.movio) {
      const d = nodoEn(...local(ev));
      seleccionar(d ? d.id : null);
    }
    inicio = null; arrastrando = false; ultimoToque = performance.now();
  });
  canvas.addEventListener("pointerleave", () => { if (!inicio) hover = null; });
  addEventListener("resize", () => { medir(); vista = { ...meta }; });

  document.getElementById("ver-cruces").addEventListener("change", (ev) => {
    verCruces = ev.target.checked;
    if (seleccion) seleccionar(seleccion.id);
  });

  // ---------- Pertenencia en barras ----------
  const barras = (m) => `<span class="pert">${NP_EJES.map((nombre, i) =>
    `<span class="pert-fila"><span class="pert-eje" style="color:${NP_EJES_COLOR[i]}">${nombre}</span><span class="pert-barra"><span style="width:${Math.round(m[i] * 100)}%;background:${NP_EJES_COLOR[i]}"></span></span></span>`).join("")}</span>`;

  // ---------- Panel ----------
  const panel = document.getElementById("panel");
  const pTipo = document.getElementById("p-tipo");
  const pTitulo = document.getElementById("p-titulo");
  const pTexto = document.getElementById("p-texto");
  const pConex = document.getElementById("p-conex");
  document.getElementById("cerrar").addEventListener("click", () => seleccionar(null));
  addEventListener("keydown", (ev) => { if (ev.key === "Escape") seleccionar(null); });

  function boton(v) {
    const o = porId[v.id];
    const b = document.createElement("button");
    b.className = "conex";
    b.innerHTML = `<span class="conex-nombre"><span class="punto" style="background:${COLORES[o.n]}"></span>${o.tipo === "nucleo" ? o.n + ". " : o.num + " · "}${o.titulo}</span>` +
      (v.link.por ? `<span class="conex-por">${v.link.por}</span>` : "");
    b.addEventListener("click", () => seleccionar(o.id));
    return b;
  }
  function grupo(titulo, lista) {
    if (!lista.length) return;
    const h = document.createElement("p");
    h.className = "conex-titulo";
    h.textContent = titulo;
    pConex.appendChild(h);
    lista.forEach((v) => pConex.appendChild(boton(v)));
  }
  function llenarPanel(d) {
    pTipo.textContent = d.tipo === "nucleo" ? "Dimensión " + d.n : "Variable " + d.num + " · Dimensión " + d.n;
    pTipo.style.color = COLORES[d.n];
    panel.style.setProperty("--acento", COLORES[d.n]);
    pTitulo.textContent = d.titulo;
    pTexto.textContent = d.texto;
    pConex.innerHTML = `<p class="conex-titulo">Pertenencia</p>${barras(d.m)}`;
    const vs = vecinos[d.id];
    const est = vs.filter((v) => v.link.tipo === "estructura");
    grupo("Variables", d.tipo === "nucleo" ? est : []);
    grupo("Se conecta con", verCruces ? vs.filter((v) => v.link.tipo === "cruce") : []);
    grupo("Pertenece a", d.tipo === "tema" ? est : []);
    panel.hidden = false;
    panel.scrollTop = 0;
  }

  function seleccionar(id) {
    document.getElementById("ayuda").style.opacity = 0;
    if (!id) {
      seleccion = null; resaltados = new Set();
      panel.hidden = true; panelAbierto = false;
    } else {
      const d = porId[id];
      seleccion = d;
      resaltados = new Set([id, ...vecinos[id].filter((v) => verCruces || v.link.tipo !== "cruce").map((v) => v.id)]);
      llenarPanel(d);
      panelAbierto = true;
    }
    calcularMeta();
  }

  function irA(id) {
    heroe.scrollIntoView({ behavior: "smooth" });
    seleccionar(id);
  }

  // ---------- Grid: cada dimensión con su fragmento de nube ----------
  const CAM_MINI = { yaw: -0.72, pitch: 0.38, dist: 2.7 };
  function pintarNube(cv, n) {
    const w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h) return;
    const r = Math.min(devicePixelRatio || 1, 2);
    cv.width = w * r; cv.height = h * r;
    const c = cv.getContext("2d");
    c.setTransform(r, 0, 0, r, 0, 0);
    c.fillStyle = FONDO;
    c.fillRect(0, 0, w, h);
    const base = { cx: 0, cy: 0, S: 1 };
    const pts = [porId["d" + n], ...(temasDe[n] || [])].map((d) => proyectar(d.m, CAM_MINI, base));
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const S = Math.min((w * 0.72) / Math.max(x1 - x0, 0.05), (h * 0.66) / Math.max(y1 - y0, 0.05));
    const v = { cx: w / 2 - ((x0 + x1) / 2) * S, cy: h / 2 - ((y0 + y1) / 2) * S, S };
    c.globalCompositeOperation = "lighter";
    const esc = Math.max(0.8, Math.min(1.6, S / 700));
    for (const g of granosDe[n]) {
      const [x, y, z, f] = proyectar(g.p, CAM_MINI, v);
      c.globalAlpha = g.al * 0.5 * profundidad(z);
      c.fillStyle = g.fill;
      const s = g.s * esc * f;
      c.fillRect(x - s / 2, y - s / 2, s, s);
    }
    c.globalCompositeOperation = "source-over";
    const [ax, ay] = proyectar(porId["d" + n].m, CAM_MINI, v);
    for (const t of temasDe[n] || []) {
      const [bx, by] = proyectar(t.m, CAM_MINI, v);
      puntos(c, ax, ay, bx, by, COLORES[n], COLORES[n], 0.9, 3, 1.7);
    }
    c.globalAlpha = 1;
  }

  const grid = document.getElementById("grid");
  const nubes = [];
  nodos.filter((d) => d.tipo === "nucleo").forEach((d) => {
    const b = document.createElement("button");
    b.className = "caja";
    b.dataset.id = d.id;
    b.style.setProperty("--c", COLORES[d.n]);
    const breve = d.texto.split(/(?<=\.)\s/)[0];
    const temas = (temasDe[d.n] || []).map((t) => `<li>${t.num} · ${t.titulo}</li>`).join("");
    b.innerHTML = `<canvas class="caja-nube" aria-hidden="true"></canvas>
      <span class="caja-num">${d.n}</span>
      <span class="caja-titulo">${d.titulo}</span>
      ${barras(d.m)}
      <span class="caja-texto">${breve}</span>
      <ul class="caja-temas">${temas}</ul>`;
    b.addEventListener("click", () => irA(d.id));
    grid.appendChild(b);
    nubes.push([b.querySelector("canvas"), d.n]);
  });
  const pintarNubes = () => nubes.forEach(([cv, n]) => pintarNube(cv, n));
  requestAnimationFrame(pintarNubes);
  let tNubes;
  addEventListener("resize", () => { clearTimeout(tNubes); tNubes = setTimeout(pintarNubes, 150); });

  // ---------- Síntesis al final ----------
  document.querySelectorAll(".sintesis [data-n]").forEach((s) => {
    const n = +s.dataset.n;
    s.style.setProperty("--c", COLORES[n]);
    s.title = "Dimensión " + n + " · " + porId["d" + n].titulo;
    s.tabIndex = 0;
    s.setAttribute("role", "button");
    s.addEventListener("click", () => irA("d" + n));
    s.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); irA("d" + n); } });
  });

  // ---------- PDF: el navegador imprime la página con una hoja de estilos propia ----------
  // Anexo solo para impresión: cada dimensión con todas sus variables y las relaciones.
  const pct = (m) => NP_EJES.map((e, i) => `${e} ${Math.round(m[i] * 100)}%`).join(" · ");
  const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  function armarAnexo() {
    const anexo = document.getElementById("anexo");
    let h = `<h2 class="seccion-titulo">Anexo · Variables por dimensión</h2>`;
    nodos.filter((d) => d.tipo === "nucleo").forEach((d) => {
      h += `<div class="anexo-dim" style="--c:${COLORES[d.n]}"><h3><span>${d.n}</span> ${esc(d.titulo)}</h3>
        <p class="anexo-pert">${pct(d.m)}</p><p class="anexo-texto">${esc(d.texto)}</p>`;
      (temasDe[d.n] || []).forEach((t) => {
        h += `<div class="anexo-var"><h4>${t.num} · ${esc(t.titulo)}</h4><p>${esc(t.texto)}</p><p class="anexo-pert">${pct(t.m)}</p></div>`;
      });
      h += `</div>`;
    });
    h += `<div class="anexo-rel"><h3>Relaciones entre dimensiones y variables</h3><ul>`;
    links.filter((l) => l.tipo === "cruce").forEach((l) => {
      const a = porId[l.source], b = porId[l.target];
      const nom = (o) => (o.tipo === "nucleo" ? "Dimensión " + o.n : o.num) + " " + esc(o.titulo);
      h += `<li><b>${nom(a)} ↔ ${nom(b)}.</b> ${esc(l.por)}</li>`;
    });
    h += `</ul></div>`;
    anexo.innerHTML = h;
  }
  armarAnexo();

  // Foto del grafo con sus nombres dibujados encima, para que el PDF no dependa del canvas vivo
  function fotoGrafo() {
    if (seleccion) seleccionar(null);
    hover = null;
    vista = { ...meta };
    dibujar();
    const c = document.createElement("canvas");
    c.width = canvas.width; c.height = canvas.height;
    const g = c.getContext("2d");
    g.drawImage(canvas, 0, 0);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.textAlign = "center"; g.textBaseline = "top";
    g.shadowColor = FONDO; g.shadowBlur = 6;
    const envolver = (texto, ancho) => {
      const palabras = texto.split(" "), lineas = [];
      let l = "";
      for (const w of palabras) { const p = l ? l + " " + w : w; if (g.measureText(p).width > ancho && l) { lineas.push(l); l = w; } else l = p; }
      lineas.push(l);
      return lineas;
    };
    g.font = `600 ${movil() ? 10 : 12}px "Helvetica Neue", Helvetica, Arial, sans-serif`;
    g.fillStyle = "#f2f2f0";
    nodos.filter((d) => d.tipo === "nucleo").forEach((d) => {
      const [x, y] = proyectar(d.m, cam, vista);
      envolver(d.titulo, movil() ? 92 : 140).forEach((ln, i) => g.fillText(ln, x, y + radioToque(d) * 0.9 + i * 14));
    });
    g.font = `700 12px "Helvetica Neue", Helvetica, Arial, sans-serif`;
    g.textBaseline = "middle";
    NP_EJES.forEach((nombre, i) => {
      const p = [0, 0, 0]; p[i] = 1.2;
      let [x, y] = proyectar(p, cam, vista);
      const t = nombre.toUpperCase().split("").join(String.fromCharCode(8202));
      const m = g.measureText(t).width / 2 + 10;
      x = Math.max(m, Math.min(W - m, x));
      g.fillStyle = NP_EJES_COLOR[i];
      g.fillText(t, x, y);
    });
    document.getElementById("grafo-img").src = c.toDataURL("image/png");
  }
  addEventListener("beforeprint", fotoGrafo);
  document.getElementById("pdf").addEventListener("click", () => {
    fotoGrafo();
    pintarNubes();
    // un cuadro para que la imagen se asiente antes de abrir el diálogo
    requestAnimationFrame(() => setTimeout(() => window.print(), 60));
  });

  const ayuda = document.getElementById("ayuda");
  setTimeout(() => (ayuda.style.opacity = 0), 9000);

  new IntersectionObserver(([e]) => { if (!e.isIntersecting && seleccion) seleccionar(null); }, { threshold: 0.15 })
    .observe(heroe);

  medir();
  vista = { ...meta };
  requestAnimationFrame(bucle);
})();
