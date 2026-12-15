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

  // Colores base: los de la página oscura, o los de la clara si data.js define NP_TEMA
  const TEMA = window.NP_TEMA || { fondo: "#0b0b0d", tinta: "#ffffff", grano: "rgb(244,244,242)", grano2: "rgb(206,206,212)", mezcla: "lighter" };
  const FONDO = TEMA.fondo;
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
  const BLANCO = TEMA.grano, GRIS = TEMA.grano2;
  nodos.forEach((d) => {
    const esN = d.tipo === "nucleo";
    const cant = esN ? 1900 : 380, sigma = esN ? 0.034 : 0.021;
    for (let i = 0; i < cant; i++) {
      const gx = gauss(), gy = gauss(), gz = gauss();
      const g = Math.hypot(gx, gy, gz);
      granos.push({
        p: [d.m[0] + gx * sigma, d.m[1] + gy * sigma, d.m[2] + gz * sigma],
        id: d.id, n: d.n, o: [gx, gy, gz], s: 0.7 + rnd() * 1.1,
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
        id: l.target, n: porId[l.source].n, l, t, s: 0.6 + rnd() * 0.8, al: 0.12 + rnd() * 0.22, fill: GRIS,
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

  // ---------- Mapa radial 2D ----------
  // Al centro, Bio, Psicosocial y Cultural; un anillo con las dimensiones y otro con sus variables.
  // Las posiciones (d.r) van en unidades del anillo exterior. El giro del anillo se elige para que
  // cada dimensión quede del lado de los ejes en los que más pesa.
  const POLOS = [Math.PI / 6, -Math.PI / 2, (5 * Math.PI) / 6]; // bio, psicosocial, cultural: igual que en el cubo
  const R_POLO = 0.17, R_DIM = 0.6;
  const polar = (a, rad) => [Math.cos(a) * rad, Math.sin(a) * rad];
  (function ubicarRadial() {
    const dims = nodos.filter((d) => d.tipo === "nucleo"), HUECO = 0.9;
    const paso = (Math.PI * 2) / (nodos.length - dims.length + dims.length * HUECO);
    let acum = 0;
    const centro = {};
    dims.forEach((d) => { const c = temasDe[d.n].length; centro[d.n] = -(acum + c / 2) * paso; acum += c + HUECO; });
    let mejor = 0, costo = Infinity;
    for (let g = 0; g < 360; g++) {
      const f = (g * Math.PI) / 180;
      const c = dims.reduce((s, d) => s - d.m.reduce((q, m, i) => q + m * Math.cos(centro[d.n] + f - POLOS[i]), 0), 0);
      if (c < costo) { costo = c; mejor = f; }
    }
    const giro = (a) => Math.atan2(Math.sin(a), Math.cos(a));
    const tira = (d) => Math.atan2(...[1, 0].map((e) => d.m.reduce((s, m, i) => s + m * polar(POLOS[i], 1)[e], 0)));
    dims.forEach((d) => {
      const a0 = centro[d.n] + mejor, vs = temasDe[d.n];
      d.a = giro(a0); d.r = polar(a0, R_DIM);
      // dentro de su dimensión, cada variable se acerca al eje que más la atrae
      [...vs].sort((x, y) => giro(tira(x) - a0) - giro(tira(y) - a0)).forEach((t, i) => {
        const a = a0 + (i - (vs.length - 1) / 2) * paso;
        t.a = giro(a); t.r = polar(a, 1);
      });
    });
  })();
  const curva = (a, c, b, t) => { const u = 1 - t; return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]; };
  // punto de control de cada línea: las ramas salen hacia afuera; los cruces se curvan hacia el centro
  links.forEach((l) => {
    const a = porId[l.source].r, b = porId[l.target].r;
    l.c = l.tipo === "estructura" ? polar(porId[l.target].a, 0.74) : [(a[0] + b[0]) * 0.22, (a[1] + b[1]) * 0.22];
  });

  // ---------- Estado ----------
  let modo = "cubo", radial = false, k = 0; // k: 0 = cubo, 1 = radial; entre los dos se interpola
  let vistaR = { cx: 0, cy: 0, R: 100, T: 100 }, metaR = { cx: 0, cy: 0, R: 100, T: 100 };
  const enR = (q) => [vistaR.cx + q[0] * vistaR.R, vistaR.cy + q[1] * vistaR.R];
  const suave = (t) => t * t * (3 - 2 * t);
  function mezclar(p3, q) { // posición en pantalla entre el cubo y el mapa radial
    if (!k) return p3;
    const e = suave(k), [x, y] = enR(q);
    return [p3[0] + (x - p3[0]) * e, p3[1] + (y - p3[1]) * e, p3[2] * (1 - e), p3[3] + (1 - p3[3]) * e];
  }
  // ---------- Molécula 3D ----------
  // Posiciones en unidades propias; gira con la misma cámara del cubo. La pinta molecula.js.
  const M_POLO = 0.74, M_DIM = 0.44, M_VAR = 0.11;
  const molPolos = POLOS.map((a) => [Math.cos(a) * 0.46, -Math.sin(a) * 0.46, 0]);
  const norma = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
  const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  nodos.filter((d) => d.tipo === "nucleo").forEach((d, i) => {
    const u = norma([Math.cos(d.a), -Math.sin(d.a), [0.45, 0.7, -0.6, 0.5, -0.85][i]]); // cada átomo del lado de sus ejes
    d.mol = u.map((x) => x * 2.1);
    // las variables brotan hacia afuera, repartidas en un casquete alrededor del átomo
    const e1 = norma(cruz(u, [0.2, 0.9, 0.35])), e2 = cruz(u, e1), vs = temasDe[d.n];
    vs.forEach((t, j) => {
      const ang = Math.acos(1 - (j + 0.5) / vs.length * 1.05), az = j * 2.39996;
      t.mol = d.mol.map((x, q) => x + 0.95 * (u[q] * Math.cos(ang) + Math.sin(ang) * (e1[q] * Math.cos(az) + e2[q] * Math.sin(az))));
    });
  });
  // ---------- Esfera 3D ----------
  // El mapa radial con volumen: los tres ejes al centro (siempre de frente), las dimensiones a media
  // altura y las 33 variables repartidas sobre la superficie, cada grupo junto a su dimensión.
  const R_DIM3 = 0.56;
  (function ubicarEsfera() {
    const dims = nodos.filter((d) => d.tipo === "nucleo"), vs = nodos.filter((d) => d.tipo === "tema");
    vs.forEach((t) => (t.esf = norma(t.mol)));
    for (let it = 0; it < 500; it++) {
      const iman = Object.fromEntries(dims.map((d) => [d.n, norma(temasDe[d.n].reduce((s, t) => s.map((x, q) => x + t.esf[q]), [0, 0, 0]))]));
      const paso = 0.03 * (1 - it / 520);
      const nuevos = vs.map((t) => {
        const fz = iman[t.n].map((x) => x * 1.1);
        for (const o of vs) {
          if (o === t) continue;
          const dl = t.esf.map((x, q) => x - o.esf[q]), d2 = dl[0] ** 2 + dl[1] ** 2 + dl[2] ** 2 + 0.002, w = (o.n === t.n ? 0.16 : 0.24) / d2;
          for (let q = 0; q < 3; q++) fz[q] += dl[q] * w;
        }
        return norma(t.esf.map((x, q) => x + fz[q] * paso));
      });
      vs.forEach((t, i) => (t.esf = nuevos[i]));
    }
    dims.forEach((d) => (d.esf = norma(temasDe[d.n].reduce((s, t) => s.map((x, q) => x + t.esf[q]), [0, 0, 0])).map((x) => x * R_DIM3)));
    links.forEach((l) => {
      const a = porId[l.source].esf, b = porId[l.target].esf;
      l.ce = l.tipo === "estructura" ? norma(a.map((x, q) => x + b[q] * 0.5)).map((x) => x * 0.84) : a.map((x, q) => (x + b[q]) * 0.26);
    });
  })();
  let ke = 0, giroA = null; // ke: 0 = otra gráfica, 1 = esfera; giroA: a dónde gira para mostrar lo elegido
  const vEsf = () => ({ cx: vistaR.cx, cy: vistaR.cy, esc: vistaR.T * (movil() ? 0.84 : 0.83) });
  const enEsf = (p) => enMol(p, vEsf());
  const poloEsf = (i) => { const v = vEsf(), q = polar(POLOS[i], 0.15); return [v.cx + q[0] * v.esc, v.cy + q[1] * v.esc, 0, 1]; };
  const aEsfera = (a, b) => { const e = suave(ke); return a.map((x, i) => x + (b[i] - x) * e); };
  function dibujarEsfera(e) {
    const v = vEsf();
    // superficie: paralelos y meridianos punteados, más tenues por detrás
    const [bx, by] = [v.cx, v.cy], borde = v.esc * 1.025;
    const som = ctx.createRadialGradient(bx - borde * 0.35, by - borde * 0.4, borde * 0.2, bx, by, borde);
    som.addColorStop(0, `rgba(${rgb(TEMA.tinta).join(",")},0)`); som.addColorStop(0.75, `rgba(${rgb(TEMA.tinta).join(",")},.025)`); som.addColorStop(1, `rgba(${rgb(TEMA.tinta).join(",")},.1)`);
    ctx.globalAlpha = e; ctx.fillStyle = som;
    ctx.beginPath(); ctx.arc(bx, by, borde, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = TEMA.tinta;
    const punto = (p) => { const [x, y, z] = enEsf(p); ctx.globalAlpha = e * (z > 0 ? 0.2 + z * 0.14 : 0.08); ctx.fillRect(x - 0.6, y - 0.6, 1.2, 1.2); };
    for (const la of [-60, -30, 0, 30, 60]) {
      const a = (la * Math.PI) / 180, c = Math.cos(a), n = Math.round((v.esc * c * Math.PI * 2) / 8);
      for (let i = 0; i < n; i++) { const t = (i / n) * Math.PI * 2; punto([Math.cos(t) * c, Math.sin(a), Math.sin(t) * c]); }
    }
    for (let m = 0; m < 6; m++) {
      const lo = (m * Math.PI) / 6, n = Math.round((v.esc * Math.PI * 2) / 8);
      for (let i = 0; i < n; i++) { const t = (i / n) * Math.PI * 2; punto([Math.cos(t) * Math.cos(lo), Math.sin(t), Math.cos(t) * Math.sin(lo)]); }
    }
    for (let i = 0; i < 3; i++) {
      const [x, y] = poloEsf(i), col = rgb(EJE_C[i]).join(","), rad = v.esc * 0.3;
      const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
      g.addColorStop(0, `rgba(${col},.4)`); g.addColorStop(0.55, `rgba(${col},.17)`); g.addColorStop(1, `rgba(${col},0)`);
      ctx.globalAlpha = e; ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.fill();
    }
    for (const d of nodos) {
      if (d.tipo !== "nucleo") continue;
      const vivo = !seleccion || resaltados.has(d.id), b = enEsf(d.esf), q = enEsf(d.esf.map((x) => x * 0.55));
      d.m.forEach((m, i) => puntosCurva(ctx, poloEsf(i), q, b, EJE_C[i], EJE_C[i], e * (vivo ? (0.15 + m * 0.75) * profundidad(b[2]) : 0.06), 5.5 - m * 2.5, 0.8 + m * 1.9));
    }
    ctx.globalAlpha = 1;
  }
  const CENTRO = NP_MODELO;
  let molecula = null, km = 0; // km: 0 = cubo o radial, 1 = molécula
  const vMol = () => ({ cx: vistaR.cx, cy: vistaR.cy, esc: vistaR.T / 3 });
  function enMol(p, v = vMol()) {
    const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
    const x = p[0] * cy + p[2] * sy, z1 = -p[0] * sy + p[2] * cy, y = p[1] * cp - z1 * sp, z = p[1] * sp + z1 * cp;
    const dist = H / 2 / (v.esc * Math.tan(Math.PI / 12)), f = dist / (dist - z);
    return [v.cx + x * f * v.esc, v.cy - y * f * v.esc, z, f];
  }
  const fundir = (a, b) => { const e = suave(km); return a.map((x, i) => x + (b[i] - x) * e); };
  function posNodo(d) {
    if (d === CENTRO) return enMol([0, 0, 0]);
    if (km === 1) return enMol(d.mol);
    if (ke === 1 && !km) return enEsf(d.esf);
    let p = mezclar(proyectar(d.m, cam, vista), d.r);
    if (ke) p = aEsfera(p, enEsf(d.esf));
    return km ? fundir(p, enMol(d.mol)) : p;
  }
  const vecinos = {};
  nodos.forEach((d) => (vecinos[d.id] = []));
  links.forEach((l) => {
    vecinos[l.source].push({ id: l.target, link: l });
    vecinos[l.target].push({ id: l.source, link: l });
  });
  // el modelo central solo existe como nodo en la molécula
  porId[CENTRO.id] = CENTRO;
  vecinos[CENTRO.id] = nodos.filter((d) => d.tipo === "nucleo").map((d) => ({ id: d.id, link: { tipo: "enlace" } }));
  // los lineamientos solo son nodos en la cuarta gráfica
  const LINS = window.NP_LINEAMIENTOS || [];
  LINS.forEach((l) => {
    porId[l.id] = l;
    vecinos[l.id] = Object.entries(l.orienta).map(([id, por]) => ({ id, link: { tipo: "orienta", por } }));
    vecinos[l.id].forEach((v) => vecinos[v.id].push({ id: l.id, link: { tipo: "lineamiento", por: v.link.por } }));
  });
  // las facultades, sus cruces con cada dimensión y las ofertas solo son nodos en la sexta gráfica
  const UNIS = window.NP_FACULTADES || [], OFERTAS = window.NP_OFERTAS || [];
  const propia = (c) => c[2] !== "competencia";
  UNIS.forEach((u) => {
    porId[u.id] = Object.assign(u, { tipo: "unidad" }); vecinos[u.id] = [];
    [1, 2, 3, 4, 5].forEach((n) => { if (u.c.some((c) => c[0] === n)) { const id = u.id + "-" + n; porId[id] = { id, tipo: "celda", u, n }; vecinos[id] = []; } });
  });
  OFERTAS.forEach((o) => { porId[o.id] = Object.assign(o, { tipo: "oferta" }); vecinos[o.id] = []; });
  const SOLO_EN = { lineamiento: "lineamientos", unidad: "facultades", celda: "facultades", oferta: "facultades" };
  let flujo = null, matriz = null, tFlujo = 0;
  const enSVG = () => (modo === "lineamientos" ? flujo : modo === "facultades" ? matriz : null);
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
    // el radial deja alrededor el espacio de los nombres (en el celular solo van los números)
    const ah2 = H - (movil() ? 150 : 44) - (movil() && panelAbierto ? H * 0.62 : 44);
    const total = movil() ? Math.min(W - 24, ah2) / 2 : Math.min(aw, ah2) / 2;
    metaR = { cx: izq + aw / 2, cy: (movil() ? 150 : 44) + ah2 / 2, T: total, R: Math.max(52, total - (movil() ? 24 : Math.min(150, total * 0.36))) };
    if (enSVG()) enSVG().encuadrar(W, H, panelAbierto);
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

  function puntosCurva(c, a, q, b, col1, col2, alpha, paso, tam) {
    const n = Math.max(2, Math.floor((Math.hypot(q[0] - a[0], q[1] - a[1]) + Math.hypot(b[0] - q[0], b[1] - q[1])) / paso));
    const a1 = rgb(col1), a2 = rgb(col2);
    c.globalAlpha = alpha;
    for (let i = 0; i <= n; i++) {
      const t = i / n, [x, y] = curva(a, q, b, t);
      c.fillStyle = `rgb(${a1.map((v, j) => Math.round(v + (a2[j] - v) * t))})`;
      c.fillRect(x - tam / 2, y - tam / 2, tam, tam);
    }
  }

  // Centro del mapa radial: tres campos de color que se cruzan y los hilos que salen a cada dimensión
  function dibujarCentro(e) {
    const { R } = vistaR;
    for (let i = 0; i < 3; i++) {
      const [x, y] = enR(polar(POLOS[i], R_POLO)), col = rgb(EJE_C[i]).join(","), rad = R * 0.36;
      const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
      g.addColorStop(0, `rgba(${col},.34)`); g.addColorStop(0.55, `rgba(${col},.16)`); g.addColorStop(1, `rgba(${col},0)`);
      ctx.globalAlpha = e; ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.fill();
    }
    // anillos de referencia
    for (const rad of [R_DIM, 1]) {
      const n = Math.floor((Math.PI * 2 * R * rad) / 7);
      ctx.fillStyle = TEMA.tinta; ctx.globalAlpha = 0.2 * e;
      for (let i = 0; i < n; i++) { const [x, y] = enR(polar((i / n) * Math.PI * 2, rad)); ctx.fillRect(x - 0.5, y - 0.5, 1, 1); }
    }
    // de cada eje a cada dimensión: más grueso y más lleno cuanto más pertenece
    for (const d of nodos) {
      if (d.tipo !== "nucleo") continue;
      const vivo = !seleccion || resaltados.has(d.id);
      d.m.forEach((m, i) => {
        const a = enR(polar(POLOS[i], R_POLO)), b = enR(d.r), q = enR(polar(d.a, R_DIM * 0.55));
        puntosCurva(ctx, a, q, b, EJE_C[i], EJE_C[i], e * (vivo ? 0.15 + m * 0.75 : 0.06), 5.5 - m * 2.5, 0.8 + m * 1.9);
      });
    }
    ctx.globalAlpha = 1;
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
      linea([0, 0, 0], unit(i, 1.12), TEMA.tinta, EJE_C[i], 0.95, 3, 2);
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
    if (km === 1) { pintarMolecula(1); pintarEtiquetas(); return; }
    const e = suave(k), es = suave(ke);
    if (e < 1 && es < 1) {
      dibujarEjes(ctx, vista, cam);
      if (e || es) { ctx.globalAlpha = 1 - (1 - e) * (1 - es); ctx.fillStyle = FONDO; ctx.fillRect(0, 0, W, H); }
    }
    if (e && es < 1) dibujarCentro(e * (1 - es));
    if (es) dibujarEsfera(es);

    // Sombra de cada dimensión sobre el piso (bio × cultural): una plomada punteada
    for (const d of nodos) {
      if (e > 0 || es > 0 || d.tipo !== "nucleo") continue;
      if (seleccion && !resaltados.has(d.id)) continue;
      const [x1, y1] = proyectar(d.m, cam, vista);
      const [x2, y2] = proyectar([d.m[0], 0, d.m[2]], cam, vista);
      puntos(ctx, x1, y1, x2, y2, NP_EJES_COLOR[1], NP_EJES_COLOR[1], 0.35, 5, 1.2);
      ctx.globalAlpha = 0.7;
      ctx.strokeStyle = TEMA.tinta;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(x2, y2, 5, 2.2, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.globalCompositeOperation = TEMA.mezcla;
    const esc = Math.max(0.8, Math.min(1.3, vista.S / 420));
    for (const g of granos) {
      let [x, y, z, f] = proyectar(g.p, cam, vista);
      if (k) {
        let q;
        if (g.l) {
          const w = 0.03 * Math.sin(Math.PI * g.t);
          q = curva(porId[g.l.source].r, g.l.c, porId[g.l.target].r, g.t);
          q = [q[0] + (g.s - 1) * w, q[1] + (g.al - 0.23) * 4 * w];
        } else {
          const d = porId[g.id], sg = d.tipo === "nucleo" ? 0.042 : 0.019;
          q = [d.r[0] + g.o[0] * sg, d.r[1] + g.o[1] * sg];
        }
        [x, y, z, f] = mezclar([x, y, z, f], q);
      }
      if (ke) {
        let q;
        if (g.l) {
          const u = 1 - g.t, a = porId[g.l.source].esf, b = porId[g.l.target].esf, w = 0.03 * Math.sin(Math.PI * g.t);
          q = a.map((v, i) => u * u * v + 2 * u * g.t * g.l.ce[i] + g.t * g.t * b[i]);
          q[0] += (g.s - 1) * w; q[1] += (g.al - 0.23) * 4 * w;
        } else {
          const d = porId[g.id], sg = d.tipo === "nucleo" ? 0.042 : 0.019;
          q = d.esf.map((v, i) => v + g.o[i] * sg);
        }
        [x, y, z, f] = aEsfera([x, y, z, f], enEsf(q));
      }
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
      const [x1, y1, z1] = posNodo(s), [x2, y2, z2] = posNodo(t);
      const prof = profundidad((z1 + z2) / 2);
      if (k || ke) {
        let q = mezclar([(x1 + x2) / 2, (y1 + y2) / 2, 0, 1], l.c);
        if (ke) q = aEsfera(q, enEsf(l.ce));
        const luz = 1 - suave(ke) * (1 - Math.min(1, prof)); // lo de atrás, más tenue
        const est = l.tipo === "estructura";
        puntosCurva(ctx, [x1, y1], q, [x2, y2], COLORES[s.n], COLORES[t.n], (activa ? 1 : est ? 0.85 : 0.5) * luz, est || activa ? 2.8 : 4.2, activa ? 2 : est ? 1.7 : 1.3);
        continue;
      }
      if (l.tipo === "estructura") puntos(ctx, x1, y1, x2, y2, COLORES[s.n], COLORES[t.n], (activa ? 1 : 0.85) * prof, 2.8, activa ? 2 : 1.7);
      else puntos(ctx, x1, y1, x2, y2, COLORES[s.n], COLORES[t.n], (activa ? 1 : 0.6) * prof, activa ? 2.8 : 3.6, activa ? 2 : 1.4);
    }

    for (const id of [hover, seleccion && seleccion.id]) {
      if (!id) continue;
      const d = porId[id];
      if (SOLO_EN[d.tipo]) continue; // lineamientos, facultades y ofertas no existen en el canvas
      const [x, y] = posNodo(d);
      ctx.globalAlpha = 0.9;
      ctx.strokeStyle = TEMA.tinta;
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 3]);
      ctx.beginPath();
      ctx.arc(x, y, radioToque(d) + 2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.globalAlpha = 1;
    if (km) pintarMolecula(suave(km));
    pintarEtiquetas();
  }
  function pintarMolecula(e, yaFinal) {
    if (!molecula) return;
    const abierta = seleccion && seleccion !== CENTRO ? "d" + seleccion.n : null;
    const img = molecula.render({ W, H, dpr, cam, v: vMol(), resaltados: seleccion ? resaltados : null, abierta, verCruces, yaFinal });
    ctx.globalAlpha = e; ctx.fillStyle = FONDO; ctx.fillRect(0, 0, W, H);
    ctx.drawImage(img, 0, 0, W, H);
    ctx.globalAlpha = 1;
  }

  const radioToque = (d) => (km > 0.5 ? vMol().esc * posNodo(d)[3] * (d === CENTRO ? 1.1 : d.tipo === "nucleo" ? M_DIM : 0.17) : ke > 0.5 ? (d.tipo === "nucleo" ? Math.max(15, vEsf().esc * 0.085) : Math.max(9, vEsf().esc * 0.04)) * posNodo(d)[3] : k > 0.5 ? (d.tipo === "nucleo" ? Math.max(15, vistaR.R * 0.09) : Math.max(8, vistaR.R * 0.045)) : d.tipo === "nucleo" ? Math.max(14, vista.S * 0.045) : Math.max(10, vista.S * 0.028));

  // ---------- Etiquetas HTML ----------
  const capa = document.getElementById("etiquetas");
  const etiquetas = nodos.map((d) => {
    const e = document.createElement("div");
    e.className = "et " + d.tipo;
    if (d.tipo === "nucleo") e.innerHTML = `<span>${d.titulo}</span>`;
    else {
      e.innerHTML = `<b class="nu">${d.num}</b><span>${d.titulo}</span>`;
      e.addEventListener("click", () => seleccionar(d.id));
      e.addEventListener("pointerenter", () => { hover = d.id; });
      e.addEventListener("pointerleave", () => { hover = null; });
    }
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
    return { e, p, q: polar(POLOS[i], R_POLO), i };
  });

  // En el radial los nombres de las variables siguen su radio hacia afuera; en el celular, solo el número
  function etiquetaRadial(d, e, x, y) {
    const vivo = !seleccion || resaltados.has(d.id);
    e.classList.remove("oculta");
    e.classList.toggle("tenue", !vivo);
    e.classList.toggle("fuerte", d.id === hover || (!!seleccion && vivo));
    e.style.zIndex = d.tipo === "nucleo" ? "300" : "200";
    if (d.tipo === "nucleo") { e.style.transform = `translate(${x}px, ${y + radioToque(d) * 0.75}px) translate(-50%, 0)`; return; }
    if (movil()) {
      const [dx, dy] = polar(d.a, 14);
      e.style.transform = `translate(${x + dx}px, ${y + dy}px) translate(-50%, -50%)`;
      return;
    }
    const izq = Math.abs(d.a) > Math.PI / 2, sep = 14;
    e.style.textAlign = izq ? "right" : "left";
    e.style.transform = `translate(${x}px, ${y}px) rotate(${d.a + (izq ? Math.PI : 0)}rad) translate(${izq ? `calc(-100% - ${sep}px)` : sep + "px"}, -50%)`;
  }

  function etiquetaMolecula(d, e, x, y, z) {
    const vivo = !seleccion || resaltados.has(d.id), dim = d.tipo === "nucleo";
    e.classList.toggle("oculta", !dim && !(seleccion && seleccion !== CENTRO && seleccion.n === d.n));
    e.classList.toggle("tenue", dim && !vivo);
    e.classList.toggle("fuerte", d.id === hover || (!!seleccion && seleccion.id === d.id));
    e.style.textAlign = "center";
    e.style.zIndex = String(Math.round((z + 4) * 100));
    // el nombre va del lado de afuera (arriba o abajo del átomo) para no tapar el núcleo
    const sube = dim && y < vMol().cy - 12;
    e.style.transform = sube ? `translate(${x}px, ${y - radioToque(d) - 5}px) translate(-50%, -100%)`
      : `translate(${x}px, ${y + radioToque(d) * (dim ? 1 : 0.8) + 4}px) translate(-50%, 0)`;
  }

  // En la esfera se leen los nombres del lado visible; si dos se pisan, queda el que está más adelante
  const anchoEt = new Map();
  function etiquetasEsfera() {
    const v = vEsf();
    const puestos = NP_EJES.map((_, i) => { const [x, y] = poloEsf(i), a = movil() ? 24 : 46; return [x - a, y - 8, x + a, y + 8]; }); // los ejes mandan en el centro
    const orden = etiquetas.map((o) => {
      const [x, y, z, f] = posNodo(o.d), dim = o.d.tipo === "nucleo";
      const vivo = !seleccion || resaltados.has(o.d.id), foco = o.d.id === hover || (!!seleccion && seleccion.id === o.d.id);
      return { ...o, x, y, z, f, dim, vivo, foco, p: (foco ? 9 : 0) + (dim ? 5 : 0) + (seleccion && vivo ? 3 : 0) + z + (o.e.dataset.visto ? 0.25 : 0) };
    }).sort((a, b) => b.p - a.p);
    for (const { d, e, x, y, z, f, dim, vivo, foco } of orden) {
      const clave = d.id + (W > 760);
      if (!anchoEt.has(clave)) anchoEt.set(clave, [e.offsetWidth, e.offsetHeight]);
      const [w, h] = anchoEt.get(clave);
      const lado = dim ? 0 : Math.max(-1, Math.min(1, (x - v.cx) / (v.esc * 0.35))); // del centro hacia afuera, sin saltos
      const ex = x + lado * 15 * f - w / 2 + (lado * w) / 2, ey = y + (dim ? radioToque(d) * 0.75 : (1 - lado * lado) * (h / 2 + 14) - h / 2);
      const caja = [ex - 2, ey - 1, ex + w + 2, ey + h + 1];
      const choca = puestos.some((q) => caja[0] < q[2] && caja[2] > q[0] && caja[1] < q[3] && caja[3] > q[1]);
      const ver = foco || (vivo && !choca && (dim ? z > -0.4 || !!seleccion : z > -0.12 || !!seleccion));
      if (ver) puestos.push(caja);
      e.dataset.visto = ver ? "1" : "";
      e.caja = ver ? caja : null;
      e.classList.remove("oculta", "tenue");
      e.classList.toggle("fuerte", foco || (!!seleccion && vivo));
      e.style.opacity = !ver ? 0 : foco || seleccion ? 1 : dim ? Math.max(0.45, Math.min(1, 0.8 + z)) : Math.max(0, Math.min(1, 0.45 + z * 1.3));
      e.style.zIndex = String(Math.round((z + 2) * 100) + (dim ? 300 : 0) + (foco ? 900 : 0));
      e.style.textAlign = lado > 0.6 ? "left" : lado < -0.6 ? "right" : "center";
      e.style.transform = `translate(${ex}px, ${ey}px)`;
    }
  }

  function pintarEtiquetas() {
    const esfera = ke > 0.5 && km <= 0.5;
    if (capa.classList.contains("esfera") !== esfera) { // al entrar o salir, se limpian sus estilos
      capa.classList.toggle("esfera", esfera);
      anchoEt.clear();
      etiquetas.forEach(({ e }) => { e.style.opacity = ""; e.style.textAlign = ""; e.caja = null; });
    }
    capa.classList.toggle("radial", k > 0.5 && km <= 0.5 && !esfera);
    capa.classList.toggle("molecula", km > 0.5);
    if (esfera) etiquetasEsfera();
    else for (const { d, e } of etiquetas) {
      const [x, y, z] = posNodo(d);
      if (km > 0.5) { etiquetaMolecula(d, e, x, y, z); continue; }
      if (k > 0.5) { etiquetaRadial(d, e, x, y); continue; }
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
    for (const { e, p, q, i } of etEjes) {
      let [x, y, z] = mezclar(proyectar(p, cam, vista), q);
      if (ke) [x, y, z] = aEsfera([x, y, z, 1], poloEsf(i));
      if (km) [x, y, z] = fundir([x, y, z, 1], enMol(molPolos[i].map((v) => v * 1.5)));
      e.classList.toggle("oculta", km > 0.5 && z < -0.12); // detrás del núcleo no se lee
      const m = e.offsetWidth / 2 + 10; // el nombre del eje nunca se sale de la pantalla
      x = Math.max(m, Math.min(W - m, x));
      e.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
    }
  }

  // ---------- Bucle: giro lento, encuadre suave ----------
  let arrastrando = false, ultimoToque = 0;
  function bucle() {
    if (enSVG()) { // estas gráficas son SVG: el canvas descansa debajo
      enSVG().marcar(hover || (seleccion ? seleccion.id : null));
      if (performance.now() - tFlujo > 700) { requestAnimationFrame(bucle); return; }
      dibujar(); requestAnimationFrame(bucle); return;
    }
    for (const c of ["cx", "cy", "S"]) {
      const dlt = meta[c] - vista[c];
      vista[c] = Math.abs(dlt) > 0.3 ? vista[c] + dlt * 0.16 : meta[c];
    }
    for (const c of ["cx", "cy", "R", "T"]) {
      const dlt = metaR[c] - vistaR[c];
      vistaR[c] = Math.abs(dlt) > 0.3 ? vistaR[c] + dlt * 0.16 : metaR[c];
    }
    k = radial ? Math.min(1, k + 0.022) : Math.max(0, k - 0.022);
    km = modo === "molecula" ? Math.min(1, km + 0.03) : Math.max(0, km - 0.03);
    ke = modo === "esfera" ? Math.min(1, ke + 0.022) : Math.max(0, ke - 0.022);
    if (modo === "esfera" && giroA && !arrastrando) { // lo elegido pasa al frente
      const dy = Math.atan2(Math.sin(giroA[0] - cam.yaw), Math.cos(giroA[0] - cam.yaw)), dp = giroA[1] - cam.pitch;
      cam.yaw += dy * 0.08; cam.pitch += dp * 0.08;
      if (Math.abs(dy) + Math.abs(dp) < 0.004) giroA = null;
    }
    if (modo !== "esfera") { giroA = null; if (cam.pitch < -0.2) cam.pitch += (-0.18 - cam.pitch) * 0.08; }
    if ((!k || km === 1) && !arrastrando && (!seleccion || km === 1) && !document.hidden && !hover && performance.now() - ultimoToque > 2500) cam.yaw += 0.0016;
    dibujar();
    requestAnimationFrame(bucle);
  }

  // ---------- Interacción: arrastrar para girar, tocar para leer ----------
  function nodoEn(x, y) {
    if (enSVG()) return null;
    let mejor = null, mejorZ = -Infinity;
    for (const d of km > 0.5 ? [CENTRO, ...nodos] : nodos) {
      if (km > 0.5 && d.tipo === "tema" && !(seleccion && seleccion.n === d.n)) continue;
      const [nx, ny, nz] = posNodo(d);
      if (ke > 0.5 && d.tipo === "tema" && nz < -0.12 && !(seleccion && resaltados.has(d.id))) continue; // está detrás
      if (Math.hypot(nx - x, ny - y) < radioToque(d) && nz > mejorZ) { mejor = d; mejorZ = nz; }
    }
    if (!mejor && ke > 0.5) for (const { d, e } of etiquetas) { // en la esfera también se toca el nombre
      const q = e.caja;
      if (q && x > q[0] && x < q[2] && y > q[1] && y < q[3]) return d;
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
    if (enSVG()) return;
    if (inicio) {
      const dx = ev.clientX - inicio.x, dy = ev.clientY - inicio.y;
      if (Math.abs(dx) + Math.abs(dy) > 4) { inicio.movio = true; arrastrando = true; }
      if (inicio.movio && !radial) {
        cam.yaw = inicio.yaw + dx * 0.008;
        if (ev.pointerType !== "touch") cam.pitch = Math.max(modo === "esfera" ? -1.3 : -0.2, Math.min(1.3, inicio.pitch + dy * 0.006));
        giroA = null;
        ultimoToque = performance.now();
      }
      return;
    }
    const d = nodoEn(...local(ev));
    canvas.style.cursor = d ? "pointer" : radial ? "default" : "grab";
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
  addEventListener("resize", () => { medir(); vista = { ...meta }; vistaR = { ...metaR }; });

  document.getElementById("ver-cruces").addEventListener("change", (ev) => {
    verCruces = ev.target.checked;
    if (seleccion) seleccionar(seleccion.id);
  });

  // ---------- Cubo 3D o mapa radial 2D (solo en la versión clara) ----------
  let pedido = "cubo";
  const ayudaCubo = document.getElementById("ayuda").textContent;
  const bajar = document.querySelector(".bajar");
  const AYUDAS = { cubo: ayudaCubo, radial: "Toca una dimensión o una variable para leerla", esfera: "Arrastra para girar · toca una dimensión o una variable para traerla al frente", molecula: "Arrastra para girar · toca el núcleo o un átomo para leerlo", lineamientos: "Toca un lineamiento, una variable o una dimensión para seguir sus hilos", facultades: "Toca una facultad, una dimensión, un cruce o una oferta para ver las competencias" };
  const cajaFlujo = document.getElementById("flujo");
  const armarFlujo = () => {
    flujo = NP_flujo({ caja: cajaFlujo, nodos, temasDe, lineamientos: LINS, ejes: NP_EJES, colEjes: EJE_C, colDim: COLORES, tinta: TEMA.tinta,
      alTocar: (id) => seleccionar(seleccion && seleccion.id === id ? null : id), alPasar: (id) => { hover = enSVG() ? id : null; } });
  };
  const cajaMatriz = document.getElementById("matriz");
  const armarMatriz = () => {
    matriz = NP_matriz({ caja: cajaMatriz, dims: nodos.filter((d) => d.tipo === "nucleo"), unidades: UNIS, ofertas: OFERTAS, colDim: COLORES, tinta: TEMA.tinta,
      alTocar: (id) => seleccionar(seleccion && seleccion.id === id ? null : id), alPasar: (id) => { hover = enSVG() ? id : null; } });
  };
  const cargarMolecula = async () => {
    const { crear } = await import("./molecula.js?v=43");
    const dims = nodos.filter((d) => d.tipo === "nucleo");
    molecula = crear({
      polos: molPolos.map((pos, i) => ({ pos, color: EJE_C[i] })), rPolo: M_POLO, rDim: M_DIM, rVar: M_VAR,
      dims: dims.map((d) => ({ id: d.id, pos: d.mol, color: COLORES[d.n], vars: temasDe[d.n].map((t) => ({ pos: t.mol })) })),
      cruces: links.filter((l) => l.tipo === "cruce" && porId[l.source].tipo === "nucleo" && porId[l.target].tipo === "nucleo").map((l) => [porId[l.source].mol, porId[l.target].mol]),
    });
  };
  document.querySelectorAll(".vistas button").forEach((b, _, todos) => b.addEventListener("click", async () => {
    const ayuda = document.getElementById("ayuda");
    ayuda.style.opacity = "";
    pedido = b.dataset.vista;
    if (pedido === "molecula" && !molecula) {
      ayuda.textContent = "Cargando la molécula…";
      try { await cargarMolecula(); } catch (err) { console.error(err); ayuda.textContent = "No se pudo cargar la molécula. Revisa la conexión e intenta de nuevo."; return; }
      if (pedido !== "molecula") return; // ya eligió otra gráfica mientras cargaba
    }
    modo = pedido;
    radial = modo === "radial";
    heroe.dataset.modo = modo;
    bajar.href = modo === "facultades" ? "#ofertas" : "#nucleos";
    bajar.firstChild.data = modo === "facultades" ? "Ofertas a 2036 " : "Las cinco dimensiones ";
    if (seleccion === CENTRO || (seleccion && SOLO_EN[seleccion.tipo] && SOLO_EN[seleccion.tipo] !== modo)) seleccionar(null);
    if (modo === "lineamientos") { if (!flujo) armarFlujo(); tFlujo = performance.now(); flujo.encuadrar(W, H, panelAbierto, true); }
    if (modo === "facultades") { if (!matriz) armarMatriz(); tFlujo = performance.now(); matriz.encuadrar(W, H, panelAbierto, true); }
    cajaFlujo.inert = modo !== "lineamientos"; cajaMatriz.inert = modo !== "facultades";
    todos.forEach((o) => o.setAttribute("aria-pressed", o === b));
    ayuda.textContent = AYUDAS[modo];
    ayuda.style.opacity = "";
    hover = null;
    if (seleccion) { llenarPanel(seleccion); traerAlFrente(seleccion); }
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { k = radial ? 1 : 0; km = modo === "molecula" ? 1 : 0; ke = modo === "esfera" ? 1 : 0; }
  }));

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
    b.innerHTML = `<span class="conex-nombre"><span class="punto" style="background:${COLORES[o.n] || TEMA.tinta}"></span>${o.tipo === "nucleo" ? o.n + ". " : o.num + " · "}${o.titulo}</span>` +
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
  // ---------- Panel de la sexta gráfica ----------
  const titulillo = (t) => pConex.insertAdjacentHTML("beforeend", `<p class="conex-titulo">${t}</p>`);
  const fila = (id, color, nombre, por) => {
    const b = document.createElement("button");
    b.className = "conex";
    b.innerHTML = `<span class="conex-nombre"><span class="punto" style="background:${color}"></span>${nombre}</span><span class="conex-por">${por}</span>`;
    b.addEventListener("click", () => seleccionar(id));
    pConex.appendChild(b);
  };
  const pagina = (p) => (p.startsWith("Medicina") ? "doc. de " + p.replace(",", ", p.") : (p.includes("–") ? "pp. " : "p. ") + p);
  const competencias = (lista) => lista.forEach((c) => pConex.insertAdjacentHTML("beforeend",
    `<div class="comp" style="--c:${COLORES[c[0]]}"><p class="comp-nombre"><i class="${propia(c) ? "" : "hueco"}"></i>${c[1]}</p><p class="comp-ia">${c[5]}</p><p class="comp-pie">${c[2]} · ${pagina(c[3])} · responde a ${c[4].map((v) => v + " " + porId["t" + v].titulo).join("; ")}</p></div>`));
  const enDim = (u, n) => u.c.filter((c) => c[0] === n);
  const cuenta = (cs) => { const p = cs.filter(propia).length, q = cs.length - p; return [p ? p + " con respaldo propio" : "", q ? q + (q > 1 ? " declaradas" : " declarada") : ""].filter(Boolean).join(" y "); };
  const FUENTES = window.NP_FUENTES || {}, numFuente = Object.keys(FUENTES);
  const cita = (f) => `<a class="cita" href="${FUENTES[f][1]}" target="_blank" rel="noopener" title="${FUENTES[f][0]}">${numFuente.indexOf(f) + 1}</a>`;
  const datosHoy = (o) => o.hoy.map(([t, f]) => `<p class="sin-lin">${t} ${cita(f)}</p>`).join("");
  const rutaTexto = (o) => `<ol class="ruta-lista">${o.ruta.map(([a, t]) => `<li><b>${a}</b> ${t}</li>`).join("")}</ol>`;
  function panelFacultades(d) {
    pTipo.style.color = ""; pConex.innerHTML = "";
    panel.style.setProperty("--acento", d.tipo === "unidad" ? TEMA.tinta : COLORES[d.tipo === "celda" ? d.n : d.dims[0]]);
    if (d.tipo === "unidad") {
      pTipo.textContent = d.clase; pTitulo.textContent = d.titulo; pTexto.textContent = d.texto;
      nodos.filter((x) => x.tipo === "nucleo").forEach((x) => { const cs = enDim(d, x.n); if (cs.length) { titulillo(x.n + " · " + x.titulo); competencias(cs); } });
      titulillo("Ofertas a las que puede aportar");
      OFERTAS.filter((o) => o.aporta[d.id]).forEach((o) => fila(o.id, COLORES[o.dims[0]], o.letra + " · " + o.titulo, o.aporta[d.id][0]));
      titulillo("Lo que falta"); pConex.insertAdjacentHTML("beforeend", `<p class="sin-lin">${d.falta}</p>`);
    } else if (d.tipo === "celda") {
      pTipo.textContent = d.u.corto + " · Dimensión " + d.n; pTitulo.textContent = porId["d" + d.n].titulo;
      pTexto.textContent = d.u.titulo + ": " + cuenta(enDim(d.u, d.n)) + " en esta dimensión.";
      titulillo("Competencias"); competencias(enDim(d.u, d.n));
      titulillo("Ver también"); fila(d.u.id, TEMA.tinta, d.u.titulo, "Todas sus competencias"); fila("d" + d.n, COLORES[d.n], d.n + ". " + porId["d" + d.n].titulo, "Las demás unidades en esta dimensión");
    } else {
      pTipo.textContent = "Oferta posible " + d.letra; pTitulo.textContent = d.titulo; pTexto.textContent = d.texto;
      titulillo("Necesidad que atiende"); d.vars.forEach((v) => fila("t" + v, COLORES[porId["t" + v].n], v + " · " + porId["t" + v].titulo, ""));
      titulillo("Quién aporta qué"); Object.entries(d.aporta).forEach(([id, [que, ds]]) => fila(id, COLORES[ds[0]], porId[id].titulo, que));
      titulillo("El mercado hoy"); pConex.insertAdjacentHTML("beforeend", datosHoy(d));
      titulillo("Proyección a 2036"); pConex.insertAdjacentHTML("beforeend", `<p class="sin-lin">${d.futuro}</p>`);
      titulillo("Ruta"); pConex.insertAdjacentHTML("beforeend", rutaTexto(d));
      titulillo("Dónde trabajarían sus egresados"); pConex.insertAdjacentHTML("beforeend", `<p class="sin-lin">${d.empleo}</p>`);
      titulillo("Lo que falta"); pConex.insertAdjacentHTML("beforeend", `<p class="sin-lin">${d.falta}</p>`);
    }
    panel.hidden = false; panel.scrollTop = 0;
  }
  function llenarPanel(d) {
    if (SOLO_EN[d.tipo] === "facultades") return panelFacultades(d);
    if (d === CENTRO) {
      pTipo.textContent = "Núcleo";
      panel.style.setProperty("--acento", TEMA.tinta);
      pTitulo.textContent = d.titulo; pTexto.textContent = d.texto; pConex.innerHTML = "";
      grupo("De él parten cinco dimensiones", vecinos[d.id]);
      panel.hidden = false; panel.scrollTop = 0;
      return;
    }
    if (d.tipo === "lineamiento") {
      pTipo.textContent = "Lineamiento " + d.num;
      panel.style.setProperty("--acento", TEMA.tinta);
      pTitulo.textContent = d.largo || d.titulo; pTexto.textContent = d.texto; pConex.innerHTML = "";
      grupo("Variables que orienta", vecinos[d.id]);
      panel.hidden = false; panel.scrollTop = 0;
      return;
    }
    pTipo.textContent = d.tipo === "nucleo" ? "Dimensión " + d.n : "Variable " + d.num + " · Dimensión " + d.n;
    pTipo.style.color = COLORES[d.n];
    panel.style.setProperty("--acento", COLORES[d.n]);
    pTitulo.textContent = d.titulo;
    pTexto.textContent = (modo === "molecula" && CENTRO.dimensiones[d.id] ? CENTRO.dimensiones[d.id] + "\n\n" : "") + d.texto;
    pConex.innerHTML = `<p class="conex-titulo">Pertenencia</p>${barras(d.m)}`;
    const vs = vecinos[d.id];
    const est = vs.filter((v) => v.link.tipo === "estructura");
    if (modo === "lineamientos" && d.tipo === "tema") {
      const ls = vs.filter((v) => v.link.tipo === "lineamiento");
      if (ls.length) grupo("Lineamientos que la orientan", ls);
      else pConex.insertAdjacentHTML("beforeend", `<p class="conex-titulo">Lineamientos que la orientan</p><p class="sin-lin">Ninguno de los nueve lineamientos la aborda de manera directa.</p>`);
    }
    if (modo === "lineamientos" && d.tipo === "nucleo") {
      const ids = [...new Set(temasDe[d.n].flatMap((t) => vecinos[t.id]).filter((v) => v.link.tipo === "lineamiento").map((v) => v.id))].sort();
      grupo("Lineamientos que la orientan", ids.map((id) => ({ id, link: {} })));
    }
    if (modo === "facultades") {
      const aporte = (u) => (d.tipo === "nucleo" ? enDim(u, d.n) : u.c.filter((c) => c[4].includes(d.num)));
      titulillo("Quién tiene competencias");
      UNIS.map((u) => [u, aporte(u)]).filter(([, cs]) => cs.length).sort((a, b) => b[1].filter(propia).length - a[1].filter(propia).length || b[1].length - a[1].length)
        .forEach(([u, cs]) => fila(d.tipo === "nucleo" ? u.id + "-" + d.n : u.id, COLORES[d.n], u.titulo, d.tipo === "nucleo" ? cuenta(cs) : cs.map((c) => c[1]).join("; ")));
      const sin = UNIS.filter((u) => !aporte(u).length).map((u) => u.corto);
      if (d.tipo === "nucleo" && sin.length) pConex.insertAdjacentHTML("beforeend", `<p class="sin-lin">Sin competencias en su documento: ${sin.join(", ")}.</p>`);
    }
    grupo("Variables", d.tipo === "nucleo" ? est : []);
    grupo("Se conecta con", verCruces ? vs.filter((v) => v.link.tipo === "cruce") : []);
    grupo("Pertenece a", d.tipo === "tema" ? est : []);
    panel.hidden = false;
    panel.scrollTop = 0;
  }

  function traerAlFrente(d) {
    if (modo !== "esfera" || !d.esf) return;
    const [x, y, z] = d.esf;
    // de tres cuartos y no de frente, para que no tape el centro
    giroA = [Math.atan2(-x, z) + 0.75, Math.max(-1, Math.min(1, Math.atan2(y, Math.hypot(x, z)) * 0.6))];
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
      traerAlFrente(d);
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
    c.globalCompositeOperation = TEMA.mezcla;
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

  // ---------- Ofertas a 2036: necesidad + capacidad + mercado, sobre una línea de tiempo ----------
  if (window.NP_TEMA && OFERTAS.length) {
    const A0 = 2026, A1 = 2036, pos = (a) => ((a - A0) / (A1 - A0)) * 100;
    const anios = Array.from({ length: A1 - A0 + 1 }, (_, i) => A0 + i);
    const eje = `<div class="of-eje" aria-hidden="true"><span></span><div class="of-pista">${anios.map((a) => `<i style="left:${pos(a)}%" class="${(a - A0) % 2 ? "impar" : ""}">${a}</i>`).join("")}</div></div>`;
    document.getElementById("of-lista").innerHTML = eje + OFERTAS.map((o) => `<details class="of" style="--c:${COLORES[o.dims[0]]}" id="of-${o.letra}">
      <summary><span class="of-nombre"><b>${o.letra}</b><span>${o.titulo}</span></span>
        <span class="of-pista" aria-label="Ruta: ${o.ruta.map((r) => r.join(", ")).join("; ")}"><span class="of-linea" style="left:${pos(o.ruta[0][0])}%"></span>${o.ruta.map(([a, t], i) => `<span class="of-hito" style="left:${pos(a)}%;width:${pos(A0 + (o.ruta[i + 1] ? o.ruta[i + 1][0] : A1 + 0.6) - a)}%"><i></i><em>${t}</em></span>`).join("")}</span></summary>
      <div class="of-cuerpo">
        <p class="of-texto">${o.texto}</p>
        <div><h4>Necesidad</h4><ul>${o.vars.map((v) => `<li>${v} · ${porId["t" + v].titulo}</li>`).join("")}</ul></div>
        <div><h4>Capacidad</h4><ul>${Object.entries(o.aporta).map(([id, [que]]) => `<li><b>${porId[id].corto}.</b> ${que}</li>`).join("")}</ul><p class="of-falta"><b>Falta.</b> ${o.falta}</p></div>
        <div><h4>Mercado hoy</h4>${datosHoy(o)}<h4>Dónde trabajarían</h4><p class="sin-lin">${o.empleo}</p></div>
        <div><h4>Proyección a 2036</h4><p class="sin-lin">${o.futuro}</p><h4>Ruta</h4>${rutaTexto(o)}</div>
        <button type="button" class="of-ver" data-id="${o.id}">Ver en la gráfica</button>
      </div></details>`).join("");
    document.getElementById("of-senales").innerHTML = NP_SENALES.map(([a, t, ...fs]) => `<li><b>${a}</b><span>${t} ${fs.map(cita).join(" ")}</span></li>`).join("");
    document.getElementById("of-fuentes").innerHTML = numFuente.map((f) => `<li><a href="${FUENTES[f][1]}" target="_blank" rel="noopener">${FUENTES[f][0]}</a></li>`).join("");
    document.querySelectorAll(".of-ver").forEach((b) => b.addEventListener("click", () => {
      document.querySelector('[data-vista="facultades"]').click();
      irA(b.dataset.id);
    }));
  }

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
    if (window.NP_TEMA) { // versión clara: los lineamientos y las variables que orientan
      h += `<div class="anexo-rel"><h3>Lineamientos de IA y variables que orientan</h3></div>`;
      LINS.forEach((l) => {
        h += `<div class="anexo-var" style="--c:${TEMA.tinta}"><h4>${l.num} · ${esc(l.largo || l.titulo)}</h4><p>${esc(l.texto)}</p><p class="anexo-pert">Orienta: ${vecinos[l.id].map((v) => porId[v.id].num + " " + esc(porId[v.id].titulo)).join(" · ")}</p></div>`;
      });
      const libres = nodos.filter((d) => d.tipo === "tema" && !vecinos[d.id].some((v) => v.link.tipo === "lineamiento"));
      h += `<div class="anexo-var" style="--c:#FF6A1F"><h4>Variables sin lineamiento directo</h4><p>${libres.map((d) => d.num + " " + esc(d.titulo)).join(" · ")}</p></div>`;
    }
    if (window.NP_TEMA) { // y las competencias de cada facultad, con las ofertas que resultan
      h += `<div class="anexo-rel"><h3>Competencias de facultades y departamentos</h3></div>`;
      UNIS.forEach((u) => {
        h += `<div class="anexo-var" style="--c:${TEMA.tinta}"><h4>${esc(u.titulo)}</h4><p>${esc(u.texto)}</p><ul class="anexo-comp">${u.c.map((c) => `<li style="--c:${COLORES[c[0]]}"><b>${c[0]} · ${esc(c[1])}</b> (${c[2]}, ${pagina(c[3])}). ${esc(c[5])}</li>`).join("")}</ul><p class="anexo-pert">Lo que falta: ${esc(u.falta)}</p></div>`;
      });
      h += `<div class="anexo-rel"><h3>Ofertas posibles en IA, 2026–2036</h3></div>`;
      OFERTAS.forEach((o) => {
        h += `<div class="anexo-var" style="--c:${COLORES[o.dims[0]]}"><h4>${o.letra} · ${esc(o.titulo)}</h4><p>${esc(o.texto)}</p><p><b>Necesidad.</b> ${o.vars.map((v) => v + " " + esc(porId["t" + v].titulo)).join("; ")}.</p><p><b>Capacidad.</b> ${Object.entries(o.aporta).map(([id, [que]]) => `<b>${porId[id].corto}:</b> ${esc(que)}`).join(" ")}</p><p><b>Mercado hoy.</b> ${o.hoy.map(([t, f]) => `${esc(t)} [${numFuente.indexOf(f) + 1}]`).join(" ")}</p><p><b>Proyección a 2036.</b> ${esc(o.futuro)}</p><p><b>Ruta.</b> ${o.ruta.map(([a, t]) => `${a}: ${esc(t.charAt(0).toLowerCase() + t.slice(1))}`).join("; ")}. <b>Dónde trabajarían.</b> ${esc(o.empleo)}</p><p class="anexo-pert">Lo que falta: ${esc(o.falta)}</p></div>`;
      });
      h += `<div class="anexo-var" style="--c:${TEMA.tinta}"><h4>Fuentes del mercado</h4><p>${numFuente.map((f, i) => `[${i + 1}] ${esc(FUENTES[f][0])}`).join(". ")}.</p><p class="anexo-pert">Los datos tienen fuente. La proyección, la ruta y los años son una lectura para discutir.</p></div>`;
    }
    anexo.innerHTML = h;
  }
  armarAnexo();

  // Foto del grafo con sus nombres dibujados encima, para que el PDF no dependa del canvas vivo
  function fotoGrafo() {
    if (seleccion) seleccionar(null);
    hover = null;
    if (enSVG()) { enSVG().marcar(null); enSVG().encuadrar(W, H, false, true); return; } // ya es vectorial
    vista = { ...meta }; vistaR = { ...metaR }; k = radial ? 1 : 0; km = modo === "molecula" ? 1 : 0; ke = modo === "esfera" ? 1 : 0;
    dibujar();
    if (km) pintarMolecula(1, true);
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
    g.fillStyle = TEMA.tinta;
    if (ke) etiquetasEsfera();
    nodos.filter((d) => d.tipo === "nucleo").forEach((d) => {
      if (ke && !etiquetas.find((o) => o.d === d).e.caja) return; // detrás del centro no se lee
      const [x, y] = posNodo(d);
      const ls = envolver(d.titulo, movil() ? 92 : radial || ke ? 110 : 140), rt = radioToque(d);
      const y0 = !km ? y + rt * 0.8 : y < vMol().cy - 12 ? y - rt - 5 - ls.length * 14 : y + rt + 5;
      ls.forEach((ln, i) => g.fillText(ln, x, y0 + i * 14));
    });
    if (ke) {
      g.font = `${movil() ? 9 : 10.5}px "Helvetica Neue", Helvetica, Arial, sans-serif`;
      etiquetas.forEach(({ d, e }) => {
        if (d.tipo !== "tema" || !e.caja) return;
        const [x0, y0, x1] = e.caja, al = e.style.textAlign;
        g.globalAlpha = Math.max(0.35, +e.style.opacity); g.textAlign = al;
        const ls = movil() ? [d.num] : envolver(d.num + " " + d.titulo, x1 - x0);
        ls.forEach((ln, i) => g.fillText(ln, al === "left" ? x0 + 2 : al === "right" ? x1 - 2 : (x0 + x1) / 2, y0 + 1 + i * 12));
      });
      g.globalAlpha = 1; g.textAlign = "center";
    }
    if (radial) {
      g.font = `${movil() ? 9 : 10.5}px "Helvetica Neue", Helvetica, Arial, sans-serif`;
      g.textBaseline = "middle";
      nodos.filter((d) => d.tipo === "tema").forEach((d) => {
        const [x, y] = posNodo(d);
        if (movil()) { const [dx, dy] = polar(d.a, 14); g.textAlign = "center"; g.fillText(d.num, x + dx, y + dy); return; }
        const izq = Math.abs(d.a) > Math.PI / 2, ls = envolver(d.num + " " + d.titulo, 140);
        g.save(); g.translate(x, y); g.rotate(d.a + (izq ? Math.PI : 0)); g.textAlign = izq ? "right" : "left";
        ls.forEach((ln, i) => g.fillText(ln, izq ? -14 : 14, (i - (ls.length - 1) / 2) * 12));
        g.restore();
      });
      g.textAlign = "center";
    }
    g.font = `700 12px "Helvetica Neue", Helvetica, Arial, sans-serif`;
    g.textBaseline = "middle";
    NP_EJES.forEach((nombre, i) => {
      const p = [0, 0, 0]; p[i] = 1.2;
      let [x, y] = mezclar(proyectar(p, cam, vista), polar(POLOS[i], R_POLO));
      if (ke) [x, y] = poloEsf(i);
      if (km) {
        const q = enMol(molPolos[i].map((v) => v * 1.5));
        if (q[2] < -0.12) return;
        [x, y] = q; g.shadowColor = "transparent"; g.font = `700 ${movil() ? 7.5 : 11}px "Helvetica Neue", Helvetica, Arial, sans-serif`;
      }
      const t = nombre.toUpperCase().split("").join(String.fromCharCode(8202));
      const m = g.measureText(t).width / 2 + 10;
      x = Math.max(m, Math.min(W - m, x));
      g.fillStyle = km ? "#ffffff" : NP_EJES_COLOR[i];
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
  vista = { ...meta }; vistaR = { ...metaR };
  requestAnimationFrame(bucle);
})();
