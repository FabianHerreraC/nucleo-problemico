// Cuarta gráfica: del núcleo problémico a los lineamientos de IA.
// De izquierda a derecha: los tres ejes → las cinco dimensiones → las 33 variables → los nueve lineamientos.
// Todo es SVG: se puede tocar, recorrer con teclado y sale nítido en el PDF.
window.NP_flujo = function ({ caja, nodos, temasDe, lineamientos, ejes, colEjes, colDim, tinta, alTocar, alPasar }) {
  const NS = "http://www.w3.org/2000/svg";
  const el = (n, at = {}, padre) => { const e = document.createElementNS(NS, n); for (const a in at) e.setAttribute(a, at[a]); if (padre) padre.appendChild(e); return e; };
  const svg = el("svg", { role: "group", "aria-label": "Del núcleo problémico a los nueve lineamientos de IA" }, caja);
  const gHilos = el("g", { fill: "none" }, svg), gNodos = el("g", {}, svg);
  const medida = document.createElement("canvas").getContext("2d");
  const dims = nodos.filter((d) => d.tipo === "nucleo"), vars = dims.flatMap((d) => temasDe[d.n]);
  const linsDe = Object.fromEntries(vars.map((v) => [v.id, lineamientos.filter((l) => l.orienta[v.id])]));

  // ---------- Nodos ----------
  const N = {};
  const nodo = (id, clase, dato, nombre) => {
    const g = el("g", { class: "fl-nodo " + clase }, gNodos);
    if (nombre) {
      g.setAttribute("role", "button"); g.setAttribute("tabindex", "0"); g.setAttribute("aria-label", nombre);
      g.addEventListener("click", () => alTocar(id));
      g.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); alTocar(id); } });
      g.addEventListener("pointerenter", () => alPasar(id));
      g.addEventListener("pointerleave", () => alPasar(null));
    }
    const o = (N[id] = { id, g, dato, x: 0, y: 0, h: 0, tx: 0, ty: 0, th: 0 });
    if (nombre) o.zona = el("rect", { class: "fl-zona" }, g);
    return o;
  };
  ejes.forEach((n, i) => { const o = nodo("e" + i, "fl-eje", { titulo: n }); o.forma = el("circle", { r: 7, fill: colEjes[i] }, o.g); o.t = el("text", { fill: colEjes[i] }, o.g); });
  dims.forEach((d) => { const o = nodo(d.id, "fl-dim", d, "Dimensión " + d.n + ": " + d.titulo); o.forma = el("rect", { width: 7, rx: 3.5, x: -3.5, fill: colDim[d.n] }, o.g); o.t = el("text", {}, o.g); });
  vars.forEach((d) => {
    const libre = !linsDe[d.id].length;
    const o = nodo(d.id, "fl-var" + (libre ? " fl-libre" : ""), d, "Variable " + d.num + ": " + d.titulo + (libre ? ". Sin lineamiento directo" : ""));
    o.forma = el("circle", { r: 3.6, stroke: colDim[d.n], "stroke-width": 1.5, fill: libre ? "#fff" : colDim[d.n] }, o.g); o.t = el("text", {}, o.g);
  });
  lineamientos.forEach((l) => { const o = nodo(l.id, "fl-lin", l, "Lineamiento " + l.num + ": " + l.titulo); o.forma = el("rect", { width: 7, rx: 3.5, x: -3.5, fill: tinta }, o.g); o.t = el("text", {}, o.g); });

  // ---------- Hilos: da y db reparten los enganches a lo largo de cada barra ----------
  const hilos = [];
  const hilo = (a, b, da, db, at, clase) => hilos.push({ a: N[a], b: N[b], da, db, p: el("path", { class: clase, ...at }, gHilos) });
  dims.forEach((d) => {
    const total = d.m.reduce((s, m) => s + m, 0); let ac = 0;
    [1, 2, 0].forEach((i) => { // psicosocial arriba, cultural en medio, bio abajo
      hilo("e" + i, d.id, 0, (ac + d.m[i] / 2) / total - 0.5, { stroke: colEjes[i], "stroke-width": 1 + d.m[i] * 11, "stroke-opacity": 0.07 + d.m[i] * 0.2 }, "fl-banda");
      ac += d.m[i];
    });
    temasDe[d.n].forEach((v, j, todos) => hilo(d.id, v.id, (j + 0.5) / todos.length - 0.5, 0, { stroke: colDim[d.n], "stroke-width": 1.5 }, "fl-hilo"));
  });
  lineamientos.forEach((l) => {
    const vs = vars.filter((v) => l.orienta[v.id]);
    vs.forEach((v, j) => hilo(v.id, l.id, 0, (j + 0.5) / vs.length - 0.5, { stroke: colDim[v.n], "stroke-width": 1.7 }, "fl-hilo"));
  });

  // ---------- Textos con salto de línea ----------
  function escribir(t, texto, { ancho, tam, peso, x, ancla, num, pie, arriba }) {
    t.textContent = "";
    if (!texto) return;
    medida.font = `${peso} ${tam}px "Helvetica Neue", Helvetica, Arial, sans-serif`;
    const ls = []; let l = "";
    for (const w of ((num ? num + " " : "") + texto).split(" ")) { const p = l ? l + " " + w : w; if (l && medida.measureText(p).width > ancho) { ls.push(l); l = w; } else l = p; }
    ls.push(l);
    const alto = tam * 1.18, n = ls.length + (pie ? 1 : 0);
    t.setAttribute("font-size", tam); t.setAttribute("font-weight", peso); t.setAttribute("text-anchor", ancla);
    ls.forEach((s, i) => {
      const y = arriba ? arriba - (ls.length - 1 - i) * alto : (i - (n - 1) / 2) * alto + tam * 0.35;
      const sp = el("tspan", { x, y }, t);
      if (num && i === 0) { el("tspan", { class: "fl-num" }, sp).textContent = num; sp.appendChild(document.createTextNode(s.slice(num.length))); } else sp.textContent = s;
    });
    if (pie) el("tspan", { x, y: ((n - 1) / 2) * alto + tam * 0.35 + 1, class: "fl-pie", "font-size": Math.max(8, tam - 2.5) }, t).textContent = pie;
  }

  // ---------- Acomodo ----------
  let W = 0, H = 0, animando = false;
  function encuadrar(nw, nh, panel, ya) {
    W = nw; H = nh;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    const movil = W <= 760, mini = movil && panel;
    const der = !movil && panel ? 462 : movil ? 12 : 28, util = W - der;
    const conEjes = !movil && util > 1060, nombres = !movil && util > 820;
    const abajo = movil ? (panel ? H * 0.62 + 8 : 58) : 58;
    // columnas
    const xE = 60, xD = mini ? 30 : movil ? 92 : conEjes ? Math.max(300, util * 0.25) : 168;
    const xV = mini ? W * 0.45 : movil ? 176 : conEjes ? util * 0.44 : nombres ? util * 0.38 : util * 0.46;
    const aL = mini ? 0 : movil ? 96 : Math.min(250, util * 0.22), xL = mini ? W - 30 : util - aL - 14;
    const techoV = movil ? 164 : xV > 530 ? 48 : 184, techoL = movil ? 164 : 64, techoD = movil ? 164 : 200;
    // variables: una fila cada una, con aire entre dimensiones
    const HUECO = 0.9, filas = vars.length + (dims.length - 1) * HUECO, paso = (H - abajo - techoV) / filas;
    let f = 0.5;
    const pon = (o, x, y, h = 0) => { o.tx = x; o.ty = y; o.th = h; if (ya) { o.x = x; o.y = y; o.h = h; } };
    const tamV = mini ? 0 : Math.max(8, Math.min(movil ? 10 : 11.5, paso * 0.68));
    dims.forEach((d) => {
      temasDe[d.n].forEach((v) => {
        const o = N[v.id]; pon(o, xV, techoV + f * paso); f++;
        o.forma.setAttribute("r", mini ? 1.6 : Math.min(3.6, paso * 0.24));
        escribir(o.t, mini ? "" : nombres ? v.titulo : v.num, { ancho: 999, tam: tamV, peso: 400, x: 9, ancla: "start", num: nombres ? v.num : "" });
        const bw = mini ? 0 : o.t.getBBox().width;
        Object.entries({ x: -12, y: -paso / 2, width: bw + 26, height: Math.max(4, paso) }).forEach(([a, b]) => o.zona.setAttribute(a, b));
        o.sale = mini ? 4 : bw + 15; // los hilos salen después del nombre
      });
      f += HUECO;
    });
    // barras de dimensiones y lineamientos, con alto según cuántas variables tocan
    const columna = (ids, pesos, x, techo, minimo) => {
      const alto = H - abajo - techo, u = (alto * 0.62) / pesos.reduce((a, b) => a + b, 0);
      const hs = pesos.map((p) => Math.max(minimo, p * u)), suma = hs.reduce((a, b) => a + b, 0), aire = (alto - suma) / ids.length;
      let y = techo + aire / 2;
      ids.forEach((id, i) => { pon(N[id], x, y + hs[i] / 2, hs[i]); y += hs[i] + aire; });
    };
    columna(dims.map((d) => d.id), dims.map((d) => temasDe[d.n].length), xD, techoD, 10);
    columna(lineamientos.map((l) => l.id), lineamientos.map((l) => Object.keys(l.orienta).length), xL, techoL, mini ? 4 : 16);
    dims.forEach((d) => {
      const o = N[d.id];
      escribir(o.t, mini ? "" : d.titulo, { ancho: movil ? 72 : conEjes ? 118 : 128, tam: movil ? 9 : 12.5, peso: 600, x: -11, ancla: "end" });
      const a = movil ? 84 : 140; Object.entries({ x: -a, y: -Math.max(o.th, 60) / 2, width: a + 10, height: Math.max(o.th, 60) }).forEach(([k, v]) => o.zona.setAttribute(k, v));
    });
    lineamientos.forEach((l) => {
      const o = N[l.id], c = Object.keys(l.orienta).length, z = mini ? 12 : Math.max(o.th, movil ? 44 : 50);
      escribir(o.t, mini ? "" : l.titulo, { ancho: aL - 4, tam: movil ? 10 : H < 760 ? 13 : 14.5, peso: 600, x: 12, ancla: "start", num: l.num, pie: movil ? "" : "orienta " + c + " variables" });
      Object.entries({ x: -10, y: -z / 2, width: aL + 22, height: z }).forEach(([k, v]) => o.zona.setAttribute(k, v));
    });
    [1, 2, 0].forEach((i, j) => {
      const o = N["e" + i], a = techoD + 30, b = H - abajo - 30;
      pon(o, xE, a + ((b - a) * (j + 0.5)) / 3);
      o.g.style.display = conEjes ? "" : "none";
      escribir(o.t, ejes[i].toUpperCase(), { ancho: 200, tam: 10.5, peso: 700, x: 0, ancla: "middle", arriba: -15 });
    });
    svg.classList.toggle("sin-ejes", !conEjes);
    if (ya || matchMedia("(prefers-reduced-motion: reduce)").matches) { Object.values(N).forEach((o) => { o.x = o.tx; o.y = o.ty; o.h = o.th; }); trazar(); }
    else if (!animando) { animando = true; requestAnimationFrame(mover); }
  }
  function mover() {
    let falta = 0;
    for (const o of Object.values(N)) for (const [c, t] of [["x", "tx"], ["y", "ty"], ["h", "th"]]) {
      const d = o[t] - o[c]; if (Math.abs(d) > 0.3) { o[c] += d * 0.16; falta = 1; } else o[c] = o[t];
    }
    trazar();
    animando = !!falta; if (falta) requestAnimationFrame(mover);
  }
  function trazar() {
    for (const o of Object.values(N)) {
      o.g.setAttribute("transform", `translate(${o.x.toFixed(1)} ${o.y.toFixed(1)})`);
      if (o.forma.tagName === "rect") { o.forma.setAttribute("y", -o.h / 2); o.forma.setAttribute("height", Math.max(0, o.h)); }
    }
    for (const { a, b, da, db, p } of hilos) {
      const x1 = a.x + (a.sale && b.dato.tipo === "lineamiento" ? a.sale : 4), y1 = a.y + da * a.h, x2 = b.x - 5, y2 = b.y + db * b.h, c = (x2 - x1) * 0.5;
      p.setAttribute("d", `M${x1.toFixed(1)} ${y1.toFixed(1)}C${(x1 + c).toFixed(1)} ${y1.toFixed(1)} ${(x2 - c).toFixed(1)} ${y2.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`);
    }
  }

  // ---------- Resaltado: desde lo elegido, el recorrido completo en ambos sentidos ----------
  let marcado;
  function marcar(id) {
    if (id === marcado) return;
    marcado = id;
    svg.classList.toggle("hay", !!id);
    const vivos = new Set();
    if (id && N[id]) {
      const d = N[id].dato;
      const vs = d.tipo === "nucleo" ? temasDe[d.n] : d.tipo === "tema" ? [d] : vars.filter((v) => d.orienta[v.id]);
      vivos.add(id);
      vs.forEach((v) => { vivos.add(v.id); vivos.add("d" + v.n); if (d.tipo !== "lineamiento") linsDe[v.id].forEach((l) => vivos.add(l.id)); });
      ejes.forEach((_, i) => vivos.add("e" + i));
    }
    for (const o of Object.values(N)) o.g.classList.toggle("viva", vivos.has(o.id));
    for (const h of hilos) h.p.classList.toggle("viva", vivos.has(h.a.id) && vivos.has(h.b.id));
  }
  return { encuadrar, marcar };
};
