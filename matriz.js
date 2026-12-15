// Sexta gráfica: facultades y departamentos (filas) × dimensiones (columnas) → ofertas posibles.
// Un círculo por competencia: lleno si la respalda una línea, grupo, programa o enfoque propio; hueco si solo se declara.
window.NP_matriz = function ({ caja, dims, unidades, ofertas, colDim, tinta, alTocar, alPasar }) {
  const NS = "http://www.w3.org/2000/svg";
  const el = (n, at = {}, padre) => { const e = document.createElementNS(NS, n); for (const a in at) e.setAttribute(a, at[a]); if (padre) padre.appendChild(e); return e; };
  const pon = (e, at) => { for (const a in at) e.setAttribute(a, at[a]); };
  const svg = el("svg", { role: "group", "aria-label": "Facultades y departamentos según las dimensiones del núcleo problémico" }, caja);
  const gLineas = el("g", { stroke: tinta, "stroke-opacity": 0.13 }, svg), gHilos = el("g", { fill: "none" }, svg), gNodos = el("g", {}, svg);
  const medida = document.createElement("canvas").getContext("2d");
  const CORTO = ["Epistémica", "Antropológica", "Contextual", "Gobernanza", "Material"];

  const N = {};
  const nodo = (id, clase, nombre, vivos) => {
    const g = el("g", { class: "fl-nodo " + clase, role: "button", tabindex: 0, "aria-label": nombre }, gNodos);
    g.addEventListener("click", () => alTocar(id));
    g.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); alTocar(id); } });
    g.addEventListener("pointerenter", () => alPasar(id));
    g.addEventListener("pointerleave", () => alPasar(null));
    return (N[id] = { id, g, vivos, zona: el("rect", { class: "fl-zona", rx: 8 }, g), t: null });
  };
  const de = (u, n) => u.c.filter((c) => c[0] === n);
  const celda = (u, n) => u.id + "-" + n;
  dims.forEach((d) => {
    const us = unidades.filter((u) => de(u, d.n).length);
    const o = nodo(d.id, "mz-dim", "Dimensión " + d.n + ": " + d.titulo, [d.id, ...us.flatMap((u) => [u.id, celda(u, d.n)]), ...ofertas.filter((f) => f.dims.includes(d.n)).map((f) => f.id)]);
    o.forma = el("rect", { height: 4, rx: 2, fill: colDim[d.n] }, o.g); o.t = el("text", {}, o.g);
  });
  unidades.forEach((u) => {
    const ds = dims.filter((d) => de(u, d.n).length);
    const o = nodo(u.id, "mz-uni", u.titulo, [u.id, ...ds.flatMap((d) => [d.id, celda(u, d.n)]), ...ofertas.filter((f) => f.aporta[u.id]).map((f) => f.id)]);
    o.t = el("text", {}, o.g); o.linea = el("line", {}, gLineas);
    ds.forEach((d) => {
      const cs = de(u, d.n), q = nodo(celda(u, d.n), "mz-celda", `${u.corto}, dimensión ${d.n}: ${cs.length} ${cs.length === 1 ? "competencia" : "competencias"}`, [u.id, d.id, celda(u, d.n)]);
      q.puntos = cs.map((c) => { const p = el("circle", { fill: c[2] === "competencia" ? "#fff" : colDim[d.n], stroke: colDim[d.n], "stroke-width": 1.6 }, q.g); el("title", {}, p).textContent = c[1]; return p; });
    });
    o.vacias = dims.filter((d) => !de(u, d.n).length).map((d) => ({ d, e: el("line", { "stroke-width": 1.5, "stroke-opacity": 2 }, gLineas) }));
  });
  ofertas.forEach((f) => {
    const o = nodo(f.id, "mz-of", "Oferta posible " + f.letra + ": " + f.titulo, [f.id, ...Object.entries(f.aporta).flatMap(([u, [, ds]]) => [u, ...ds.map((n) => u + "-" + n)]), ...f.dims.map((n) => "d" + n)]);
    o.forma = el("circle", { r: 12, fill: colDim[f.dims[0]] }, o.g);
    o.l = el("text", { class: "mz-letra", "text-anchor": "middle", y: 4.5, "font-size": 12.5, "font-weight": 700 }, o.g); o.l.textContent = f.letra;
    o.t = el("text", {}, o.g);
    o.hilos = Object.entries(f.aporta).map(([u, [que]]) => ({ u, p: el("path", { class: "fl-hilo", stroke: colDim[f.dims[0]], "stroke-width": /Lidera/.test(que) ? 2.6 : 1.3 }, gHilos) }));
  });
  const rotulo = el("text", { class: "mz-rotulo", "font-size": 11, "font-weight": 700 }, gNodos); rotulo.textContent = "OFERTAS POSIBLES";

  function escribir(t, texto, { ancho, tam, peso, x = 0, ancla = "start", pie, abajo }) {
    t.textContent = ""; if (!texto) return;
    medida.font = `${peso} ${tam}px "Helvetica Neue", Helvetica, Arial, sans-serif`;
    const ls = []; let l = "";
    for (const w of texto.split(" ")) { const p = l ? l + " " + w : w; if (l && medida.measureText(p).width > ancho) { ls.push(l); l = w; } else l = p; }
    ls.push(l);
    const alto = tam * 1.18, n = ls.length + (pie ? 1 : 0);
    pon(t, { "font-size": tam, "font-weight": peso, "text-anchor": ancla });
    ls.forEach((s, i) => { el("tspan", { x, y: abajo ? -(ls.length - 1 - i) * alto : (i - (n - 1) / 2) * alto + tam * 0.35 }, t).textContent = s; });
    if (pie) el("tspan", { x, y: ((n - 1) / 2) * alto + tam * 0.35 + 1, class: "fl-pie", "font-size": tam - 3 }, t).textContent = pie;
  }
  const en = (o, x, y) => o.g.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);

  // ---------- Acomodo: cambia de ancho con suavidad al abrir el panel ----------
  let W = 0, H = 0, g = null, meta = null, cuadro = 0;
  function encuadrar(nw, nh, panel, ya) {
    W = nw; H = nh; pon(svg, { viewBox: `0 0 ${W} ${H}` });
    const movil = W <= 760, util = movil ? W : W - (panel ? 462 : 28);
    const aO = movil ? 0 : util > 1040 ? Math.min(276, util * 0.22) : 28, hueco = movil ? 12 : aO > 60 ? 120 : 84;
    meta = {
      movil, mini: movil && panel, aO, x0: movil ? 92 : 168, x1: util - aO - hueco, xO: util - aO + 8,
      y0: movil ? (panel ? 166 : 188) : 262, y1: H - (movil ? (panel ? H * 0.62 + 6 : 34 * Math.ceil(ofertas.length / 2) + 62) : 66),
    };
    if (ya || !g || g.movil !== movil || matchMedia("(prefers-reduced-motion: reduce)").matches) { g = { ...meta }; acomodar(); }
    else if (!cuadro) cuadro = requestAnimationFrame(mover);
  }
  function mover() {
    let falta = 0;
    for (const c in meta) if (typeof meta[c] === "number") { const d = meta[c] - g[c]; if (Math.abs(d) > 0.5) { g[c] += d * 0.2; falta = 1; } else g[c] = meta[c]; } else g[c] = meta[c];
    acomodar(); cuadro = falta ? requestAnimationFrame(mover) : 0;
  }
  function acomodar() {
    const { movil, mini, aO, x0, x1, xO, y0, y1 } = g, cw = (x1 - x0) / dims.length, fh = (y1 - y0) / unidades.length;
    const r = Math.max(2, Math.min(7, fh * 0.13, cw * 0.075)), sp = r * 2 + (movil ? 2.5 : 5), porFila = Math.max(1, Math.floor((cw - (movil ? 6 : 26)) / sp));
    dims.forEach((d, i) => {
      const o = N[d.id], a = cw - (movil ? 6 : 22);
      en(o, x0 + i * cw, y0 - 12);
      pon(o.forma, { width: a, y: 4 });
      escribir(o.t, mini ? String(d.n) : movil ? CORTO[i] : d.titulo, { ancho: movil ? 99 : a, tam: movil ? (mini ? 9 : 7.4) : cw < 130 ? 11.5 : 13, peso: 600, abajo: true });
      const z = movil ? 22 : 62; pon(o.zona, { x: -4, y: -z, width: cw - 8, height: z + 12 });
    });
    unidades.forEach((u, i) => {
      const o = N[u.id], y = y0 + (i + 0.5) * fh;
      en(o, movil ? 16 : 28, y);
      const prop = u.c.filter((c) => c[2] !== "competencia").length;
      escribir(o.t, u.corto, { ancho: 200, tam: mini ? Math.min(9.5, fh * 0.75) : movil ? 11.5 : 15, peso: 600, pie: movil || fh < 40 ? "" : prop ? prop + " con respaldo propio" : "" });
      pon(o.zona, { x: -8, y: -fh / 2 + 2, width: x0 - (movil ? 18 : 34), height: fh - 4 });
      pon(o.linea, { x1: movil ? 16 : 28, x2: x1, y1: y0 + (i + 1) * fh, y2: y0 + (i + 1) * fh });
      dims.forEach((d, j) => {
        const q = N[celda(u, d.n)]; if (!q) return;
        en(q, x0 + j * cw, y);
        const filas = Math.ceil(q.puntos.length / porFila);
        q.puntos.forEach((p, n) => pon(p, { r, cx: r + 1 + (n % porFila) * sp, cy: (Math.floor(n / porFila) - (filas - 1) / 2) * sp }));
        pon(q.zona, { x: -5, y: -fh / 2 + 2, width: cw - 8, height: fh - 4 });
      });
      o.vacias.forEach(({ d, e }) => { const x = x0 + (d.n - 1) * cw + 1; pon(e, { x1: x, x2: x + r * 1.6, y1: y, y2: y }); });
    });
    const t0 = movil ? y1 + 22 : 104, alto = movil ? 34 : (H - 66 - t0) / ofertas.length, letras = !movil && aO < 120;
    rotulo.style.display = mini || letras ? "none" : "";
    pon(rotulo, { x: movil ? 16 : xO - 12, y: movil ? y1 + 18 : t0 - 12 });
    ofertas.forEach((f, i) => {
      const o = N[f.id], x = movil ? 28 + (i % 2) * ((W - 16) / 2) : xO, y = movil ? t0 + 21 + Math.floor(i / 2) * alto : t0 + (i + 0.5) * alto;
      o.g.style.display = mini ? "none" : "";
      en(o, x, y);
      escribir(o.t, letras ? "" : f.titulo, { ancho: movil ? W / 2 - 54 : aO - 26, tam: movil ? 10 : alto < 56 ? 13 : 14, peso: 600, x: 19, pie: movil || alto < 60 ? "" : Object.keys(f.aporta).length + " unidades" });
      pon(o.zona, { x: -16, y: -alto / 2 + 1, width: movil ? W / 2 - 14 : aO > 60 ? aO + 14 : 32, height: alto - 2 });
      o.hilos.forEach(({ u, p }) => {
        p.style.display = movil ? "none" : "";
        const ya = y0 + (unidades.findIndex((q) => q.id === u) + 0.5) * fh, xa = x1 - 10, xb = x - 15, c = (xb - xa) * 0.5;
        p.setAttribute("d", `M${xa.toFixed(1)} ${ya.toFixed(1)}C${(xa + c).toFixed(1)} ${ya.toFixed(1)} ${(xb - c).toFixed(1)} ${y.toFixed(1)} ${xb.toFixed(1)} ${y.toFixed(1)}`);
      });
    });
  }

  // ---------- Resaltado ----------
  let marcado;
  function marcar(id) {
    if (id === marcado) return;
    marcado = id;
    let v = N[id] ? N[id].vivos : null;
    if (id && !v) v = unidades.flatMap((u) => u.c.filter((c) => c[4].includes(id.slice(1))).flatMap((c) => [u.id, celda(u, c[0]), "d" + c[0]])); // una variable
    const vivos = new Set(v || []);
    svg.classList.toggle("hay", !!id);
    for (const o of Object.values(N)) {
      o.g.classList.toggle("viva", vivos.has(o.id));
      if (o.hilos) o.hilos.forEach((h) => h.p.classList.toggle("viva", vivos.has(o.id) && vivos.has(h.u)));
    }
  }
  return { encuadrar, marcar };
};
