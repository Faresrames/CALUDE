// Objetos do mundo e construções (seção 6.7 e 13.2). Cada modelo numa função própria.
import * as THREE from 'three';
import { p, malha, montar, grupo, caixa, cil, esf, cone, toro, ico, MAT } from './comum.js';
import { simboloConsorcio } from './personagens.js';
import { rng, ruido } from '../util.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

const listas = () => ({ fosco: [], faceta: [], metal: [], pano: [], brilho: [], madeira: [] });
const MADEIRAS = [0x5e3d22, 0x4a3018, 0x6e4a2c, 0x4a3524].map((c) => new THREE.Color(c));
const feito = (L) => {
  // peças com cor de madeira usam a textura de tábuas
  L.fosco = L.fosco.filter((g) => {
    const c = g.attributes.color;
    const m = MADEIRAS.some((k) => Math.abs(k.r - c.getX(0)) + Math.abs(k.g - c.getY(0)) + Math.abs(k.b - c.getZ(0)) < 0.004);
    if (m) L.madeira.push(g);
    return !m;
  });
  return montar(new THREE.Group(), L);
};

// Rocha erodida: estratos, sulcos verticais e topo irregular. Raio 1, altura 1 (escalar ao usar).
const hash = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
const sm = (t) => t * t * (3 - 2 * t);
function r3(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = sm(x - i), v = sm(y - j), w = sm(z - k);
  const L = (a, b, t) => a + (b - a) * t;
  return L(L(L(hash(i, j, k), hash(i + 1, j, k), u), L(hash(i, j + 1, k), hash(i + 1, j + 1, k), u), v), L(L(hash(i, j, k + 1), hash(i + 1, j, k + 1), u), L(hash(i, j + 1, k + 1), hash(i + 1, j + 1, k + 1), u), v), w) * 2 - 1;
}
export function geoRocha(semente, lados = 24, niveis = 13) {
  const g = new THREE.CylinderGeometry(1, 1, 1, lados, niveis);
  g.translate(0, 0.5, 0);
  const pos = g.attributes.position, cores = [];
  const paleta = [0xc07a52, 0xa4623f, 0xd39a68, 0x8e5538].map((c) => new THREE.Color(c)), c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const rad = Math.hypot(x, z), a = Math.atan2(z, x), cx = Math.cos(a), cz = Math.sin(a), s = semente * 7.3;
    const estrato = r3(y * 9 + s, s, 0.5);
    let f = 0.86 + r3(cx * 1.6 + s, y * 1.2, cz * 1.6) * 0.19 + r3(cx * 4 + s, y * 3, cz * 4) * 0.075 + r3(cx * 11, y * 9 + s, cz * 11) * 0.028;
    f += estrato * 0.06 - Math.max(0, r3(cx * 5.5 + s, y * 0.6, cz * 5.5) - 0.35) * 0.22; // sulcos
    f *= 1.14 - y * 0.2;
    if (y > 0.9) f *= 1 - (y - 0.9) * 1.1;
    if (rad > 0.01) { x = (x / rad) * f * rad; z = (z / rad) * f * rad; }
    if (y > 0.999) y += r3(x * 3 + s, 0, z * 3) * 0.05 - 0.02;
    pos.setXYZ(i, x, y, z);
    c.copy(paleta[Math.floor((estrato * 0.5 + 0.5) * 3.99)]).lerp(paleta[0], 0.3).multiplyScalar(0.88 + y * 0.2 + r3(x * 6, y * 14, z * 6) * 0.08);
    cores.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(cores, 3));
  g.deleteAttribute('uv');
  const unida = mergeVertices(g, 1e-3); unida.computeVertexNormals();
  return unida;
}
export function criarRocha(raio = 5, altura = 6, semente = 3) {
  const m = new THREE.Mesh(geoRocha(semente), MAT.faceta);
  m.scale.set(raio, altura, raio); m.castShadow = m.receiveShadow = true;
  return m;
}
export function criarDeposito(rico = false) {
  const g = new THREE.Group(), r = rng(rico ? 5 : 9);
  g.add(malha([p(cil(1.5, 1.9, 0.14, 14), 0x6a4a30, [0, 0.02, 0])]));
  const cristais = grupo(g);
  const L = [];
  const mat = new THREE.MeshStandardMaterial({ color: 0xffb02e, emissive: 0xff9410, emissiveIntensity: 0.8, roughness: 0.25, flatShading: true });
  for (let i = 0; i < (rico ? 13 : 9); i++) {
    const a = r() * 6.28, d = i ? 0.25 + r() * 0.75 : 0, h = (i ? 0.4 + r() * 0.5 : 1.0) * (rico ? 1.2 : 1);
    const geo = new THREE.OctahedronGeometry(0.22 + r() * 0.08); geo.scale(1, h * 2.3, 1);
    geo.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(Math.sin(a) * d * 0.6, a, -Math.cos(a) * d * 0.6)));
    geo.translate(Math.cos(a) * d, h * 0.3, Math.sin(a) * d);
    L.push(geo);
  }
  for (const geo of L) { const m = new THREE.Mesh(geo, mat); cristais.add(m); }
  g.userData = { cristais, mat };
  return g;
}
export function criarTambor() {
  const L = listas();
  L.fosco.push(p(cil(0.275, 0.26, 0.3, 16), 0x5e4230, [0, 0.25, 0]), p(cil(0.255, 0.255, 0.012, 16), 0xd8c4a0, [0, 0.405, 0]), p(cil(0.09, 0.09, 0.014, 14), 0xffb02e, [0, 0.408, 0]));
  L.metal.push(p(toro(0.275, 0.018, 20), 0x3a3a3c, [0, 0.39, 0], [Math.PI / 2, 0, 0]), p(toro(0.265, 0.018, 20), 0x3a3a3c, [0, 0.12, 0], [Math.PI / 2, 0, 0]));
  for (let i = 0; i < 3; i++) { const a = i * 2.09 + 0.5; L.metal.push(p(cil(0.025, 0.012, 0.24), 0x3a3a3c, [Math.cos(a) * 0.25, 0.08, Math.sin(a) * 0.25], [Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3])); }
  L.metal.push(p(caixa(0.06, 0.2, 0.06), 0x55565a, [0.31, 0.34, 0]));
  const g = feito(L);
  const martelo = grupo(g, 0.31, 0.45, 0);
  martelo.add(malha([p(cil(0.012, 0.012, 0.24), 0x55565a, [-0.11, 0, 0], [0, 0, Math.PI / 2]), p(cil(0.04, 0.04, 0.08), 0x2e2e33, [-0.23, 0, 0])], MAT.metal));
  g.userData.martelo = martelo;
  return g;
}
export function criarColetora(inimiga = false) {
  const L = listas(), W = inimiga ? 2.0 : 1.4, C = inimiga ? 3.4 : 2.2;
  const corpo = inimiga ? 0xd8d2c4 : 0x7a6a55, faixa = inimiga ? 0x4a6a8a : 0xffb02e;
  for (const s of [-1, 1]) {
    L.fosco.push(p(caixa(W * 0.22, 0.34, C), 0x2e2e33, [s * W * 0.4, 0.2, 0]));
    for (let i = 0; i < 5; i++) L.metal.push(p(cil(0.16, 0.16, W * 0.24, 10), 0x55565a, [s * W * 0.4, 0.2, -C * 0.4 + i * C * 0.2], [0, 0, Math.PI / 2]));
  }
  L.metal.push(p(caixa(W * 0.72, 0.6, C * 0.82), corpo, [0, 0.72, 0]), p(caixa(W * 0.73, 0.12, C * 0.83), faixa, [0, 0.72, 0]), p(caixa(W * 0.5, 0.3, C * 0.34), corpo, [0, 1.16, C * 0.12]));
  L.metal.push(p(cil(0.09, 0.11, 0.7), 0x3a3a3c, [W * 0.24, 1.5, C * 0.2]));
  if (inimiga) L.metal.push(...simboloConsorcio(0x4a6a8a, 0.22).map((g) => g.rotateY(Math.PI / 2).translate(W * 0.37, 0.95, 0)));
  const g = feito(L);
  // braço e pá(s) giratória(s) na frente
  const pas = [];
  for (const x of inimiga ? [-0.55, 0.55] : [0]) {
    g.add(malha([p(caixa(0.12, 0.12, 0.9), 0x55565a, [x, 0.75, C * 0.55], [0.35, 0, 0])], MAT.metal));
    const roda = grupo(g, x, 0.48, C * 0.5 + 0.55);
    const P = [p(cil(0.12, 0.12, 0.3, 8), 0x3a3a3c, [0, 0, 0], [0, 0, Math.PI / 2])];
    for (let i = 0; i < 6; i++) { const a = i * 1.047; P.push(p(caixa(0.34, 0.08, 0.3), 0x9aa0a8, [0, Math.cos(a) * 0.3, Math.sin(a) * 0.3], [a, 0, 0])); }
    roda.add(malha(P, MAT.metal)); pas.push(roda);
  }
  // tanque transparente com o Âmbar subindo
  const th = inimiga ? 1.1 : 0.8, tr = inimiga ? 0.62 : 0.42;
  const vidro = new THREE.Mesh(cil(tr, tr, th, 14), new THREE.MeshStandardMaterial({ color: 0xbfe0ee, transparent: true, opacity: 0.25, roughness: 0.1, depthWrite: false }));
  vidro.position.set(0, 1.02 + th / 2, -C * 0.24); g.add(vidro);
  const liq = new THREE.Mesh(cil(tr * 0.9, tr * 0.9, th, 14).translate(0, th / 2, 0), new THREE.MeshStandardMaterial({ color: 0xffb02e, emissive: 0xc87000, roughness: 0.4 }));
  liq.position.set(0, 1.02, -C * 0.24); liq.scale.y = 0.02; g.add(liq);
  const luz = new THREE.Mesh(esf(0.11, 8), new THREE.MeshBasicMaterial({ color: inimiga ? 0xff3020 : 0xffb02e, toneMapped: false }));
  luz.position.set(0, 1.42, C * 0.12); g.add(luz);
  g.userData = { pas, liquido: liq, luz, chamine: new THREE.Vector3(W * 0.24, 1.9, C * 0.2) };
  return g;
}
export const criarColetoraInimiga = () => criarColetora(true);

