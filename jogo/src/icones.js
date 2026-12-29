// Ícones da hotbar e do inventário: cada item é um modelo 3D fotografado num mini estúdio com fundo transparente.
import * as THREE from 'three';
import { p, malha, caixa, cil, esf, cone, toro, MAT } from './modelos/comum.js';
import { criarItemMao } from './modelos/personagens.js';
import { criarTambor, criarColetora } from './modelos/objetos.js';
import { criarArraia, criarCargueiro } from './modelos/naves.js';
import { progressoTexturas } from './materiais.js';
import { progressoModelos } from './modelos/escaneados.js';

const grupo = (...filhos) => { const g = new THREE.Group(); g.add(...filhos); return g; };
const girar = (o, x = 0, y = 0, z = 0) => { o.rotation.set(x, y, z); return grupo(o); };
const cantil = (grande) => grupo(
  malha([p(esf(0.14, 24), 0x8a6a45, [0, 0, 0], [0, 0, 0], [1, 1.1, 0.55]), p(toro(0.14, 0.014, 32), 0x4a3524, [0, 0, 0], [0, 0, 0], [1, 1.1, 1])], MAT.couro),
  malha([p(cil(0.035, 0.035, 0.07, 14), 0xb8bcc2, [0, 0.18, 0]), p(cil(0.045, 0.045, 0.025, 14), 0x6e7b7a, [0, 0.225, 0]), ...(grande ? [p(toro(0.1, 0.016, 24), 0xffb02e, [0, 0, 0.075])] : [p(cil(0.045, 0.045, 0.02, 20), 0x3e9bd6, [0, 0, 0.08], [Math.PI / 2, 0, 0])])], MAT.metal));
const traje = (cor) => grupo(
  malha([p(new THREE.CylinderGeometry(0.19, 0.14, 0.42, 20, 4, true), 0x34373c, [0, 0, 0], [0, 0, 0], [1, 1, 0.7]), ...[-1, 1].map((s) => p(cil(0.07, 0.055, 0.22, 12), 0x34373c, [s * 0.22, 0.08, 0], [0, 0, s * 0.7]))], MAT.lona),
  malha([p(toro(0.15, 0.022, 24), 0x4a3524, [0, -0.17, 0], [Math.PI / 2, 0, 0], [1, 0.72, 1]), p(toro(0.09, 0.03, 20), 0x8a6a45, [0, 0.22, 0], [Math.PI / 2, 0, 0])], MAT.couro),
  malha([p(caixa(0.14, 0.14, 0.04), cor, [0, 0.05, 0.135]), p(cil(0.012, 0.012, 0.36), 0x8a8a90, [0.08, 0.02, 0.135], [0, 0, 0.2])], MAT.metal));

