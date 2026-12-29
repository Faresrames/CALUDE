// Construção de peças: cada junta recebe uma única malha com cor por vértice (poucas chamadas de desenho).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { novoMat } from '../materiais.js';

// pele: um pouco da própria cor volta como luz, imitando a luz que atravessa a pele
function peleMat() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55 });
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(0.10, 0.065, 0.05);'); };
  return m;
}
export const MAT = {
  fosco: novoMat('adobe', { escala: 0.75, normal: 0.9 }, { roughness: 0.9 }),
  faceta: novoMat('rocha', { escala: 0.9, normal: 1.2 }, { roughness: 0.95 }),
  metal: novoMat('metal', { escala: 1.3, forca: 0.75, normal: 0.6 }, { roughness: 0.5, metalness: 0.75 }),
  pano: novoMat('linho', { escala: 2.2, normal: 0.9 }, { roughness: 0.95, side: THREE.DoubleSide }),
  lona: novoMat('lona', { escala: 3.2, normal: 0.8 }, { roughness: 0.9 }),
  couro: novoMat('couro', { escala: 3, normal: 0.9 }, { roughness: 0.75 }),
  madeira: novoMat('madeira', { escala: 0.9, normal: 1 }, { roughness: 0.85 }),
  pele: peleMat(),
  lente: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.06, metalness: 0.9, emissive: 0x3a1c00 }),
  couraca: novoMat('couraca', { escala: 0.95, normal: 1.6 }, { roughness: 0.82, side: THREE.DoubleSide }),
  umida: novoMat('couro', { escala: 2.2, normal: 1.2 }, { roughness: 0.28, metalness: 0.15 }),
  carne: novoMat('couro', { escala: 2.6, normal: 2 }, { roughness: 0.56, metalness: 0.04 }),
  osso: novoMat('adobe', { escala: 3, normal: 0.6 }, { roughness: 0.42 }),
  brilho: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
};
const _c = new THREE.Color(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3();

export const caixa = (l, a, p) => new THREE.BoxGeometry(l, a, p);
export const cil = (r1, r2, a, n = 10, aberto = false) => new THREE.CylinderGeometry(r1, r2, a, n, 1, aberto);
export const esf = (r, n = 10) => new THREE.SphereGeometry(r, n, Math.max(5, (n * 0.7) | 0));
export const cone = (r, a, n = 8) => new THREE.ConeGeometry(r, a, n);
export const toro = (r, t, n = 16, arco = Math.PI * 2) => new THREE.TorusGeometry(r, t, 6, n, arco);
export const capsula = (r, a) => new THREE.CapsuleGeometry(r, a, 3, 8);
export const ico = (r, d = 0) => new THREE.IcosahedronGeometry(r, d);

// peça: geometria, cor, posição, rotação e escala -> geometria transformada e colorida
export function p(geo, cor, pos = [0, 0, 0], rot = [0, 0, 0], esc = [1, 1, 1]) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  g.applyMatrix4(_m.compose(_v.set(...pos), _q.setFromEuler(_e.set(...rot)), _s.set(...esc)));
  _c.set(cor);
  const n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) _c.toArray(a, i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  g.deleteAttribute('uv');
  return g;
}
export function malha(pecas, mat = MAT.fosco, sombra = true) {
  const m = new THREE.Mesh(mergeGeometries(pecas), mat);
  m.castShadow = sombra; m.receiveShadow = true;
  return m;
}
export function grupo(pai, x = 0, y = 0, z = 0, nome) {
  const g = new THREE.Group(); g.position.set(x, y, z); if (nome) g.name = nome; pai?.add(g); return g;
}
// junta várias listas por material num grupo
export function montar(pai, listas) {
  for (const [mat, pecas] of Object.entries(listas)) if (pecas.length) pai.add(malha(pecas, MAT[mat], mat !== 'brilho'));
  return pai;
}
export function liberar(obj) {
  obj.parent?.remove(obj);
  obj.traverse((o) => { if (o.isMesh && !o.userData.compartilhada) o.geometry.dispose(); });
}