export function criarTenda(cor = 0xc4a878, faixa = null) {
  const L = listas(), H = 2.2, R = 1.55;
  const cone4 = new THREE.ConeGeometry(R, H - 0.1, 4, 1, true, Math.PI / 4 + 0.0, Math.PI * 2);
  L.pano.push(p(cone4, cor, [0, (H - 0.1) / 2, 0], [0, Math.PI / 4, 0]));
  L.pano.push(p(new THREE.CircleGeometry(0.62, 3, Math.PI / 2), 0x3a2a1a, [0, 0.45, R * 0.58], [-0.6, 0, 0]));
  for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) L.fosco.push(p(cil(0.012, 0.012, 2.2), 0x8a7a5a, [x * 1.35, 0.55, z * 1.35], [-z * 0.85, 0, x * 0.85]), p(caixa(0.06, 0.25, 0.06), 0x4a3524, [x * 2.1, 0.08, z * 2.1]));
  L.fosco.push(p(cil(0.035, 0.035, H + 0.1), 0x4a3524, [0, (H + 0.1) / 2, 0]));
  if (faixa != null) L.pano.push(p(new THREE.CylinderGeometry(R * 0.5, R * 0.62, 0.22, 4, 1, true), faixa, [0, 1.0, 0], [0, Math.PI / 4, 0]));
  const g = feito(L);
  const aba = grupo(g, 0.34, 1.0, R * 0.52);
  aba.add(malha([p(new THREE.PlaneGeometry(0.4, 0.95), cor, [0.14, -0.5, 0.1], [-0.55, 0.5, 0])], MAT.pano));
  g.userData.aba = aba;
  return g;
}
// lanternas e fogueiras que iluminam de verdade à noite (ver mundo.js)
export const focosDeLuz = [];
export function criarFogueira() {
  const L = listas();
  for (let i = 0; i < 9; i++) { const a = i * 0.698; L.faceta.push(p(ico(0.16), 0x6e5340, [Math.cos(a) * 0.55, 0.08, Math.sin(a) * 0.55], [a, a, 0])); }
  for (let i = 0; i < 3; i++) L.fosco.push(p(cil(0.07, 0.07, 0.75), 0x4a3524, [0, 0.12, 0], [Math.PI / 2 - 0.1, i * 1.05, 0]));
  const g = feito(L), chamas = [];
  [[0.27, 0.75, 0xff8a2e], [0.18, 0.55, 0xffd23e], [0.1, 0.35, 0xfff0a0]].forEach(([r, h, c]) => {
    const m = new THREE.Mesh(cone(r, h, 7).translate(0, h / 2, 0), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.82, depthWrite: false, toneMapped: false }));
    m.position.y = 0.14; g.add(m); chamas.push(m);
  });
  g.userData = { chamas, fogo: true };
  focosDeLuz.push({ obj: g, y: 0.8, cor: 0xff8a30, forca: 26 });
  return g;
}
export function criarCaixa(cor = 0x7a5c3e) {
  const L = listas();
  L.fosco.push(p(caixa(0.9, 0.5, 0.6), cor, [0, 0.25, 0]), p(caixa(0.94, 0.14, 0.64), 0x5e4230, [0, 0.55, 0]));
  L.metal.push(p(caixa(0.12, 0.16, 0.03), 0xc9a227, [0, 0.46, 0.33]), p(caixa(0.05, 0.66, 0.63), 0x3a3a3c, [-0.32, 0.31, 0]), p(caixa(0.05, 0.66, 0.63), 0x3a3a3c, [0.32, 0.31, 0]));
  return feito(L);
}
export function criarCama() {
  const L = listas();
  L.fosco.push(p(caixa(0.9, 0.1, 1.9), 0x4a5a44, [0, 0.4, 0]), p(caixa(0.7, 0.12, 0.35), 0xb09a72, [0, 0.5, -0.7]));
  for (const x of [-0.4, 0.4]) for (const z of [-0.85, 0.85]) L.fosco.push(p(cil(0.035, 0.035, 0.4), 0x5e3d22, [x, 0.2, z]));
  return feito(L);
}
export function criarCabra() {
  const g = new THREE.Group(), L = listas();
  L.fosco.push(p(esf(0.32, 9), 0x6e4a2c, [0, 0.55, 0], [0, 0, 0], [0.75, 0.85, 1.3]), p(esf(0.14, 8), 0x7a5434, [0, 0.83, 0.46], [0, 0, 0], [0.85, 0.9, 1.2]), p(cil(0.07, 0.1, 0.3), 0x6e4a2c, [0, 0.7, 0.35], [0.7, 0, 0]), p(cone(0.03, 0.14, 5), 0x4a3020, [0, 0.62, -0.42], [-2.3, 0, 0]));
  for (const s of [-1, 1]) L.fosco.push(p(toro(0.1, 0.022, 8, Math.PI * 1.1), 0xd8cbb0, [s * 0.07, 0.96, 0.38], [0, Math.PI / 2, 0]), p(cone(0.035, 0.12, 4), 0x6e4a2c, [s * 0.14, 0.86, 0.45], [0, 0, -s * 1.5]), p(esf(0.022, 5), 0x14100c, [s * 0.08, 0.87, 0.59]));
  montar(g, L);
  const pernas = [];
  for (const x of [-0.14, 0.14]) for (const z of [-0.24, 0.24]) { const q = grupo(g, x, 0.42, z); q.add(malha([p(cil(0.04, 0.028, 0.42), 0x5a3c22, [0, -0.2, 0])])); pernas.push(q); }
  g.userData.pernas = pernas;
  return g;
}
export function criarLagarto() {
  return malha([p(esf(0.07, 6), 0x9a7a4a, [0, 0.05, 0], [0, 0, 0], [0.8, 0.6, 2]), p(cone(0.04, 0.26, 5), 0x8a6a3a, [0, 0.04, -0.24], [-Math.PI / 2, 0, 0]), p(esf(0.045, 5), 0xa88858, [0, 0.06, 0.17]), p(caixa(0.2, 0.015, 0.025), 0x7a5a30, [0, 0.03, 0.06]), p(caixa(0.2, 0.015, 0.025), 0x7a5a30, [0, 0.03, -0.07])]);
}