const MODELOS = {
  lamina: () => girar(girar(criarItemMao('lamina'), 0, Math.PI / 2, 0), 0, 0, -0.75),
  lamina2: () => girar(girar(criarItemMao('lamina2'), 0, Math.PI / 2, 0), 0, 0, -0.75),
  lanca: () => girar(criarItemMao('lanca'), 0, 0, -0.75),
  cantil: () => girar(criarItemMao('cantil'), 0, -0.5, -0.25), cantilG: () => grupo(...[-0.09, 0.09].map((x, i) => { const g = girar(criarItemMao('cantil'), 0, -0.5 - i * 0.4, -0.15); g.position.x = x; return g; })),
  tambor: () => criarTambor(),
  cabo: () => girar(criarItemMao('cabo'), -0.3, Math.PI / 2 - 0.3, 0.6),
  cabo2: () => girar(criarItemMao('cabo2'), -0.3, Math.PI / 2 - 0.3, 0.6),
  botas: () => grupo(...[-0.09, 0.09].map((x, i) => { const b = grupo(
    malha([p(cil(0.062, 0.07, 0.2, 18), 0x6b4f35, [0, 0.1, 0]), p(esf(0.075, 18), 0x6b4f35, [0, 0, 0.06], [0, 0, 0], [0.95, 0.75, 1.55]), p(toro(0.066, 0.012, 20), 0x4a3524, [0, 0.2, 0], [Math.PI / 2, 0, 0]), p(caixa(0.14, 0.03, 0.25), 0x1c140e, [0, -0.05, 0.05])], MAT.couro),
    malha([0, 1, 2].map((k) => p(cone(0.014, 0.05, 6), 0xc9ced6, [(k - 1) * 0.04, -0.075, 0.13])), MAT.metal));
    b.position.set(x, 0, i * 0.08); return b; })),
  escudo: () => grupo(malha([p(cil(0.2, 0.2, 0.035, 32), 0x55565a, [0, 0, 0], [Math.PI / 2, 0, 0]), p(toro(0.2, 0.022, 40), 0x8a8a90, [0, 0, 0]), p(toro(0.11, 0.012, 32), 0x8a8a90, [0, 0, 0.022])], MAT.metal), malha([p(esf(0.06, 20), 0xffb02e, [0, 0, 0.02], [0, 0, 0], [1, 1, 0.6])], MAT.lente)),
  traje1: () => traje(0x55565a), traje2: () => traje(0x2a6a78),
  mochilaG: () => grupo(
    malha([p(caixa(0.34, 0.36, 0.18), 0x7a5c3e, [0, 0, 0]), p(cil(0.075, 0.075, 0.4, 18), 0x8a6a45, [0, 0.24, 0], [0, 0, Math.PI / 2])], MAT.lona),
    malha([p(caixa(0.2, 0.15, 0.05), 0x553d28, [0, -0.06, 0.11]), ...[-0.11, 0.11].map((x) => p(toro(0.082, 0.012, 20), 0x4a3524, [x, 0.24, 0], [0, Math.PI / 2, 0])), ...[-0.11, 0.11].map((x) => p(caixa(0.04, 0.36, 0.02), 0x4a3524, [x, 0, 0.1]))], MAT.couro)),
  coletora: () => girar(criarColetora(), 0, -0.6, 0),
  arraia: () => girar(criarArraia(), 0.5, -0.6, 0),
  cargueiro: () => girar(criarCargueiro(), 0.2, -0.7, 0),
  tamaras: () => grupo(malha([...[[-0.07, 0, 0], [0.07, 0.01, 0.02], [0, -0.03, 0.08], [0.01, 0.06, -0.03]].map(([x, y, z], i) => p(esf(0.06, 18), i % 2 ? 0x8a4222 : 0x6a2e18, [x, y, z], [0, i, 0.5 * i - 0.6], [0.8, 1.3, 0.8]))], MAT.couro), malha([p(cil(0.008, 0.008, 0.16, 8), 0x4e7a3a, [0.02, 0.14, 0], [0, 0, -0.4]), p(cone(0.05, 0.16, 6), 0x3e7a3a, [0.09, 0.19, 0], [0, 0, -1.2], [1, 1, 0.2])], MAT.pano)),
  racao: () => grupo(malha([p(caixa(0.28, 0.18, 0.18), 0xc9a870, [0, 0, 0])], MAT.lona), malha([p(caixa(0.3, 0.025, 0.2), 0x6a4a30, [0, 0.04, 0]), p(caixa(0.025, 0.2, 0.2), 0x6a4a30, [0, 0, 0])], MAT.couro)),
  suja: () => { const g = cantil(false); g.children[1].visible = false; g.add(malha([p(cil(0.035, 0.035, 0.07, 14), 0x8a8a70, [0, 0.18, 0]), p(esf(0.07, 16), 0x6a7a42, [0.02, -0.03, 0.06], [0, 0, 0], [1, 1.3, 0.3])], MAT.umida)); return g; },
  pecas: () => grupo(...[[0, 0, 0.12], [0.14, -0.09, 0.075]].map(([x, y, r], k) => { const g = malha([p(toro(r, r * 0.26, 28), 0x9aa0a8), p(toro(r * 0.35, r * 0.12, 16), 0x6a6a70), ...Array.from({ length: 10 }, (_, i) => p(caixa(r * 0.3, r * 0.4, r * 0.4), 0x9aa0a8, [Math.cos(i * 0.628) * r * 1.33, Math.sin(i * 0.628) * r * 1.33, 0], [0, 0, i * 0.628 - Math.PI / 2])), ...[0, 1, 2].map((i) => p(caixa(r * 1.8, r * 0.16, r * 0.12), 0x8a8a90, [0, 0, 0], [0, 0, i * 1.047]))], MAT.metal); g.position.set(x, y, k * 0.05); return g; })),
  ambar: () => { const mat = new THREE.MeshStandardMaterial({ color: 0xffb02e, emissive: 0xc06a00, emissiveIntensity: 0.7, roughness: 0.15, metalness: 0.2, flatShading: true }); return grupo(...[[0, 0.02, 0.1, 2.4], [-0.1, -0.07, 0.07, 1.8], [0.11, -0.08, 0.065, 1.7]].map(([x, y, r, h], i) => { const m = new THREE.Mesh(new THREE.OctahedronGeometry(r), mat); m.position.set(x, y, 0); m.scale.y = h * 0.7; m.rotation.set(0, i, (i - 1) * -0.35); return m; })); },
};

let estudio;
function montarEstudio() {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(128, 128); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.2;
  const cena = new THREE.Scene(), camera = new THREE.PerspectiveCamera(28, 1, 0.01, 100);
  cena.add(new THREE.HemisphereLight(0xfff4e0, 0x50402c, 1.7));
  const sol = new THREE.DirectionalLight(0xfff0d8, 3.2); sol.position.set(-2, 3, 3); cena.add(sol);
  const recorte = new THREE.DirectionalLight(0x9fc4ff, 2.4); recorte.position.set(3, 1, -2); cena.add(recorte);
  return { renderer, cena, camera };
}
const cache = {};
export function icone(id) {
  if (cache[id]) return cache[id];
  const prontas = progressoTexturas() >= 1 && progressoModelos() >= 1;
  estudio ||= montarEstudio();
  const { renderer, cena, camera } = estudio;
  const obj = (MODELOS[id] || MODELOS.pecas)();
  cena.add(obj); obj.updateMatrixWorld(true);
  const caixaO = new THREE.Box3().setFromObject(obj), centro = caixaO.getCenter(new THREE.Vector3()), tam = caixaO.getSize(new THREE.Vector3());
  const raio = Math.max(tam.x, tam.y, tam.z * 0.6) * 0.58;
  const dist = raio / Math.tan((14 * Math.PI) / 180) + tam.z / 2;
  camera.position.set(centro.x + dist * 0.18, centro.y + dist * 0.2, centro.z + dist); camera.lookAt(centro);
  renderer.render(cena, camera);
  cena.remove(obj);
  // sombra suave atrás do item
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 9; x.shadowOffsetY = 5; x.drawImage(renderer.domElement, 0, 0);
  const url = c.toDataURL();
  if (prontas) cache[id] = url;
  return url;
}
