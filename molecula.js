/* Molécula 3D del núcleo problémico (three.js).
   Al centro, tres esferas fundidas: Bio, Psicosocial y Cultural. Cinco átomos enlazados: las dimensiones.
   Las variables son átomos pequeños que brotan solo cuando se elige su dimensión.
   app.js calcula las posiciones; aquí solo se modela y se pinta. */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const V = (p) => new THREE.Vector3(...p);
const PALIDO = new THREE.Color("#e4e2da");

export function crear({ polos, rPolo, dims, rDim, rVar, cruces }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.add(new THREE.HemisphereLight(0xffffff, 0xe8e8e8, 0.7));
  for (const [c, i, x, y, z] of [[0xfff6ee, 2.2, -3, 5, 4], [0xffd2a6, 1.6, 4, 2, -4], [0xffffff, 0.5, 3, -2, 3]]) {
    const l = new THREE.DirectionalLight(c, i); l.position.set(x, y, z); scene.add(l);
  }
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200);
  const mol = new THREE.Group(); scene.add(mol);
  const esfera = new THREE.SphereGeometry(1, 64, 48), tubo = new THREE.CylinderGeometry(1, 1, 1, 32, 1, true);
  const mat = (color) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.46, metalness: 0.02, clearcoat: 0.5, clearcoatRoughness: 0.3, envMapIntensity: 0.7 });
  const bola = (p, r, m) => { const o = new THREE.Mesh(esfera, m); o.position.copy(V(p)); o.scale.setScalar(r); mol.add(o); return o; };
  const barra = (a, b, r, m) => {
    const o = new THREE.Mesh(tubo, m), d = V(b).sub(V(a));
    o.position.copy(V(a)).addScaledVector(d, 0.5);
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
    o.scale.set(r, d.length(), r); mol.add(o); return o;
  };
  const mezcla = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);

  polos.forEach((p) => bola(p.pos, rPolo, mat(p.color)));
  const hueso = mat("#f3f2ed");
  const atomos = dims.map((d) => {
    const base = new THREE.Color(d.color), m = mat(d.color), medio = mezcla([0, 0, 0], d.pos, 0.66);
    barra([0, 0, 0], medio, 0.13, hueso);
    barra(medio, d.pos, 0.13, m);
    bola(d.pos, rDim, m);
    const hijos = d.vars.map((v) => ({ v, b: bola(v.pos, rVar, m), t: barra(d.pos, v.pos, 0.035, hueso) }));
    return { id: d.id, base, m, hijos, viva: 1, brote: 0, pos: V(d.pos) };
  });
  // relaciones entre dimensiones: cuentas pequeñas
  const red = new THREE.Group(); mol.add(red);
  const cuenta = mat("#8f9a90");
  cruces.forEach(([a, b]) => {
    const n = Math.round(V(a).distanceTo(V(b)) / 0.13);
    for (let i = 1; i < n; i++) { const o = new THREE.Mesh(esfera, cuenta); o.position.copy(V(mezcla(a, b, i / n))); o.scale.setScalar(0.02); red.add(o); }
  });
  // sombra suave en el piso
  const lienzo = document.createElement("canvas"); lienzo.width = lienzo.height = 256;
  const g = lienzo.getContext("2d"), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, "rgba(0,35,12,.2)"); gr.addColorStop(0.5, "rgba(0,35,12,.07)"); gr.addColorStop(1, "rgba(0,35,12,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 6.4), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(lienzo), transparent: true, depthWrite: false }));
  const piso = new THREE.Group(); piso.add(sombra); sombra.rotation.x = -Math.PI / 2; sombra.position.y = -2.75; scene.add(piso);

  const ease = (t) => 1 - (1 - t) ** 3;
  return {
    canvas: renderer.domElement,
    // cam: giro compartido con el cubo; v: centro y píxeles por unidad; resaltados: null o el conjunto de ids vivos
    render({ W, H, dpr, cam, v, resaltados, abierta, verCruces, yaFinal }) {
      if (renderer.getPixelRatio() !== dpr) renderer.setPixelRatio(dpr);
      const t = renderer.getSize(new THREE.Vector2());
      if (t.x !== W || t.y !== H) renderer.setSize(W, H, false);
      const dist = H / 2 / (v.esc * Math.tan(Math.PI / 12));
      camera.aspect = W / H; camera.position.set(0, 0, dist);
      camera.setViewOffset(W, H, W / 2 - v.cx, H / 2 - v.cy, W, H);
      mol.rotation.set(cam.pitch, cam.yaw, 0); piso.rotation.x = cam.pitch;
      piso.visible = cam.pitch > 0.02;
      red.visible = verCruces && !resaltados;
      for (const a of atomos) {
        const viva = !resaltados || resaltados.has(a.id) ? 1 : 0, brote = abierta === a.id ? 1 : 0;
        a.viva = yaFinal ? viva : a.viva + (viva - a.viva) * 0.14;
        a.brote = yaFinal ? brote : a.brote + Math.sign(brote - a.brote) * Math.min(0.035, Math.abs(brote - a.brote));
        a.m.color.copy(PALIDO).lerp(a.base, a.viva);
        const e = ease(a.brote);
        for (const { v: x, b, t } of a.hijos) {
          b.visible = t.visible = a.brote > 0.001;
          b.position.copy(a.pos).lerp(V(x.pos), e); b.scale.setScalar(rVar * e + 1e-4);
          t.position.copy(a.pos).add(b.position).multiplyScalar(0.5); t.scale.y = a.pos.distanceTo(b.position) + 1e-4;
        }
      }
      renderer.render(scene, camera);
      return renderer.domElement;
    },
  };
}