// Casa com interior visível: porta aberta, janela com cortina, cama, mesa, baú, tapete e lamparina.
export function criarCasa(o = {}) {
  const { w = 6, d = 5, h = 3, parede = 0xc9b18c, barro = 0xa67c52, cortina = 0xb03a2e, varanda = false, telhadoPano = false } = o;
  const L = listas(), e = 0.3, porta = 1.3;
  const bloco = (bw, bh, bd, cor, x, y, z) => L.fosco.push(p(caixa(bw, bh, bd), cor, [x, y, z]));
  bloco(w, h, e, parede, 0, h / 2, -d / 2 + e / 2);
  bloco(e, h, d, parede, -w / 2 + e / 2, h / 2, 0);
  bloco(e, h, d, parede, w / 2 - e / 2, h / 2, 0);
  const lado = (w - porta) / 2;
  bloco(lado, h, e, parede, -porta / 2 - lado / 2, h / 2, d / 2 - e / 2);
  bloco(lado, h, e, parede, porta / 2 + lado / 2, h / 2, d / 2 - e / 2);
  bloco(porta, h - 2.2, e, parede, 0, 2.2 + (h - 2.2) / 2, d / 2 - e / 2);
  for (const s of [-1, 1]) { bloco(w + 0.02, 0.5, 0.02, barro, 0, 0.25, s * (d / 2 + 0.005)); }
  bloco(porta * 0.2, 2.2, 0.08, 0x5e3d22, -porta * 0.6, 1.1, d / 2 + 0.06);
  // janela com cortina
  bloco(1.0, 0.95, 0.06, 0x5e3d22, porta / 2 + lado / 2, 1.6, d / 2 + 0.01);
  bloco(0.82, 0.77, 0.05, 0x1c130c, porta / 2 + lado / 2, 1.6, d / 2 + 0.03);
  L.pano.push(p(new THREE.PlaneGeometry(0.4, 0.8), cortina, [porta / 2 + lado / 2 - 0.22, 1.58, d / 2 + 0.075]), p(new THREE.PlaneGeometry(0.16, 0.8), cortina, [porta / 2 + lado / 2 + 0.33, 1.58, d / 2 + 0.075]));
  // telhado plano com vigas
  if (telhadoPano) L.pano.push(p(caixa(w + 0.5, 0.08, d + 0.5), 0x9a7b55, [0, h + 0.1, 0])); else bloco(w + 0.35, 0.18, d + 0.35, 0x5e3d22, 0, h + 0.09, 0);
  for (let x = -w / 2 + 0.6; x < w / 2; x += 1.2) L.fosco.push(p(cil(0.08, 0.08, d + 0.9, 7), 0x4a3018, [x, h - 0.06, 0], [Math.PI / 2, 0, 0]));
  // base de pedra, mureta do telhado, vergas e peitoril: dão espessura e profundidade
  for (const [bw, bd, x, z] of [[w + 0.14, 0.14, 0, -d / 2], [0.14, d, -w / 2, 0], [0.14, d, w / 2, 0], [lado + 0.07, 0.14, -porta / 2 - lado / 2, d / 2], [lado + 0.07, 0.14, porta / 2 + lado / 2, d / 2]]) L.faceta.push(p(caixa(bw, 0.34, bd), 0xa08060, [x, 0.17, z]));
  if (!telhadoPano) for (const [bw, bd, x, z] of [[w + 0.3, 0.22, 0, -d / 2], [w + 0.3, 0.22, 0, d / 2], [0.22, d, -w / 2, 0], [0.22, d, w / 2, 0]]) L.fosco.push(p(caixa(bw, 0.3, bd), parede, [x, h + 0.3, z]));
  for (const x of [-w / 2, w / 2]) for (const z of [-d / 2, d / 2]) L.fosco.push(p(cil(0.17, 0.2, h + 0.1, 12), parede, [x, h / 2, z]));
  L.madeira.push(p(caixa(porta + 0.3, 0.16, e + 0.12), 0x5e3d22, [0, 2.24, d / 2 - e / 2]), p(caixa(1.22, 0.09, 0.2), 0x6e4a2c, [porta / 2 + lado / 2, 1.09, d / 2 + 0.07]), p(caixa(1.22, 0.11, 0.14), 0x6e4a2c, [porta / 2 + lado / 2, 2.13, d / 2 + 0.05]));
  for (const s of [-1, 1]) L.madeira.push(p(caixa(0.11, 2.2, 0.16), 0x4a3018, [s * (porta / 2 + 0.03), 1.1, d / 2 - 0.02]));
  // interior
  bloco(w - 0.6, 0.04, d - 0.6, barro, 0, 0.02, 0);
  bloco(w * 0.4, 0.02, d * 0.4, cortina, 0.2, 0.05, 0.3); bloco(w * 0.28, 0.025, d * 0.28, 0xd9a441, 0.2, 0.052, 0.3);
  bloco(0.9, 0.25, 1.9, 0x4a5a44, -w / 2 + 0.85, 0.35, -d / 2 + 1.3); bloco(0.7, 0.12, 0.4, 0xb09a72, -w / 2 + 0.85, 0.52, -d / 2 + 0.65);
  bloco(1.0, 0.07, 0.7, 0x5e3d22, w / 2 - 1.0, 0.75, -d / 2 + 0.8);
  for (const x of [-0.4, 0.4]) for (const z of [-0.28, 0.28]) bloco(0.07, 0.72, 0.07, 0x4a3018, w / 2 - 1.0 + x, 0.37, -d / 2 + 0.8 + z);
  bloco(0.7, 0.45, 0.45, 0x7a5c3e, w / 2 - 0.7, 0.24, 0.3);
  L.brilho.push(p(esf(0.09, 8), 0xffc060, [w / 2 - 1.0, 0.92, -d / 2 + 0.8]));
  if (varanda) {
    bloco(w, 0.12, 1.8, 0x5e3d22, 0, h - 0.35, d / 2 + 0.9);
    for (const x of [-w / 2 + 0.2, w / 2 - 0.2]) bloco(0.16, h - 0.4, 0.16, 0x4a3018, x, (h - 0.4) / 2, d / 2 + 1.65);
    L.metal.push(p(cone(0.22, 0.34, 10), 0xc9a227, [w / 2 - 0.9, h - 0.65, d / 2 + 1.5]));
  }
  const g = feito(L);
  g.userData = { w, d, h, e, porta };
  return g;
}
export function criarPoco() {
  const L = listas();
  L.faceta.push(p(cil(1.3, 1.4, 0.9, 12, true), 0x8a6a52, [0, 0.45, 0]));
  L.pano.push(p(cil(1.1, 1.1, 0.9, 12, true), 0x6e5340, [0, 0.45, 0]));
  L.fosco.push(p(toro(1.22, 0.14, 16), 0xa3805f, [0, 0.9, 0], [Math.PI / 2, 0, 0]), p(cil(1.12, 1.12, 0.05, 14), 0x2e6a8a, [0, 0.6, 0]));
  for (const x of [-1.35, 1.35]) L.fosco.push(p(caixa(0.16, 2.4, 0.16), 0x5e3d22, [x, 1.2, 0]));
  L.fosco.push(p(cil(0.07, 0.07, 2.9), 0x4a3018, [0, 2.3, 0], [0, 0, Math.PI / 2]), p(toro(0.42, 0.05, 16), 0x5e3d22, [0, 2.3, 0], [0, Math.PI / 2, 0]), p(cil(0.012, 0.012, 0.9), 0x8a7a5a, [0.4, 1.85, 0]), p(cil(0.17, 0.14, 0.28, 10), 0x5e3d22, [0.4, 1.3, 0]));
  return feito(L);
}
export function criarTorre(h = 12) {
  const L = listas();
  for (const x of [-1, 1]) for (const z of [-1, 1]) L.fosco.push(p(cil(0.11, 0.16, h, 8), 0x5e3d22, [x * 1.2, h / 2, z * 1.2], [-z * 0.02, 0, x * 0.02]));
  for (let y = 2; y < h - 2; y += 2.6) for (const s of [-1, 1]) L.fosco.push(p(caixa(2.9, 0.08, 0.08), 0x4a3018, [0, y, s * 1.2], [0, 0, 0.7 * s]), p(caixa(0.08, 0.08, 2.9), 0x4a3018, [s * 1.2, y, 0], [0.7 * s, 0, 0]));
  L.fosco.push(p(caixa(3.2, 0.18, 3.2), 0x6e4a2c, [0, h - 2, 0]), p(cone(2.6, 1.4, 4), 0x8a4a2a, [0, h + 0.7, 0], [0, Math.PI / 4, 0]));
  L.metal.push(p(cone(0.36, 0.55, 10), 0xc9a227, [0, h - 0.6, 0]));
  return feito(L);
}
export function criarForja() {
  const L = listas();
  L.faceta.push(p(caixa(1.6, 1.0, 1.2), 0x6e5340, [0, 0.5, 0]), p(caixa(0.7, 1.6, 0.6), 0x6e5340, [0, 1.8, -0.3]));
  L.brilho.push(p(caixa(0.9, 0.06, 0.6), 0xff6a1a, [0, 1.02, 0.15]));
  L.metal.push(p(caixa(0.7, 0.18, 0.28), 0x3a3a3c, [1.7, 0.75, 0.4]), p(cone(0.14, 0.4, 8), 0x3a3a3c, [2.2, 0.76, 0.4], [0, 0, -Math.PI / 2]));
  L.fosco.push(p(cil(0.24, 0.3, 0.66), 0x5e3d22, [1.7, 0.33, 0.4]), p(caixa(2, 0.08, 0.35), 0x5e3d22, [-1.9, 1.3, 0]), p(caixa(0.08, 1.3, 0.3), 0x5e3d22, [-2.8, 0.65, 0]), p(caixa(0.08, 1.3, 0.3), 0x5e3d22, [-1, 0.65, 0]));
  for (let i = 0; i < 5; i++) L.metal.push(p(cil(0.03, 0.03, 0.4), 0x9aa0a8, [-2.6 + i * 0.35, 1.55, 0], [0, 0, 0.2]));
  for (const x of [-3.2, 2.9]) for (const z of [-1, 1.4]) L.fosco.push(p(cil(0.08, 0.08, 2.8), 0x4a3018, [x, 1.4, z]));
  L.pano.push(p(caixa(6.6, 0.07, 3), 0x8a6a45, [-0.15, 2.82, 0.2]));
  return feito(L);
}
export function criarArmazem() {
  const g = criarCasa({ w: 6, d: 5, parede: 0xb09878, cortina: 0xd9a441 });
  g.add(malha([p(caixa(1.3, 2.2, 0.1), 0x3a3a3c, [0, 1.1, 2.5]), p(toro(0.18, 0.03), 0x8a8a90, [0, 1.2, 2.58])], MAT.metal), malha([p(caixa(0.5, 0.5, 0.04), 0xffb02e, [0, 2.6, 2.53], [0, 0, 0.785])], MAT.brilho, false));
  return g;
}
export function criarCercado(r = 5, n = 18) {
  const L = listas();
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283, b = ((i + 1) / n) * 6.283;
    L.fosco.push(p(cil(0.07, 0.09, 1.1), 0x5e3d22, [Math.cos(a) * r, 0.55, Math.sin(a) * r]));
    if (i !== 0) for (const y of [0.55, 0.92]) { const l = 2 * r * Math.sin((b - a) / 2); L.fosco.push(p(caixa(l, 0.07, 0.05), 0x6e4a2c, [Math.cos((a + b) / 2) * r * Math.cos((b - a) / 2), y, Math.sin((a + b) / 2) * r * Math.cos((b - a) / 2)], [0, -(a + b) / 2 - Math.PI / 2, 0])); }
  }
  return feito(L);
}
export function criarLanterna() {
  const L = listas();
  L.fosco.push(p(cil(0.05, 0.07, 2.2), 0x4a3018, [0, 1.1, 0]), p(caixa(0.3, 0.05, 0.3), 0x3a3a3c, [0, 2.45, 0]));
  L.brilho.push(p(caixa(0.18, 0.24, 0.18), 0xffc870, [0, 2.3, 0]));
  const g = feito(L);
  focosDeLuz.push({ obj: g, y: 2.3, cor: 0xffb050, forca: 18 });
  return g;
}
export function criarBandeira(cor = 0xffb02e, consorcio = false, h = 7) {
  const g = new THREE.Group();
  g.add(malha([p(cil(0.06, 0.09, h), 0x4a3524, [0, h / 2, 0])]));
  const pano = grupo(g, 0, h - 0.6, 0), L = [p(caixa(1.6, 1.0, 0.03), cor, [0.85, 0, 0])];
  if (consorcio) L.push(...simboloConsorcio(0xd8d2c4, 0.28).map((q) => q.translate(0.85, 0, 0.04)), ...simboloConsorcio(0xd8d2c4, 0.28).map((q) => q.translate(0.85, 0, -0.04)));
  else for (const z of [-0.035, 0.035]) L.push(p(cone(0.22, 0.34, 10), 0x4a2a10, [0.85, 0.02, z], [0, 0, 0], [1, 1, 0.1]), p(esf(0.07, 8), 0x4a2a10, [0.85, -0.2, z], [0, 0, 0], [1, 1, 0.3]));
  pano.add(malha(L, MAT.pano));
  g.userData.pano = pano;
  return g;
}
export function criarJaula() {
  const L = listas();
  L.metal.push(p(caixa(3, 0.1, 3), 0x55565a, [0, 0.05, 0]), p(caixa(3, 0.1, 3), 0x55565a, [0, 2.35, 0]));
  for (let i = 0; i <= 10; i++) { const t = -1.45 + i * 0.29; for (const s of [-1.45, 1.45]) L.metal.push(p(cil(0.03, 0.03, 2.3), 0x3a3a3c, [t, 1.2, s]), p(cil(0.03, 0.03, 2.3), 0x3a3a3c, [s, 1.2, t])); }
  return feito(L);
}
export function criarHolofote() {
  const g = new THREE.Group();
  g.add(malha([p(cil(0.1, 0.16, 6), 0x4a6a8a, [0, 3, 0])], MAT.metal));
  const cab = grupo(g, 0, 6.1, 0);
  cab.add(malha([p(cil(0.34, 0.22, 0.45), 0xd8d2c4, [0, 0, 0], [Math.PI / 2 + 0.7, 0, 0])], MAT.metal));
  const feixe = new THREE.Mesh(new THREE.ConeGeometry(2.6, 11, 16, 1, true).translate(0, -5.5, 0), new THREE.MeshBasicMaterial({ color: 0xfff0c0, transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
  feixe.rotation.x = -0.85; cab.add(feixe);
  g.userData = { cab, feixe };
  return g;
}
export function criarSaco() {
  return malha([p(esf(0.3, 9), 0xc98a2e, [0, 0.24, 0], [0, 0, 0], [1, 0.85, 1]), p(cone(0.14, 0.2, 7), 0x8a5a1e, [0, 0.55, 0]), p(toro(0.1, 0.02), 0x4a3524, [0, 0.47, 0], [Math.PI / 2, 0, 0])]);
}
// Item caído no chão
export function criarItemChao(tipo, criarMao) {
  if (tipo === 'ambar') return malha([p(new THREE.OctahedronGeometry(0.16), 0xffb02e), p(new THREE.OctahedronGeometry(0.1), 0xffd070, [0.14, -0.05, 0.05]), p(new THREE.OctahedronGeometry(0.09), 0xff9a10, [-0.12, -0.06, -0.04])], MAT.brilho, false);
  if (tipo === 'suja') return malha([p(cil(0.11, 0.11, 0.32, 10), 0x8a8a8e), p(cil(0.075, 0.075, 0.06, 10), 0xc63a2e, [0, 0.19, 0]), p(esf(0.04, 6), 0xc63a2e, [0, 0, 0.11], [0, 0, 0], [1, 1.3, 0.3]), p(caixa(0.13, 0.014, 0.02), 0x1a1a1a, [0, 0, 0.125], [0, 0, 0.7])]);
  if (tipo === 'pecas') return malha([p(toro(0.14, 0.05, 8), 0x9aa0a8), p(cil(0.04, 0.04, 0.3), 0x6a6a70, [0.08, 0, 0], [0, 0, 0.8])], MAT.metal);
  return criarMao(tipo);
}
