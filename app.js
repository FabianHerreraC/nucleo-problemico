(function () {
  // Vista superior, plana. Todo se dibuja con granos (puntos) en un canvas:
  // cada núcleo es un color que se diluye hacia el centro a través de sus subtemas.
  const COLORES = Object.fromEntries(NP_NUCLEOS.map((x) => [x.n, x.color]));
  const nodos = NP_NODES.map((d) => ({ ...d }));
  const porId = Object.fromEntries(nodos.map((d) => [d.id, d]));
  const links = NP_LINKS.filter((l) => l.tipo !== "anillo");

  // ---------- Azar con semilla: el grano es siempre el mismo ----------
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

  const rgb = (hex) => {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  // Fondo negro: diluir es apagar el color hacia un gris oscuro (f = 0 pleno, f = 1 apagado)
  const FONDO = "#0b0b0d";
  const APAGADO = [52, 52, 58];
  // Grupos de dimensiones (bio, psicosocial, cultural): un arco en el anillo por grupo
  const GRUPOS = {};
  NP_GRUPOS.forEach((g) => g.n.forEach((n) => (GRUPOS[n] = g)));
  const R_ARCO = 1.14; // radio relativo de los arcos, por fuera de las dimensiones
  const BLANCO = "#f4f4f2"; // los puntos son blancos; el color vive solo en las conexiones
  const diluir = (hex, f) => rgb(hex).map((c, i) => Math.round(c + (APAGADO[i] - c) * f));

  // ---------- Geometría en coordenadas unitarias (radio del anillo = 1) ----------
  const angN = (n) => ((n - 1) / 9) * Math.PI * 2 - Math.PI / 2;
  const PASO = (Math.PI * 2) / 9;
  const temasDe = {};
  nodos.forEach((d) => {
    if (d.tipo === "nucleo") {
      d.a = angN(d.n); d.r = 1;
    } else {
      (temasDe[d.n] = temasDe[d.n] || []).push(d);
    }
  });
  // Tres subtemas por núcleo: dos a los lados y uno más hondo, hacia el centro
  const OFF = [[-0.27, 0.66], [0, 0.4], [0.27, 0.66]];
  for (const n in temasDe) {
    temasDe[n].forEach((d, i) => { d.a = angN(+n) + OFF[i][0]; d.r = OFF[i][1]; });
  }
  // Disposición "por orden": cada subtema en el sector de su núcleo
  nodos.forEach((d) => {
    d.ox = d.r * Math.cos(d.a); d.oy = d.r * Math.sin(d.a);
    d.ux = d.ox; d.uy = d.oy;
  });

  // Disposición "por cruces": los subtemas se dejan llevar por sus conexiones.
  // Resortes hacia su núcleo y a lo largo de cada cruce, repulsión entre subtemas,
  // y siempre dentro del círculo. Determinista: siempre da el mismo resultado.
  (function disponerPorCruces() {
    const temas = nodos.filter((d) => d.tipo === "tema");
    temas.forEach((d) => { d.cx = d.ox; d.cy = d.oy; });
    const pos = (d) => d.tipo === "tema" ? [d.cx, d.cy] : [d.ox, d.oy];
    const cruces = NP_LINKS.filter((l) => l.tipo === "cruce");
    for (let it = 0; it < 700; it++) {
      const f = new Map(temas.map((d) => [d.id, [0, 0]]));
      const empujar = (d, fx, fy) => { if (d.tipo === "tema") { const v = f.get(d.id); v[0] += fx; v[1] += fy; } };
      const resorte = (a, b, largo, k) => {
        const [ax, ay] = pos(a), [bx, by] = pos(b);
        const dx = bx - ax, dy = by - ay, dist = Math.hypot(dx, dy) || 1e-6;
        const m = (dist - largo) * k / dist;
        empujar(a, dx * m, dy * m); empujar(b, -dx * m, -dy * m);
      };
      temas.forEach((d) => resorte(d, porId["n" + d.n], 0.42, 0.03));
      cruces.forEach((l) => resorte(porId[l.source], porId[l.target], 0.2, 0.05));
      for (let i = 0; i < temas.length; i++) for (let j = i + 1; j < temas.length; j++) {
        const a = temas[i], b = temas[j];
        const dx = b.cx - a.cx, dy = b.cy - a.cy, dist = Math.hypot(dx, dy) || 1e-6;
        if (dist < 0.17) {
          const m = (0.17 - dist) * 0.25 / dist;
          empujar(a, -dx * m, -dy * m); empujar(b, dx * m, dy * m);
        }
      }
      temas.forEach((d) => {
        const v = f.get(d.id);
        d.cx += v[0]; d.cy += v[1];
        const r = Math.hypot(d.cx, d.cy), max = 0.8;
        if (r > max) { d.cx *= max / r; d.cy *= max / r; }
      });
    }
  })();
  const fijarDestino = (porCruces) => nodos.forEach((d) => {
    if (d.tipo !== "tema") return;
    d.tx = porCruces ? d.cx : d.ox; d.ty = porCruces ? d.cy : d.oy;
  });
  fijarDestino(true);
  nodos.forEach((d) => { if (d.tipo === "tema") { d.ux = d.tx; d.uy = d.ty; } });

  // ---------- Granos ----------
  const granos = []; // {x, y, n, s, al, fill, nodo}

  // Deformación suave para que nada quede geométrico: el grano se ondula
  const ondular = (x, y) => [
    x + 0.028 * Math.sin(5.1 * y + 1.3) + 0.016 * Math.sin(11.3 * x + 0.4 * y),
    y + 0.028 * Math.sin(4.7 * x + 2.1) + 0.016 * Math.sin(10.1 * y - 0.6 * x),
  ];
  const grano = (x, y, n, s, al, col, nodo) => {
    const [ox, oy] = ondular(x, y);
    const g = { x: ox, y: oy, n, s, al, nodo, fill: `rgb(${col[0]},${col[1]},${col[2]})` };
    if (nodo) { g.rx = ox - porId[nodo].ux; g.ry = oy - porId[nodo].uy; }
    granos.push(g);
  };

  // Campo: cada núcleo tiñe su sector; la densidad y el color bajan hacia el centro,
  // y los sectores se mezclan más cuanto más cerca del centro.
  for (let i = 0; i < 70000; i++) {
    const r = Math.sqrt(rnd()) * 1.14;
    const p = r <= 1 ? Math.pow(r, 1.5) : Math.exp(-(r - 1) * 22);
    if (rnd() > p) continue;
    const a = rnd() * Math.PI * 2;
    const mezcla = 0.12 + 0.8 * Math.max(0, 1 - r);
    let k = Math.round(((a + Math.PI / 2 + gauss() * mezcla) / PASO)) % 9;
    if (k < 0) k += 9;
    const n = k + 1;
    grano(r * Math.cos(a), r * Math.sin(a), n,
      0.6 + rnd() * 0.9,
      0.07 + 0.38 * Math.min(r, 1),
      diluir(BLANCO, 0.6 * Math.max(0, 1 - r)));
  }

  // Corrientes: de cada núcleo baja un chorro de grano hacia el centro,
  // cada vez más ancho y más pálido, pasando por sus subtemas
  nodos.filter((d) => d.tipo === "nucleo").forEach((d) => {
    for (let i = 0; i < 6000; i++) {
      const t = Math.pow(rnd(), 0.8);            // 0 en el núcleo, 1 en el centro
      const r = 1 - t * 0.95;
      const ancho = 0.04 + 0.22 * t;
      const a = d.a + gauss() * ancho / Math.max(r, 0.15);
      const rr = r + gauss() * 0.03;
      grano(rr * Math.cos(a), rr * Math.sin(a), d.n,
        0.6 + rnd() * 1,
        Math.max(0.04, 0.5 * (1 - t) + 0.05),
        diluir(BLANCO, 0.65 * t));
    }
  });

  // Nubes de grano para núcleos y subtemas (el subtema más hondo, más diluido)
  nodos.forEach((d) => {
    const esN = d.tipo === "nucleo";
    const cant = esN ? 2800 : 1100;
    const sigma = esN ? 0.055 : 0.038;
    const col = diluir(BLANCO, esN ? 0 : 0.45 * (1 - d.r));
    for (let i = 0; i < cant; i++) {
      const gx = gauss(), gy = gauss();
      const g = Math.hypot(gx, gy);
      grano(d.ux + gx * sigma, d.uy + gy * sigma, d.n,
        0.7 + rnd() * 1.1,
        Math.max(0.08, (esN ? 0.7 : 0.62) - g * 0.18),
        col, d.id);
    }
  });

  // ---------- Estado ----------
  const vecinos = {};
  nodos.forEach((d) => (vecinos[d.id] = []));
  links.forEach((l) => {
    vecinos[l.source].push({ id: l.target, link: l });
    vecinos[l.target].push({ id: l.source, link: l });
  });

  let seleccion = null;
  let resaltados = new Set();
  let nucleosVivos = null; // núcleos cuyo campo se mantiene vivo con la selección
  let verCruces = true;
  let hover = null;
  let panelAbierto = false;

  const canvas = document.getElementById("grafo");
  const heroe = document.getElementById("heroe");
  const ctx = canvas.getContext("2d");
  let W = 0, H = 0, dpr = 1;
  let vista = { cx: 0, cy: 0, R: 100 };
  let meta = { cx: 0, cy: 0, R: 100 };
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
    const arriba = movil() ? 90 : 70;
    const abajo = movil() && panelAbierto ? H * 0.62 : 70;
    const aw = W - izq - der, ah = H - arriba - abajo;
    // espacio para los nombres de los núcleos: anchos a los lados, bajos arriba y abajo
    const mx = movil() ? 26 : panelAbierto ? 130 : 205, my = movil() ? 30 : 60;
    meta = { cx: izq + aw / 2, cy: arriba + ah / 2, R: Math.max(60, Math.min(aw / 2 - mx, ah / 2 - my) / R_ARCO) };
  }

  const px = (ux, uy) => [vista.cx + ux * vista.R, vista.cy + uy * vista.R];

  // ---------- Dibujo ----------
  function vivo(g) {
    if (!seleccion) return true;
    if (g.nodo) return resaltados.has(g.nodo);
    return nucleosVivos.has(g.n);
  }

  function puntos(c, x1, y1, x2, y2, cxq, cyq, col1, col2, alpha, paso, tam) {
    // puntos a lo largo de una curva cuadrática (o recta si no hay control);
    // el color pasa de col1 a col2 a lo largo del recorrido
    const largo = Math.hypot(x2 - x1, y2 - y1) * 1.15;
    const n = Math.max(2, Math.floor(largo / paso));
    const a1 = rgb(col1), a2 = rgb(col2);
    c.globalAlpha = alpha;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      let x, y;
      if (cxq === null) { x = x1 + (x2 - x1) * t; y = y1 + (y2 - y1) * t; }
      else {
        const u = 1 - t;
        x = u * u * x1 + 2 * u * t * cxq + t * t * x2;
        y = u * u * y1 + 2 * u * t * cyq + t * t * y2;
      }
      c.fillStyle = `rgb(${Math.round(a1[0] + (a2[0] - a1[0]) * t)},${Math.round(a1[1] + (a2[1] - a1[1]) * t)},${Math.round(a1[2] + (a2[2] - a1[2]) * t)})`;
      c.fillRect(x - tam / 2, y - tam / 2, tam, tam);
    }
  }

  function dibujar() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = FONDO;
    ctx.fillRect(0, 0, W, H);
    // Mezcla aditiva: donde el grano se acumula, la luz crece, como tinta luminosa sobre negro
    ctx.globalCompositeOperation = "lighter";

    // Granos
    const esc = Math.max(0.75, Math.min(1.25, vista.R / 300));
    for (const g of granos) {
      const v = vivo(g);
      const al = (v ? g.al : g.al * 0.1) * 0.42;
      if (al < 0.02) continue;
      ctx.globalAlpha = al;
      ctx.fillStyle = g.fill;
      const s = g.s * esc;
      const gx = g.nodo ? porId[g.nodo].ux + g.rx : g.x;
      const gy = g.nodo ? porId[g.nodo].uy + g.ry : g.y;
      const x = vista.cx + gx * vista.R, y = vista.cy + gy * vista.R;
      ctx.fillRect(x - s / 2, y - s / 2, s, s);
    }

    ctx.globalCompositeOperation = "source-over";
    // Conexiones, también en grano, encima del campo
    for (const l of links) {
      if (l.tipo === "cruce" && !verCruces) continue;
      const s = porId[l.source], t = porId[l.target];
      const activa = seleccion && (l.source === seleccion.id || l.target === seleccion.id);
      if (seleccion && !activa) continue;
      const [x1, y1] = px(s.ux, s.uy), [x2, y2] = px(t.ux, t.uy);
      if (l.tipo === "estructura") {
        puntos(ctx, x1, y1, x2, y2, null, null, COLORES[s.n], COLORES[t.n], activa ? 1 : 0.85, 2.8, activa ? 2 : 1.7);
      } else {
        // los cruces se curvan hacia el centro del cuenco
        const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
        const qx = mx + (vista.cx - mx) * 0.45, qy = my + (vista.cy - my) * 0.45;
        puntos(ctx, x1, y1, x2, y2, qx, qy, COLORES[s.n], COLORES[t.n], activa ? 1 : 0.7, activa ? 2.8 : 3.4, activa ? 2 : 1.5);
      }
    }

    dibujarGrupos();

    // Anillo de selección / hover
    for (const id of [hover, seleccion && seleccion.id]) {
      if (!id) continue;
      const d = porId[id];
      const [x, y] = px(d.ux, d.uy);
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

  // Arcos punteados que abrazan cada grupo de dimensiones, con su nombre sobre la línea
  function dibujarGrupos() {
    const r = vista.R * R_ARCO;
    const pad = PASO * 0.34;
    const tam = movil() ? 10 : 12;
    ctx.font = `700 ${tam}px "Helvetica Neue", Helvetica, Arial, sans-serif`;
    if ("letterSpacing" in ctx) ctx.letterSpacing = "2px";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const g of NP_GRUPOS) {
      const vivo = !seleccion || g.n.includes(seleccion.n);
      const a0 = angN(g.n[0]) - pad, a1 = angN(g.n[g.n.length - 1]) + pad;
      // el nombre va entre dos dimensiones, nunca justo encima de una (donde está su etiqueta)
      const am = (a0 + a1) / 2 + (g.n.length % 2 ? PASO / 2 : 0);
      const texto = g.nombre.toUpperCase();
      const medio = (ctx.measureText(texto).width / 2 + 8) / r; // hueco del texto, en radianes
      ctx.fillStyle = BLANCO;
      ctx.globalAlpha = vivo ? 0.7 : 0.18;
      // la línea: puntos a lo largo del arco, con un hueco para el nombre
      const paso = 3 / r;
      for (let a = a0; a <= a1; a += paso) {
        if (Math.abs(a - am) < medio) continue;
        ctx.fillRect(vista.cx + r * Math.cos(a) - 0.8, vista.cy + r * Math.sin(a) - 0.8, 1.6, 1.6);
      }
      // remates hacia dentro en los extremos
      for (const a of [a0, a1]) {
        for (let k = 0; k < 4; k++) {
          const rr = r - k * 3;
          ctx.fillRect(vista.cx + rr * Math.cos(a) - 0.8, vista.cy + rr * Math.sin(a) - 0.8, 1.6, 1.6);
        }
      }
      // el nombre, siguiendo la curva y siempre derecho
      ctx.save();
      ctx.translate(vista.cx + r * Math.cos(am), vista.cy + r * Math.sin(am));
      ctx.rotate(Math.sin(am) > 0 ? am - Math.PI / 2 : am + Math.PI / 2);
      ctx.globalAlpha = vivo ? 0.95 : 0.25;
      ctx.fillText(texto, 0, 0);
      ctx.restore();
    }
    if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
    ctx.globalAlpha = 1;
  }

  const radioToque = (d) => (d.tipo === "nucleo" ? Math.max(14, vista.R * 0.075) : Math.max(10, vista.R * 0.05));

  // ---------- Animación suave del encuadre ----------
  let pendiente = true;
  function bucle() {
    let mueve = false;
    for (const k of ["cx", "cy", "R"]) {
      const dlt = meta[k] - vista[k];
      if (Math.abs(dlt) > 0.3) { vista[k] += dlt * 0.16; mueve = true; } else vista[k] = meta[k];
    }
    for (const d of nodos) {
      if (d.tipo !== "tema") continue;
      const dx = d.tx - d.ux, dy = d.ty - d.uy;
      if (Math.abs(dx) + Math.abs(dy) > 0.0008) { d.ux += dx * 0.09; d.uy += dy * 0.09; mueve = true; }
      else { d.ux = d.tx; d.uy = d.ty; }
    }
    if (mueve || pendiente) { dibujar(); pendiente = false; }
    requestAnimationFrame(bucle);
  }
  const redibujar = () => (pendiente = true);

  // ---------- Etiquetas HTML ----------
  const capa = document.getElementById("etiquetas");
  const etiquetas = nodos.map((d) => {
    const e = document.createElement("div");
    e.className = "et " + d.tipo;
    if (d.tipo === "nucleo") e.innerHTML = `<b><i>DIMENSIÓN </i>${d.n}</b><span>${d.titulo}</span>`;
    else e.textContent = d.titulo;
    capa.appendChild(e);
    return { d, e };
  });

  function pintarEtiquetas() {
    for (const { d, e } of etiquetas) {
      if (d.tipo === "nucleo") {
        const c = Math.cos(d.a), s = Math.sin(d.a);
        const off = vista.R * (R_ARCO - 1) + 12;
        const x = vista.cx + d.ux * vista.R + c * off;
        const y = vista.cy + d.uy * vista.R + s * off;
        const tx = c > 0.35 ? "0%" : c < -0.35 ? "-100%" : "-50%";
        const ty = s > 0.35 ? "0%" : s < -0.35 ? "-100%" : "-50%";
        e.style.textAlign = c > 0.35 ? "left" : c < -0.35 ? "right" : "center";
        e.style.transform = `translate(${x}px, ${y}px) translate(${tx}, ${ty})`;
        e.classList.toggle("tenue", !!seleccion && !resaltados.has(d.id));
        e.classList.toggle("corta", !!seleccion && !resaltados.has(d.id));
      } else {
        const [x, y] = px(d.ux, d.uy);
        e.style.transform = `translate(${x}px, ${y + radioToque(d) * 0.75}px) translate(-50%, 0)`;
        // Los nombres de subtemas aparecen al pasar por ellos o por su núcleo, o al seleccionar
        const h = hover && porId[hover];
        const visible = (seleccion && resaltados.has(d.id)) || d.id === hover ||
          (h && h.tipo === "nucleo" && h.n === d.n);
        e.classList.toggle("oculta", !visible);
        e.classList.toggle("fuerte", d.id === hover || (seleccion && resaltados.has(d.id)));
      }
    }
  }

  // ---------- Interacción ----------
  function nodoEn(x, y) {
    let mejor = null, dm = Infinity;
    for (const d of nodos) {
      const [nx, ny] = px(d.ux, d.uy);
      const dist = Math.hypot(nx - x, ny - y);
      if (dist < radioToque(d) && dist < dm) { mejor = d; dm = dist; }
    }
    return mejor;
  }
  const local = (ev) => { const r = canvas.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; };
  canvas.addEventListener("mousemove", (ev) => {
    const d = nodoEn(...local(ev));
    const id = d ? d.id : null;
    canvas.style.cursor = d ? "pointer" : "default";
    if (id !== hover) { hover = id; redibujar(); }
  });
  canvas.addEventListener("mouseleave", () => { hover = null; redibujar(); });
  canvas.addEventListener("click", (ev) => {
    const d = nodoEn(...local(ev));
    seleccionar(d ? d.id : null);
  });
  addEventListener("resize", () => { medir(); vista = { ...meta }; redibujar(); });

  document.getElementById("ver-cruces").addEventListener("change", (ev) => {
    verCruces = ev.target.checked;
    fijarDestino(verCruces);
    if (typeof pintarNubes === "function") pintarNubes();
    if (seleccion) seleccionar(seleccion.id); else redibujar();
  });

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
    b.innerHTML = `<span class="conex-nombre"><span class="punto" style="background:${COLORES[o.n]}"></span>${o.tipo === "nucleo" ? o.n + ". " : ""}${o.titulo}</span>` +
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
    pTipo.textContent = d.tipo === "nucleo" ? "Dimensión " + d.n + " · " + GRUPOS[d.n].nombre : "Dimensión " + d.n + " · tema";
    pTipo.style.color = COLORES[d.n];
    panel.style.setProperty("--acento", COLORES[d.n]);
    pTitulo.textContent = d.titulo;
    pTexto.textContent = d.texto;
    pConex.innerHTML = "";
    const vs = vecinos[d.id];
    const est = vs.filter((v) => v.link.tipo === "estructura");
    grupo("Temas", d.tipo === "nucleo" ? est : []);
    grupo("Se conecta con", verCruces ? vs.filter((v) => v.link.tipo === "cruce") : []);
    grupo("Pertenece a", d.tipo === "tema" ? est : []);
    panel.hidden = false;
    panel.scrollTop = 0;
  }

  function seleccionar(id) {
    document.getElementById("ayuda").style.opacity = 0;
    document.querySelectorAll(".caja").forEach((b) => b.classList.toggle("activa", b.dataset.id === id));
    if (!id) {
      seleccion = null; resaltados = new Set(); nucleosVivos = null;
      panel.hidden = true; panelAbierto = false;
    } else {
      const d = porId[id];
      seleccion = d;
      resaltados = new Set([id, ...vecinos[id]
        .filter((v) => verCruces || v.link.tipo !== "cruce")
        .map((v) => v.id)]);
      nucleosVivos = new Set([d.n]);
      llenarPanel(d);
      panelAbierto = true;
    }
    calcularMeta();
    redibujar();
  }

  // Ir al grafo y abrir un nodo (desde el grid o desde la síntesis)
  function irA(id) {
    heroe.scrollIntoView({ behavior: "smooth" });
    seleccionar(id);
  }

  // ---------- Grid: una caja por núcleo con su fragmento de nube ----------
  // Cada caja dibuja solo los granos de su núcleo (su sector, su chorro, su nube
  // y las de sus subtemas), encuadrados de cerca, como una vista en miniatura.
  const posGrano = (g, final) => {
    if (!g.nodo) return [g.x, g.y];
    const d = porId[g.nodo];
    return final && d.tipo === "tema" ? [d.tx + g.rx, d.ty + g.ry] : [d.ux + g.rx, d.uy + g.ry];
  };
  const granosDe = {};
  granos.forEach((g) => (granosDe[g.n] = granosDe[g.n] || []).push(g));

  function pintarNube(cv, n) {
    const w = cv.clientWidth, h = cv.clientHeight;
    if (!w || !h) return;
    const r = Math.min(devicePixelRatio || 1, 2);
    cv.width = w * r; cv.height = h * r;
    const c = cv.getContext("2d");
    c.setTransform(r, 0, 0, r, 0, 0);
    c.fillStyle = FONDO;
    c.fillRect(0, 0, w, h);
    const lista = granosDe[n];
    // encuadre: percentiles para que los granos sueltos no abran demasiado la vista
    const xs = [], ys = [];
    for (const g of lista) { const [x, y] = posGrano(g, true); if (g.al > 0.1) { xs.push(x); ys.push(y); } }
    xs.sort((p, q) => p - q); ys.sort((p, q) => p - q);
    const q = (arr, t) => arr[Math.floor(t * (arr.length - 1))];
    const x0 = q(xs, 0.03), x1 = q(xs, 0.97), y0 = q(ys, 0.03), y1 = q(ys, 0.97);
    const esc = Math.min(w / ((x1 - x0) * 1.15), h / ((y1 - y0) * 1.15));
    const ox = w / 2 - ((x0 + x1) / 2) * esc, oy = h / 2 - ((y0 + y1) / 2) * esc;
    const tam = Math.max(0.8, Math.min(1.6, esc / 260));
    c.globalCompositeOperation = "lighter";
    for (const g of lista) {
      const [x, y] = posGrano(g, true);
      c.globalAlpha = g.al * 0.45;
      c.fillStyle = g.fill;
      const s = g.s * tam;
      c.fillRect(ox + x * esc - s / 2, oy + y * esc - s / 2, s, s);
    }
    c.globalCompositeOperation = "source-over";
    // las conexiones del núcleo con sus subtemas, en su color
    const nu = porId["n" + n];
    for (const t of temasDe[n] || []) {
      puntos(c, ox + nu.ux * esc, oy + nu.uy * esc, ox + t.tx * esc, oy + t.ty * esc, null, null,
        COLORES[n], COLORES[n], 0.9, 3, 1.7);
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
    const temas = (temasDe[d.n] || []).map((t) => `<li>${t.titulo}</li>`).join("");
    b.innerHTML = `<canvas class="caja-nube" aria-hidden="true"></canvas>
      <span class="caja-grupo">${GRUPOS[d.n].nombre}</span>
      <span class="caja-num">${d.n}</span>
      <span class="caja-titulo">${d.titulo}</span>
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

  // ---------- Síntesis al final: frases subrayadas por núcleo ----------
  document.querySelectorAll(".sintesis [data-n]").forEach((s) => {
    const n = +s.dataset.n;
    s.style.setProperty("--c", COLORES[n]);
    s.title = "Dimensión " + n + " · " + porId["n" + n].titulo;
    s.tabIndex = 0;
    s.setAttribute("role", "button");
    s.addEventListener("click", () => irA("n" + n));
    s.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); irA("n" + n); } });
  });

  const ayuda = document.getElementById("ayuda");
  setTimeout(() => (ayuda.style.opacity = 0), 9000);

  // El panel pertenece al grafo: si el grafo sale casi del todo de pantalla, se cierra
  new IntersectionObserver(([e]) => { if (!e.isIntersecting && seleccion) seleccionar(null); }, { threshold: 0.15 })
    .observe(heroe);

  medir();
  vista = { ...meta };
  requestAnimationFrame(bucle);
})();
