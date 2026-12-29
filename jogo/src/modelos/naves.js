// Naves (seção 6.8).
import * as THREE from 'three';
import { p, malha, montar, grupo, caixa, cil, esf, cone, MAT } from './comum.js';
import { simboloConsorcio } from './personagens.js';

const helice = (pai, x, y, z, r, eixoY) => {
  const g = grupo(pai, x, y, z);
  const L = [p(cil(0.12, 0.12, 0.2, 8), 0x3a3a3c, [0, 0, 0], eixoY ? [0, 0, 0] : [Math.PI / 2, 0, 0])];
  for (let i = 0; i < 3; i++) { const a = i * 2.094; L.push(eixoY ? p(caixa(r, 0.03, 0.16), 0x55565a, [Math.cos(a) * r / 2, 0.08, Math.sin(a) * r / 2], [0, -a, 0]) : p(caixa(r, 0.14, 0.03), 0x55565a, [Math.cos(a) * r / 2, Math.sin(a) * r / 2, -0.1], [0, 0, a])); }
  g.add(malha(L, MAT.metal));
  const disco = new THREE.Mesh(new THREE.CircleGeometry(r, 24), new THREE.MeshBasicMaterial({ color: 0xc8c8c8, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
  if (eixoY) disco.rotation.x = -Math.PI / 2;
  g.add(disco);
  return { g, disco, eixoY };
};
export function girarHelices(nave, forca, dt) {
  for (const h of nave.userData.helices) { if (h.eixoY) h.g.rotation.y += forca * 38 * dt; else h.g.rotation.z += forca * 38 * dt; h.disco.material.opacity = forca * 0.18; }
}
export function criarArraia() {
  const L = { fosco: [], metal: [], pano: [] };
  L.fosco.push(p(cil(0.45, 0.2, 3.4, 10), 0xb8956a, [0, 1.0, -0.2], [Math.PI / 2, 0, 0]), p(cone(0.45, 1.1, 10), 0xb8956a, [0, 1.0, 2.05], [Math.PI / 2, 0, 0]));
  const asa = new THREE.Shape(); asa.moveTo(0, 1.3); asa.lineTo(3, -0.5); asa.lineTo(2.85, -0.95); asa.lineTo(0, -0.35); asa.lineTo(-2.85, -0.95); asa.lineTo(-3, -0.5); asa.closePath();
  L.pano.push(p(new THREE.ShapeGeometry(asa), 0xc0a074, [0, 1.12, 0], [Math.PI / 2, 0, 0]));
  for (const s of [-1, 1]) L.fosco.push(p(caixa(2.6, 0.04, 0.14), 0xffb02e, [s * 1.5, 1.15, 0.05], [0, s * 0.54, 0]), p(cil(0.05, 0.05, 0.9), 0x5e4230, [s * 0.7, 0.5, 0.2], [0, 0, s * 0.3]), p(caixa(0.14, 0.07, 1.5), 0x5e4230, [s * 0.84, 0.05, 0.2]));
  L.fosco.push(p(caixa(0.56, 0.1, 0.9), 0x2e2418, [0, 1.42, 0.25]), p(caixa(0.6, 0.45, 0.08), 0x6b4f35, [0, 1.6, -0.22]), p(caixa(0.05, 0.6, 0.7), 0xb8956a, [0, 1.6, -1.7], [-0.4, 0, 0]));
  L.metal.push(p(cil(0.012, 0.012, 0.5), 0x3a3a3c, [0, 1.55, 0.75], [-0.6, 0, 0]), p(caixa(0.4, 0.04, 0.04), 0x3a3a3c, [0, 1.73, 0.63]));
  const g = montar(new THREE.Group(), L);
  g.userData = { helices: [helice(g, 0, 1.0, -2.05, 0.85, false)], assento: new THREE.Vector3(0, 0.82, 0.15), envergadura: 6 };
  return g;
}
export function criarCargueiro() {
  const L = { fosco: [], metal: [], pano: [] };
  L.metal.push(p(caixa(3.2, 1.0, 6), 0x9a8260, [0, 3.4, 0]), p(cil(1.6, 1.6, 3.2, 12), 0x9a8260, [0, 3.4, 3], [0, 0, Math.PI / 2], [1, 1, 0.55]), p(caixa(3.25, 0.2, 6.05), 0xffb02e, [0, 3.2, 0]), p(caixa(2.2, 0.6, 1.4), 0x3a4a5a, [0, 4.1, 2.4]));
  L.fosco.push(p(caixa(1.2, 0.25, 0.8), 0x2e2418, [0, 4.0, 1.2]));
  for (const s of [-1, 1]) {
    L.metal.push(p(caixa(2.6, 0.18, 1.2), 0x7a6a55, [s * 2.7, 3.6, 0]), p(cil(0.55, 0.6, 0.8, 12), 0x55565a, [s * 4.0, 3.6, 0]));
    for (const z of [-2, 2]) L.metal.push(p(cil(0.09, 0.09, 3), 0x55565a, [s * 1.6, 1.5, z]), p(caixa(0.4, 0.14, 1), 0x3a3a3c, [s * 1.6, 0.08, z]));
    L.metal.push(p(cil(0.02, 0.02, 2.2), 0x2a2a2e, [s * 0.7, 1.9, 0]));
  }
  const g = montar(new THREE.Group(), L);
  g.userData = { helices: [helice(g, -4, 4.15, 0, 1.45, true), helice(g, 4, 4.15, 0, 1.45, true)], assento: new THREE.Vector3(0, 3.3, 1.2), envergadura: 11 };
  return g;
}
export function criarFragata() {
  const L = { metal: [], fosco: [], brilho: [] };
  L.metal.push(p(caixa(10, 3.2, 20), 0xd8d2c4, [0, 5.2, -1]), p(cone(5.6, 9, 4), 0xd8d2c4, [0, 5.2, 13], [Math.PI / 2, Math.PI / 4, 0], [1.25, 1, 0.4]),
    p(caixa(10.15, 0.5, 20.1), 0x4a6a8a, [0, 5.4, -1]), p(caixa(10.2, 0.15, 20.15), 0xc9a227, [0, 4.9, -1]), p(caixa(6, 1.6, 8), 0xc8c2b4, [0, 7.4, -3]), p(caixa(4, 1, 3), 0x3a4a5a, [0, 8.5, -1]), p(caixa(0.3, 3, 2.5), 0x4a6a8a, [0, 9.4, -7]));
  for (const s of [-1, 1]) {
    L.metal.push(p(caixa(5, 0.6, 7), 0xb8b2a4, [s * 7, 4.4, -5]), p(cil(1.3, 1.6, 7, 10), 0x6a7a8a, [s * 8.5, 4.4, -6], [Math.PI / 2, 0, 0]));
    L.brilho.push(p(cil(1.1, 1.1, 0.2, 12), 0x7ad0ff, [s * 8.5, 4.4, -9.6], [Math.PI / 2, 0, 0]));
    for (const z of [-7, 6]) L.metal.push(p(cil(0.3, 0.3, 4), 0x55565a, [s * 3.6, 2, z]), p(cil(1, 1.1, 0.3, 10), 0x3a3a3c, [s * 3.6, 0.15, z]));
    L.metal.push(...simboloConsorcio(0x24344e, 1.1).map((g) => g.rotateY(Math.PI / 2).translate(s * 5.15, 5.6, 3)));
    for (let z = -8; z < 8; z += 1.6) L.brilho.push(p(caixa(0.06, 0.25, 0.6), 0xfff0c0, [s * 5.09, 6.1, z]));
  }
  const g = montar(new THREE.Group(), L);
  const feixes = [-6, 7].map((z) => {
    const f = new THREE.Mesh(new THREE.ConeGeometry(3, 9, 16, 1, true).translate(0, -4.5, 0), new THREE.MeshBasicMaterial({ color: 0xfff0c0, transparent: true, opacity: 0.09, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
    f.position.set(0, 3.6, z); g.add(f); return f;
  });
  g.userData = { helices: [], feixes };
  return g;
}
