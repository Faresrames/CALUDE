// Personagens (seções 6.1 a 6.5). Frente = +Z. Altura de referência 1,80 m, escalada por opção.
import * as THREE from 'three';
import { p, malha, grupo, caixa, cil, esf, cone, toro, capsula, MAT } from './comum.js';
import { PELES } from '../dados.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import CORPO from '../assets/corpo.json';
import corpoBin from '../assets/corpo.bin';
import { clamp, lerp } from '../util.js';
import { pecaDeMao } from './escaneados.js';

// Objetos de mão: a empunhadura fica na origem.
export function criarItemMao(tipo, faixa = 0xffb02e) {
  const g = new THREE.Group(); const f = [], m = [], b = [];
  if (tipo === 'lamina' || tipo === 'lamina2') { g.add(pecaDeMao('adaga', 0.68, 0.23, Math.PI / 2)); return g; }
  if (tipo === 'cantil') { g.add(pecaDeMao('cantil', 0.3, 0.5)); return g; }
  if (tipo === 'curta') {
    // lâmina de um gume: perfil extrudado com chanfro (o fio brilha), sulco, guarda, cabo enrolado em couro e pomo
    const L = tipo === 'curta' ? 0.3 : 0.5, cor = tipo === 'lamina2' ? 0xe2e8ee : 0xc4c8ce;
    const s = new THREE.Shape();
    s.moveTo(-0.022, 0); s.lineTo(0.028, 0); s.bezierCurveTo(0.03, L * 0.45, 0.046, L * 0.7, 0.03, L * 0.86); s.quadraticCurveTo(0.012, L * 0.97, -0.012, L);
    s.quadraticCurveTo(-0.016, L * 0.7, -0.02, L * 0.5); s.closePath();
    const lam = new THREE.ExtrudeGeometry(s, { depth: 0.002, bevelEnabled: true, bevelThickness: 0.005, bevelSize: 0.008, bevelSegments: 1, curveSegments: 14 });
    lam.translate(0, 0.095, -0.001); lam.rotateY(-Math.PI / 2);
    m.push(p(lam, cor));
    for (const x of [-0.0065, 0.0065]) m.push(p(caixa(0.001, L * 0.62, 0.008), 0x6a6e74, [x, 0.095 + L * 0.34, -0.008]));
    m.push(p(caixa(0.028, 0.022, 0.11), 0x6a5a3a, [0, 0.083, 0.003]), p(esf(0.014, 10), 0x6a5a3a, [0, 0.083, 0.06]), p(esf(0.014, 10), 0x6a5a3a, [0, 0.083, -0.054]));
    f.push(p(cil(0.018, 0.021, 0.15, 14), 0x5e4230, [0, -0.002, 0]));
    for (let i = 0; i < 9; i++) f.push(p(toro(0.0205, 0.0042, 14), i % 2 ? 0x6b4a30 : 0x4a3020, [0, -0.064 + i * 0.016, 0], [Math.PI / 2 + 0.22, 0, 0]));
    m.push(p(esf(0.027, 14), 0x8a7448, [0, -0.09, 0], [0, 0, 0], [1, 0.75, 1]));
  } else if (tipo === 'lanca' || tipo === 'lancaLonga') {
    const L = tipo === 'lanca' ? 2.2 : 2.4;
    f.push(p(cil(0.022, 0.022, L - 0.3), 0x4a3524, [0, 0.25, 0]), p(cil(0.04, 0.03, 0.18), faixa, [0, L / 2 - 0.1, 0]));
    m.push(p(cone(0.07, 0.3, 3), 0xc9ced6, [0, L / 2 + 0.25, 0]));
  } else if (tipo === 'rifle' || tipo === 'rifleLongo') {
    const L = tipo === 'rifle' ? 0.95 : 1.3;
    f.push(p(caixa(0.06, 0.12, L * 0.55), 0x2e2e33, [0, 0.02, L * 0.08]), p(caixa(0.05, 0.14, 0.18), 0x2e2e33, [0, -0.02, -L * 0.24]));
    m.push(p(cil(0.018, 0.018, L * 0.45), 0x55565a, [0, 0.04, L * 0.55], [Math.PI / 2, 0, 0]));
    f.push(p(caixa(0.04, 0.16, 0.07), 0x4a6a8a, [0, -0.08, L * 0.14], [0.3, 0, 0]), p(caixa(0.07, 0.03, L * 0.3), 0x4a6a8a, [0, 0.09, L * 0.1]));
    if (tipo === 'rifleLongo') m.push(p(cil(0.035, 0.035, 0.25), 0x3a3a3c, [0, 0.14, L * 0.1], [Math.PI / 2, 0, 0]));
    b.push(p(esf(0.018, 6), 0xff3020, [0, 0.07, L * 0.77]));
  } else if (tipo === 'cabo' || tipo === 'cabo2') {
    for (const x of tipo === 'cabo2' ? [-0.07, 0.07] : [0]) {
      m.push(p(cil(0.055, 0.055, 0.8), 0x55565a, [x, 0.02, 0.15], [Math.PI / 2, 0, 0]));
      for (let i = 0; i < 3; i++) { const a = i * 2.09; m.push(p(cone(0.02, 0.17, 4), 0xc9ced6, [x + Math.cos(a) * 0.06, 0.02 + Math.sin(a) * 0.06, 0.6], [Math.PI / 2 - Math.sin(a) * 0.4, 0, -Math.cos(a) * 0.4])); }
    }
    f.push(p(cil(0.11, 0.11, 0.09), 0x6b4f35, [tipo === 'cabo2' ? 0.17 : 0.11, 0, 0.05], [0, 0, Math.PI / 2]), p(caixa(0.04, 0.14, 0.06), 0x2e2e33, [0, -0.07, 0]));
  } else if (tipo === 'tambor') {
    f.push(p(cil(0.14, 0.14, 0.1), 0x5e4230), p(cil(0.13, 0.13, 0.11), 0xd8c4a0));
  } else if (tipo === 'martelo') {
    f.push(p(cil(0.018, 0.018, 0.34), 0x4a3524, [0, 0.1, 0]), p(caixa(0.14, 0.08, 0.08), 0x3a3a3c, [0, 0.28, 0]));
  } else if (tipo === 'comida') f.push(p(esf(0.06, 7), 0x8a4a2a), p(esf(0.05, 7), 0x6e3a20, [0.05, 0.03, 0]));
  if (f.length) g.add(malha(f, MAT.couro)); if (m.length) g.add(malha(m, MAT.metal)); if (b.length) g.add(malha(b, MAT.brilho, false));
  return g;
}

export function simboloConsorcio(cor = 0x4a6a8a, r = 0.14) {
  return [p(toro(r, r * 0.14, 18), cor), p(caixa(r * 2.4, r * 0.16, r * 0.2), cor, [0, 0, 0], [0, 0, 0.6])];
}

/* Humanoide genérico: corpo humano do MakeHuman (CC0) preso às juntas do jogo por pele (skinning),
   vestido e equipado por código. Juntas em h.j: quadril, tronco, pescoco, ombroE/D, cotoveloE/D, maoE/D, coxaE/D, joelhoE/D, peE/D, capa[] e lenco[]. */
const cacheCorpo = {};
function dadosCorpo(chave) {
  if (cacheCorpo[chave]) return cacheCorpo[chave];
  const m = CORPO[chave], dv = new DataView(corpoBin.buffer, corpoBin.byteOffset + m.ini);
  const pos = new Float32Array(m.nv * 3), si = new Uint16Array(m.nv * 4), sw = new Float32Array(m.nv * 4), idx = new Uint16Array(m.nt * 3);
  let o = 0;
  for (let i = 0; i < m.nv * 3; i++, o += 2) pos[i] = dv.getInt16(o, true) / 8000;
  for (let i = 0; i < m.nv * 4; i++) si[i] = dv.getUint8(o++);
  for (let i = 0; i < m.nv * 4; i++) sw[i] = dv.getUint8(o++) / 255;
  for (let i = 0; i < m.nt * 3; i++, o += 2) idx[i] = dv.getUint16(o, true);
  // alisa tronco e quadril: a roupa cobre o corpo, sem desenho de anatomia
  const viz = Array.from({ length: m.nv }, () => new Set());
  for (let i = 0; i < idx.length; i += 3) for (let k = 0; k < 3; k++) { viz[idx[i + k]].add(idx[i + ((k + 1) % 3)]); viz[idx[i + k]].add(idx[i + ((k + 2) % 3)]); }
  const tronco = new Uint8Array(m.nv);
  for (let i = 0; i < m.nv; i++) { let w = 0; for (let k = 0; k < 4; k++) if (si[i * 4 + k] < 2 || /^pe[ED]$/.test(m.ordem[si[i * 4 + k]])) w += sw[i * 4 + k]; tronco[i] = w > 0.4; }
  for (let it = 0; it < 14; it++) {
    const ant = pos.slice();
    for (let i = 0; i < m.nv; i++) {
      if (!tronco[i] || !viz[i].size) continue;
      let x = 0, y = 0, z = 0; for (const v of viz[i]) { x += ant[v * 3]; y += ant[v * 3 + 1]; z += ant[v * 3 + 2]; }
      const n = viz[i].size;
      pos[i * 3] = lerp(ant[i * 3], x / n, 0.6); pos[i * 3 + 1] = lerp(ant[i * 3 + 1], y / n, 0.6); pos[i * 3 + 2] = lerp(ant[i * 3 + 2], z / n, 0.6);
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeVertexNormals();
  return (cacheCorpo[chave] = { m, pos, nor: g.attributes.normal.array, si, sw, idx });
}

const cor3 = new THREE.Color();
// Veste o corpo: cor e folga da roupa por região.
function vestir(d, o, sx, sz) {
  const { m, pos, nor, si, sw, idx } = d;
  const P = new Float32Array(m.nv * 3), C = new Float32Array(m.nv * 3), ehPele = new Uint8Array(m.nv);
  const J = m.juntas, olhoY = m.olhos[0][1];
  for (let i = 0; i < m.nv; i++) {
    let x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2];
    let k = 0; for (let n = 1; n < 4; n++) if (sw[i * 4 + n] > sw[i * 4 + k]) k = n;
    const junta = m.ordem[si[i * 4 + k]], base = junta.replace(/[ED]$/, '');
    let cor = o.roupa, folga = 0.012, pele = false, sujo = 0;
    if (base === 'pescoco') {
      const rosto = y > J.pescoco[1] + 0.035;
      cor = o.pele; folga = 0; pele = true;
      if (!rosto) { cor = o.junta; folga = 0.008; pele = false; }
      else if (o.capacete != null) { cor = o.capacete; folga = 0.016; pele = false; if (Math.abs(y - olhoY) < 0.022 && z > 0.06) { cor = o.visor ?? 0x1a1a1e; folga = 0.02; } }
      else if (o.lenco != null && y < olhoY - 0.028) { cor = o.lenco; folga = 0.01; pele = false; }
      else if (o.cabelo != null && (y > olhoY + 0.058 || (z < 0.045 && y > olhoY - 0.035) || (z < -0.005 && y > olhoY - 0.07))) { cor = o.cabelo; folga = 0.011; pele = false; }
      else if (o.barba != null && y < olhoY - 0.055 && z > 0.05) { cor = o.barba; folga = 0.014; pele = false; }
    } else if (base === 'mao') { cor = o.luva ?? o.pele; folga = o.luva != null ? 0.004 : 0; pele = o.luva == null; }
    else if (base === 'pe' || (base === 'joelho' && y < 0.36)) { cor = o.bota; folga = base === 'pe' ? 0.022 : 0.018; sujo = 0.1; }
    else if (base === 'ombro' || base === 'cotovelo') { folga = 0.012; if (base === 'cotovelo' && y < J['mao' + junta.slice(-1)][1] + 0.11) { cor = o.junta; folga = 0.016; } }
    else if (base === 'quadril' || base === 'tronco') { folga = 0.018; if (y > 0.93 && y < 1.0) { cor = o.cinto; folga = 0.026; } }
    else { folga = 0.016; if (o.calca != null) cor = o.calca; if (Math.abs(y - J.joelhoE[1]) < 0.06 && z > 0) { cor = o.junta; folga = 0.022; } }
    if (base === 'pe' && y < 0.022) cor = 0x1c140e; // sola
    // poeira acumulada na barra e nas botas
    cor3.set(cor);
    if (!pele) { const p_ = clamp((0.55 - y) * 0.6, 0, 0.3) * (1 - sujo * 2); cor3.lerp(AREIA_SUJA, p_ * (0.6 + 0.4 * Math.abs(Math.sin(x * 37 + z * 53)))); cor3.multiplyScalar(0.92 + 0.16 * Math.abs(Math.sin(x * 91 + y * 57 + z * 73) * Math.sin(y * 23))); }
    cor3.toArray(C, i * 3); ehPele[i] = pele;
    // dobras de pano
    const dobra = pele || base === 'pescoco' || base === 'mao' || base === 'pe' ? 0 : Math.sin(y * 96 + Math.sin(x * 41) * 2) * Math.sin(y * 37 + z * 29) * 0.0045;
    const f = folga + dobra;
    P[i * 3] = (x + nor[i * 3] * f) * sx; P[i * 3 + 1] = y + nor[i * 3 + 1] * f * 0.6; P[i * 3 + 2] = (z + nor[i * 3 + 2] * f) * sz;
  }
  const roupaI = [], peleI = [];
  for (let i = 0; i < idx.length; i += 3) { const l = ehPele[idx[i]] && ehPele[idx[i + 1]] && ehPele[idx[i + 2]] ? peleI : roupaI; l.push(idx[i], idx[i + 1], idx[i + 2]); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3));
  g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
  g.setIndex([...roupaI, ...peleI]); g.addGroup(0, roupaI.length, 0); g.addGroup(roupaI.length, peleI.length, 1);
  g.computeVertexNormals();
  return g;
}
const AREIA_SUJA = new THREE.Color(0xb08a5c);

// tecido amassado: desloca os vértices de uma geometria de forma suave
function amassar(g, f = 0.008, k = 45) {
  const p_ = g.attributes.position;
  for (let i = 0; i < p_.count; i++) {
    const x = p_.getX(i), y = p_.getY(i), z = p_.getZ(i), n = Math.sin(x * k + y * k * 0.7) * Math.sin(y * k * 1.3 + z * k) * f;
    const r = Math.hypot(x, z) || 1; p_.setXYZ(i, x + (x / r) * n, y + n * 0.5, z + (z / r) * n);
  }
  g.computeVertexNormals(); return g;
}
const tubo = (pts, r = 0.012, n = 16) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((v) => new THREE.Vector3(...v))), n, r, 6, false);
const arred = (l, a, p_, r = 0.03) => new RoundedBoxGeometry(l, a, p_, 2, Math.min(r, l / 2.2, a / 2.2, p_ / 2.2));

export function criarHumano(o = {}) {
  const {
    altura = 1.8, ombros = 0.46, grosso = 1, pele = 0xa9744f, roupa = 0x3a3a3c, junta = 0x2a2a2c, bota = 0x3e2a1c, luva = null,
    capa = null, capaComp = 1.05, lenco = null, oculos = false, capacete = null, visor = null, cabelo = null, barba = null,
    cinto = 0x4a3524, mochila = null, peitoral = null, borda = null, tubos = false, calca = null, tunica = null,
  } = o;
  const chave = o.fem ?? ombros < 0.43 ? 'm' : 'h';
  const d = dadosCorpo(chave), m = d.m, J = m.juntas;
  const sx = Math.pow(ombros / (chave === 'm' ? 0.41 : 0.46), 0.5) * Math.pow(grosso, 0.55), sz = Math.pow(grosso, 0.85);
  const raiz = new THREE.Group(), corpo = grupo(raiz);
  const j = {};
  const em = (n) => [J[n][0] * sx, J[n][1], J[n][2] * sz];
  const junt = (nome, pai, nomePai) => { const a = em(nome), b = nomePai ? em(nomePai) : [0, 0, 0]; return (j[nome] = grupo(pai, a[0] - b[0], a[1] - b[1], a[2] - b[2])); };
  junt('quadril', corpo); junt('tronco', j.quadril, 'quadril'); junt('pescoco', j.tronco, 'tronco');
  for (const l of ['E', 'D']) {
    junt('ombro' + l, j.tronco, 'tronco'); junt('cotovelo' + l, j['ombro' + l], 'ombro' + l); junt('mao' + l, j['cotovelo' + l], 'cotovelo' + l);
    junt('coxa' + l, j.quadril, 'quadril'); junt('joelho' + l, j['coxa' + l], 'coxa' + l); junt('pe' + l, j['joelho' + l], 'joelho' + l);
  }
  raiz.updateMatrixWorld(true);
  const pedindo = { roupa, junta, pele, bota, luva, lenco, capacete, visor, cabelo, barba, cinto, calca };
  const pelo = new THREE.SkinnedMesh(vestir(d, pedindo, sx, sz), [MAT.lona, MAT.pele]);
  pelo.castShadow = true; pelo.receiveShadow = true;
  corpo.add(pelo); pelo.updateMatrixWorld(true);
  pelo.bind(new THREE.Skeleton(m.ordem.map((n) => j[n])));
  pelo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.9, 0), 1.7);

  const listas = () => ({ fosco: [], lona: [], pano: [], couro: [], metal: [], pele: [], brilho: [] });
  const gr = (pai, L) => { for (const [k, l] of Object.entries(L)) if (l.length) pai.add(malha(l, MAT[k], k !== 'brilho')); return pai; };
  // coordenadas do mundo (pose de descanso) -> relativas à junta
  const rel = (n, x, y, z) => { const a = em(n); return [x - a[0], y - a[1], z - a[2]]; };

  // cintura: cinto com fivela, bolsos, cantil e abas do traje
  const Q = listas();
  Q.couro.push(p(toro(0.148, 0.022, 24), cinto, rel('quadril', 0, 0.965, 0), [Math.PI / 2, 0, 0], [sx, sz * 0.82, 1]));
  Q.metal.push(p(arred(0.055, 0.045, 0.02, 0.008), 0x8a8a90, rel('quadril', 0, 0.965, 0.138 * sz)));
  Q.couro.push(p(arred(0.085, 0.1, 0.055), 0x6b4f35, rel('quadril', 0.14 * sx, 0.915, 0.085 * sz), [0, 0.7, 0]), p(arred(0.06, 0.08, 0.04), 0x553d28, rel('quadril', 0.075 * sx, 0.915, 0.13 * sz)));
  if (mochila != null) Q.metal.push(p(cil(0.05, 0.05, 0.15, 14), 0x6e7b7a, rel('quadril', -0.19 * sx, 0.88, -0.01)), p(esf(0.05, 12), 0x6e7b7a, rel('quadril', -0.19 * sx, 0.955, -0.01), [0, 0, 0], [1, 0.45, 1]), p(cil(0.018, 0.022, 0.035, 8), 0x3a3a3c, rel('quadril', -0.19 * sx, 0.995, -0.01)));
  if (capa != null || peitoral == null) for (const [a0, a1] of [[-0.95, 0.95], [1.5, 2.55], [-2.55, -1.5]]) {
    const g = new THREE.CylinderGeometry(0.152, 0.185, 0.24, 10, 3, true, a0, a1 - a0);
    Q.pano.push(p(amassar(g, 0.007, 60), cor3.set(roupa).multiplyScalar(0.85).getHex(), rel('quadril', 0, 0.84, 0), [0, 0, 0], [sx, 1, sz * 0.86]));
  }
  if (tunica != null) {
    // túnica solta até a coxa, com barra mais escura
    const t = new THREE.CylinderGeometry(0.158, 0.215, 0.36, 28, 6, true);
    Q.pano.push(p(amassar(t, 0.009, 48), tunica, rel('quadril', 0, 0.8, -0.004), [0, 0, 0], [sx, 1, sz * 0.82]));
    Q.pano.push(p(new THREE.CylinderGeometry(0.212, 0.219, 0.035, 28, 1, true), cor3.set(tunica).multiplyScalar(0.55).getHex(), rel('quadril', 0, 0.625, -0.004), [0, 0, 0], [sx, 1, sz * 0.82]));
    Q.pano.push(p(toro(0.152, 0.03, 26), cor3.set(tunica).multiplyScalar(0.5).getHex(), rel('quadril', 0, 0.985, 0), [Math.PI / 2, 0, 0], [sx, sz * 0.83, 1]));
  }
  gr(j.quadril, Q);

  // tronco: gola, peitoral, tubos, correias e mochila
  const T = listas();
  if (tunica != null) {
    T.pano.push(p(amassar(new THREE.CylinderGeometry(0.182, 0.152, 0.4, 28, 8, true), 0.006, 55), tunica, rel('tronco', 0, 1.19, -0.002), [0, 0, 0], [sx, 1, sz * 0.8]));
    T.pano.push(p(new THREE.SphereGeometry(0.182, 28, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), tunica, rel('tronco', 0, 1.39, -0.002), [0, 0, 0], [sx, 0.42, sz * 0.8]));
    T.pano.push(p(toro(0.066, 0.016, 20), cor3.set(tunica).multiplyScalar(0.6).getHex(), rel('tronco', 0, 1.47, 0.006), [Math.PI / 2 + 0.2, 0, 0]));
    for (const s of [-1, 1]) j['ombro' + (s > 0 ? 'E' : 'D')].add(malha([p(amassar(new THREE.CylinderGeometry(0.064, 0.05, 0.27, 16, 5, true), 0.004, 70), tunica, [0, -0.11, 0])], MAT.pano));
  }
  if (peitoral != null) {
    T.metal.push(p(new THREE.CylinderGeometry(0.185, 0.155, 0.3, 24, 1, true), peitoral, rel('tronco', 0, 1.24, 0.005), [0, 0, 0], [sx, 1, sz * 0.8]), p(new THREE.SphereGeometry(0.185, 24, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), peitoral, rel('tronco', 0, 1.39, 0.005), [0, 0, 0], [sx, 0.35, sz * 0.8]));
    if (borda != null) T.metal.push(p(toro(0.158, 0.012, 24), borda, rel('tronco', 0, 1.1, 0.005), [Math.PI / 2, 0, 0], [sx, sz * 0.8, 1]), p(arred(0.045, 0.24, 0.025), borda, rel('tronco', 0, 1.25, 0.15 * sz)));
  }
  if (tubos) for (const s of [-1, 1]) {
    T.couro.push(p(tubo([[s * 0.05, 1.47, 0.085], [s * 0.11, 1.36, 0.16], [s * 0.13, 1.22, 0.15], [s * 0.09, 1.08, 0.15], [s * 0.13, 1.0, 0.11]], 0.009), 0x4a4a4e, rel('tronco', 0, 0, 0), [0, 0, 0], [sx, 1, sz]));
    T.metal.push(p(cil(0.02, 0.02, 0.028, 10), 0x8a8a90, rel('tronco', s * 0.11 * sx, 1.36, 0.162 * sz), [Math.PI / 2, 0, 0]));
  }
  if (mochila != null) {
    T.lona.push(p(arred(0.29, 0.34, 0.15, 0.06), mochila, rel('tronco', 0, 1.26, -0.205 * sz)), p(arred(0.2, 0.14, 0.06, 0.03), 0x553d28, rel('tronco', 0, 1.19, -0.29 * sz)));
    T.pano.push(p(cil(0.055, 0.055, 0.33, 14), 0x8a6a45, rel('tronco', 0, 1.46, -0.215 * sz), [0, 0, Math.PI / 2]));
    for (const s of [-1, 1]) {
      T.couro.push(p(tubo([[s * 0.09, 1.42, -0.14], [s * 0.12, 1.475, -0.01], [s * 0.115, 1.37, 0.14], [s * 0.1, 1.22, 0.155], [s * 0.13, 1.06, 0.1], [s * 0.1, 1.14, -0.13]], 0.016, 24), 0x4a3524, rel('tronco', 0, 0, 0), [0, 0, 0], [sx, 1, sz]));
      T.couro.push(p(toro(0.058, 0.008, 16), 0x4a3524, rel('tronco', s * 0.085 * sx, 1.46, -0.215 * sz), [0, Math.PI / 2, 0]));
    }
    T.metal.push(p(esf(0.024, 10), 0xc9a227, rel('tronco', 0.12 * sx, 1.15, -0.29 * sz)));
  }
  if (lenco != null) for (let i = 0; i < 3; i++) T.pano.push(p(amassar(toro(0.078 + i * 0.012, 0.028, 22), 0.007, 70), cor3.set(lenco).multiplyScalar(1 - i * 0.08).getHex(), rel('tronco', 0, 1.485 - i * 0.028, 0.004 + i * 0.008), [Math.PI / 2 + 0.16 * (i - 1), 0, i * 0.9], [1.05 * sx, 1.1, 1]));
  gr(j.tronco, T);

  // cabeça: olhos, sobrancelhas, capuz, óculos
  const C = listas();
  const [oe, od] = m.olhos;
  if (capacete == null) for (const ol of [oe, od]) {
    C.pele.push(p(esf(0.0135, 10), 0xd8d0c4, rel('pescoco', ol[0], ol[1], ol[2] - 0.0045), [0, 0, 0], [1.1, 0.8, 1]), p(esf(0.0066, 8), 0x2a1a10, rel('pescoco', ol[0], ol[1], ol[2] + 0.0082), [0, 0, 0], [1, 1, 0.5]));
    C.pele.push(p(arred(0.034, 0.007, 0.01, 0.003), cabelo ?? 0x2a1c12, rel('pescoco', ol[0] * 1.08, ol[1] + 0.024, ol[2] + 0.006), [0, ol[0] * 4, -ol[0] * 3]));
  }
  if (capacete != null) C.metal.push(p(new THREE.SphereGeometry(0.128, 28, 14, 0, Math.PI * 2, 0, Math.PI * 0.46), capacete, rel('pescoco', 0, 1.645, 0.03), [-0.12, 0, 0], [1, 1.05, 1.1]), p(toro(0.126, 0.01, 28), visor ?? 0x222222, rel('pescoco', 0, 1.655, 0.03), [Math.PI / 2 - 0.12, 0, 0], [1, 1.1, 1]));
  if (lenco != null) {
    // capuz aberto na frente, com dobras
    const g = new THREE.SphereGeometry(0.128, 30, 18, Math.PI / 2 + 0.95, Math.PI * 2 - 1.9, 0, Math.PI * 0.68);
    C.pano.push(p(amassar(g, 0.007, 55), cor3.set(capa ?? lenco).multiplyScalar(0.62).getHex(), rel('pescoco', 0, 1.635, 0.022), [-0.18, 0, 0], [1, 1.1, 1.12]));
    C.pano.push(p(amassar(toro(0.116, 0.017, 36, Math.PI * 1.45), 0.004, 80), lenco, rel('pescoco', 0, 1.64, 0.074), [-0.18, 0, -Math.PI * 0.225], [0.9, 1.12, 1]), p(amassar(toro(0.082, 0.02, 20, Math.PI), 0.004, 80), lenco, rel('pescoco', 0, 1.575, 0.045), [Math.PI / 2 + 0.25, 0, 0]));
  }
  if (oculos) {
    C.couro.push(p(toro(0.106, 0.008, 28), 0x222222, rel('pescoco', 0, oe[1] + 0.004, 0.034), [Math.PI / 2, 0, 0], [1, 1.12, 1]));
    for (const ol of [oe, od]) {
      C.metal.push(p(toro(0.026, 0.007, 16), 0x3a3a3c, rel('pescoco', ol[0] * 1.06, ol[1], ol[2] + 0.02), [0, ol[0] * 5, 0]));
      C.lente = C.lente || []; C.lente.push(p(esf(0.026, 14), 0xffa020, rel('pescoco', ol[0] * 1.06, ol[1], ol[2] + 0.017), [0, ol[0] * 5, 0], [1, 1, 0.32]));
    }
  }
  const { lente, ...Cr } = C;
  gr(j.pescoco, Cr);
  if (lente) j.pescoco.add(malha(lente, MAT.lente, false));

  // ombreiras e joelheiras
  for (const [lado, s] of [['E', 1], ['D', -1]]) {
    const B = listas();
    if (peitoral != null) {
      B.metal.push(p(new THREE.SphereGeometry(0.082 * grosso, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), peitoral, [s * 0.018, 0.012, 0], [0, 0, -s * 0.45], [1.1, 0.95, 1.1]));
      if (borda != null) B.metal.push(p(toro(0.082 * grosso, 0.008, 22), borda, [s * 0.024, -0.002, 0], [Math.PI / 2, s * 0.45, 0], [1.1, 1.1, 1]));
    } else if (tubos && s > 0) B.couro.push(p(new THREE.SphereGeometry(0.07, 18, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), 0x553d28, [s * 0.012, 0.014, 0], [0, 0, -s * 0.5], [1.1, 0.8, 1.15]));
    gr(j['ombro' + lado], B);
    const K = listas(); K.couro.push(p(new THREE.SphereGeometry(0.052 * grosso, 14, 8), junta, [0, 0.005, 0.045 * sz], [0, 0, 0], [0.95, 1.25, 0.55])); gr(j['joelho' + lado], K);
    const F = listas(); F.couro.push(p(arred(0.122 * grosso, 0.03, 0.29, 0.014), 0x1c140e, [0, -0.062, 0.05]), p(arred(0.116 * grosso, 0.085, 0.265, 0.042), bota, [0, -0.022, 0.048]), p(new THREE.CylinderGeometry(0.06 * grosso, 0.064 * grosso, 0.11, 16, 1, true), bota, [0, 0.035, 0]), p(toro(0.062 * grosso, 0.01, 18), 0x241a12, [0, 0.09, 0], [Math.PI / 2, 0, 0]));
    for (let i = 0; i < 3; i++) F.couro.push(p(arred(0.075, 0.009, 0.014, 0.004), 0x1c140e, [0, 0.022 - i * 0.004, 0.075 + i * 0.035], [0.45, 0, 0])); gr(j['pe' + lado], F);
  }

  // capa: uma única peça de pano presa a 5 correntes de 3 segmentos (ondula com atraso)
  j.capa = [];
  if (capa != null) {
    const larg = 0.62 * sx, seg = capaComp / 3, y0 = 1.44, z0 = -0.15 * sz - 0.085 * (mochila != null);
    const ossos = [];
    for (let f = 0; f < 5; f++) {
      const cadeia = []; let pai = j.tronco;
      for (let k = 0; k < 3; k++) {
        const g = grupo(pai, ...(k === 0 ? rel('tronco', (f - 2) * (larg / 5), y0, z0) : [(f - 2) * 0.014, -seg, 0]));
        cadeia.push(g); ossos.push(g); pai = g;
      }
      j.capa.push(cadeia);
    }
    const nc = 20, nl = 18, pos = [], cor = [], si = [], sw = [], idx = [];
    const base = new THREE.Color(capa), c = new THREE.Color();
    for (let l = 0; l <= nl; l++) {
      const v = l / nl;
      for (let i = 0; i <= nc; i++) {
        const u = (i / nc) * 4; // posição entre as correntes 0..4
        const x = (u - 2) * (larg / 5) * (1.12 + v * 0.75) * (i === 0 || i === nc ? 1.18 : 1);
        const barra = l === nl ? Math.sin(i * 2.3) * 0.035 + Math.sin(i * 5.1) * 0.015 : 0;
        const dobra = Math.sin(u * 5.1 + Math.sin(v * 3)) * 0.028 * (0.25 + v) + Math.sin(u * 11 + v * 7) * 0.006;
        const curva = Math.pow((u - 2) / 2, 2) * 0.09 * (1 - v * 0.6); // abraça os ombros
        pos.push(x, y0 - v * capaComp + barra, z0 + curva + dobra - (l < 2 ? (2 - l) * -0.02 : 0));
        c.copy(base).multiplyScalar(0.92 + dobra * 2.2 + 0.06 * Math.sin(u * 17 + v * 41)); if (v > 0.6) c.lerp(AREIA_SUJA, (v - 0.6) * 1.1);
        cor.push(c.r, c.g, c.b);
        const f0 = Math.min(3, Math.floor(u)), tf = u - f0;
        const s = v * 3 - 0.5, k0 = clamp(Math.floor(s), 0, 2), k1 = Math.min(2, k0 + 1), tk = clamp(s - k0, 0, 1);
        si.push(f0 * 3 + k0, (f0 + 1) * 3 + k0, f0 * 3 + k1, (f0 + 1) * 3 + k1);
        sw.push((1 - tf) * (1 - tk), tf * (1 - tk), (1 - tf) * tk, tf * tk);
      }
    }
    for (let l = 0; l < nl; l++) for (let i = 0; i < nc; i++) { const a = l * (nc + 1) + i, b = a + nc + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
    g.setIndex(idx); g.computeVertexNormals();
    raiz.updateMatrixWorld(true);
    const pano = new THREE.SkinnedMesh(g, MAT.pano); pano.castShadow = pano.receiveShadow = true;
    corpo.add(pano); pano.updateMatrixWorld(true); pano.bind(new THREE.Skeleton(ossos));
    pano.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.9, 0), 1.9);
  }
  j.lenco = [];
  if (lenco != null) {
    let pai = j.tronco;
    for (let k = 0; k < 3; k++) {
      const g = grupo(pai, ...(k ? [0, -0.14, 0] : rel('tronco', 0.075, 1.45, -0.09 - 0.14 * (mochila != null))));
      g.add(malha([p(amassar(new THREE.PlaneGeometry(0.1 - k * 0.022, 0.15, 3, 4), 0.006, 90), lenco, [0, -0.072, 0])], MAT.pano));
      j.lenco.push(g); pai = g;
    }
  }
  corpo.scale.setScalar(altura / m.topo);
  // detalhe por distância: corpo com menos triângulos e sem peças miúdas quando longe
  const geoPerto = pelo.geometry, miudas = [];
  let geoLonge = null, estaPerto = true;
  const lod = (perto) => {
    if (perto === estaPerto) return;
    estaPerto = perto;
    pelo.geometry = perto ? geoPerto : (geoLonge ||= vestir(dadosCorpo(chave + '_longe'), pedindo, sx, sz));
    if (!miudas.length) raiz.traverse((o) => { if (o.isMesh && !o.isSkinnedMesh) { o.geometry.computeBoundingSphere(); if (o.geometry.boundingSphere.radius < 0.13) miudas.push(o); } });
    for (const o of miudas) o.visible = perto;
  };
  const h = { raiz, corpo, j, altura, lod, pele: pelo, item: null, anim: { fase: 0, vel: 0, agacha: 0, ar: 0, capaV: 0, lado: 0, respira: Math.random() * 9 } };
  h.segurar = (tipo, faixa) => {
    if (h.tipoItem === tipo) return;
    h.tipoItem = tipo;
    if (h.item) { h.item.parent.remove(h.item); h.item.traverse((x) => x.geometry?.dispose()); h.item = null; }
    if (tipo) { h.item = criarItemMao(tipo, faixa); h.item.position.set(0, -0.085, 0.02); if (/rifle|cabo/.test(tipo)) h.item.rotation.x = Math.PI / 2; else h.item.rotation.x = Math.PI * 0.42; j.maoD.add(h.item); }
  };
  h.braco = (cor) => j.ombroE.add(malha([p(cil(0.062 * grosso, 0.058 * grosso, 0.055, 16, true), cor, [0, -0.13, 0])], MAT.pano));
  return h;
}

export const criarPersonagemPrincipal = () => criarHumano({ capa: 0xb8956a, lenco: 0x8a6a45, cabelo: 0x2a1c12, oculos: true, mochila: 0x6b4f35, tubos: true });
export function criarAliado(i = 0, comMascara = true) {
  const capas = [0xa98a5f, 0xb39468, 0xc4a878, 0xb89c70, 0xae9066], lencos = [0xa63d2e, 0x2e6e6a, 0xc9862b, 0x5b4a7a, 0x7a7a72];
  const fem = i % 2 === 1;
  const h = criarHumano({
    altura: 1.65 + ((i * 37) % 26) / 100, ombros: fem ? 0.4 : 0.47, grosso: fem ? 0.92 : 1.02, pele: PELES[i % 4], tubos: true, mochila: 0x6b4f35,
    capa: capas[i % 5], lenco: comMascara ? lencos[i % 5] : null, oculos: comMascara, cabelo: comMascara ? null : [0x1c130c, 0x2e2018, 0x777069][i % 3],
  });
  h.braco(0xffb02e);
  return h;
}
export function criarMorador(i = 0, o = {}) {
  const tunicas = [0x3f5f70, 0x8a3e2e, 0x5a6a40, 0xd8d0bc, 0x6a4a6a, 0x2e6e68], calcas = [0x3a3028, 0x2e3440, 0x4a3c2a];
  const t = tunicas[Math.abs(i) % 6];
  return criarHumano({ altura: 1.6 + ((i * 29) % 25) / 100, grosso: 1.02, ombros: i % 2 ? 0.4 : 0.46, roupa: t, tunica: t, calca: calcas[i % 3], junta: 0x6a5240, pele: PELES[(i + 1) % 4], cabelo: [0x1c130c, 0x2e2018, 0x8a827a, 0x14100c][i % 4], ...o });
}
export const criarMira = () => {
  const h = criarHumano({ altura: 1.74, ombros: 0.41, grosso: 0.93, roupa: 0x4e5a48, tunica: 0x4e5a48, calca: 0x3a3028, junta: 0x2e241c, capa: 0xa98a5f, lenco: null, cabelo: 0x24160e, mochila: 0x6b4f35, pele: 0xa9744f });
  h.j.tronco.add(malha([p(toro(0.085, 0.032, 18), 0x2e7d74, [0, 0.37, 0.02], [Math.PI / 2, 0, 0]), p(cil(0.02, 0.02, 2.2), 0x4a3524, [0.02, 0.12, -0.32], [0, 0, 0.5]), p(cone(0.045, 0.28, 8), 0xc9ced6, [-0.52, 1.1, -0.32], [0, 0, 0.5])]));
  h.j.pescoco.add(malha([p(toro(0.108, 0.01, 28), 0x222222, [0, 0.195, 0.03], [Math.PI / 2, 0, 0]), p(cil(0.03, 0.03, 0.03), 0xd8901f, [-0.035, 0.2, 0.128], [1.2, 0, 0]), p(cil(0.03, 0.03, 0.03), 0xd8901f, [0.035, 0.2, 0.128], [1.2, 0, 0])]));
  return h;
};
export const criarTomas = () => {
  const h = criarHumano({ altura: 1.7, roupa: 0x55504a, tunica: 0x55504a, calca: 0x2e2a26, junta: 0x2e241c, capa: 0x6b4a2f, cabelo: 0xe4ded2, barba: 0xeae6dc, pele: 0xa8734f });
  h.j.maoD.add(malha([p(cil(0.02, 0.026, 1.0), 0xe0d5bc, [0, -0.36, 0.03]), p(esf(0.04, 7), 0xe0d5bc, [0, 0.14, 0.03])]));
  return h;
};
export const criarLia = () => {
  const h = criarHumano({ altura: 1.72, grosso: 1.18, ombros: 0.47, roupa: 0x6e3a2a, tunica: 0x6e3a2a, calca: 0x2e2a26, cabelo: 0x2e1a10, pele: 0xc08a5e });
  h.j.tronco.add(malha([p(caixa(0.3, 0.5, 0.03), 0x7a4a28, [0, 0.15, 0.135]), p(caixa(0.04, 0.2, 0.02), 0x4a3524, [0.1, 0.45, 0.13]), p(caixa(0.04, 0.2, 0.02), 0x4a3524, [-0.1, 0.45, 0.13])]));
  h.segurar('martelo');
  return h;
};
export function criarSoldado() {
  const h = criarHumano({ altura: 1.82, roupa: 0x8b8880, junta: 0x33333a, bota: 0x3a3a40, luva: 0x2a2a2e, peitoral: 0xd8d2c4, borda: 0x4a6a8a, capacete: 0xd8d2c4, visor: 0x1a1a1e });
  h.j.tronco.add(malha([p(caixa(0.3, 0.38, 0.16), 0xb8b3a8, [0, 0.3, -0.21]), p(caixa(0.31, 0.06, 0.17), 0x4a6a8a, [0, 0.4, -0.21])]));
  h.segurar('rifle');
  return h;
}
export function criarGuarda() {
  const h = criarHumano({ altura: 1.95, ombros: 0.65, grosso: 1.4, roupa: 0x1e1e24, junta: 0x141418, bota: 0x1e1e24, luva: 0x1e1e24, peitoral: 0x26262e, borda: 0x24344e, capacete: 0x1e1e24, visor: 0x24344e });
  const escudo = grupo(h.j.cotoveloE, 0.06, -0.2, 0.16);
  escudo.add(malha([p(caixa(0.7, 1.3, 0.06), 0x1e1e24), p(caixa(0.62, 1.22, 0.02), 0x24344e, [0, 0, 0.035])], MAT.metal), malha(simboloConsorcio(0xc8d4e0, 0.18).map((g) => g.translate(0, 0.1, 0.055))));
  h.escudoObj = escudo;
  h.segurar('lancaLonga', 0x24344e);
  return h;
}
export function criarAtirador() {
  const h = criarHumano({ altura: 1.78, grosso: 0.82, ombros: 0.4, roupa: 0x6a6a6e, junta: 0x55555a, bota: 0x3c3c40, capa: 0x4a4a4e, capaComp: 0.7, capacete: 0x55555a });
  h.j.pescoco.add(malha([p(esf(0.032, 8), 0xff2a1a, [-0.033, 0.14, 0.14])], MAT.brilho, false), malha([p(cil(0.048, 0.048, 0.04), 0x2a2a2e, [-0.033, 0.14, 0.12], [Math.PI / 2, 0, 0])]));
  h.segurar('rifleLongo');
  return h;
}
export function criarSaqueador() {
  const h = criarHumano({ altura: 1.75, grosso: 0.9, roupa: 0x6e2430, junta: 0x8a4a2a, bota: 0x4a2a1c, lenco: 0x7a6a52, pele: 0xa8734f });
  h.j.tronco.add(malha([0, 1, 2, 3].map((i) => p(toro(0.155 - i * 0.006, 0.022, 14), i % 2 ? 0x8a4a2a : 0x6e2430, [0, 0.1 + i * 0.11, 0], [Math.PI / 2 + (i % 2 ? 0.2 : -0.15), 0, 0], [1.05 + i * 0.07, 0.75, 1]))));
  h.segurar('curta');
  const l2 = criarItemMao('curta'); l2.position.y = -0.04; l2.rotation.x = Math.PI * 0.42; h.j.maoE.add(l2);
  h.curvado = 0.45;
  return h;
}
export function criarComandante() {
  const h = criarHumano({ altura: 1.92, grosso: 1.15, ombros: 0.52, roupa: 0xd8d4c8, junta: 0x9a8a50, bota: 0xc9a227, luva: 0xede8dc, peitoral: 0xede8dc, borda: 0xc9a227, capacete: 0xede8dc, visor: 0x2a2418, capa: 0xc9a227, capaComp: 0.75 });
  h.j.pescoco.add(malha([p(caixa(0.03, 0.09, 0.24), 0xc9a227, [0, 0.31, -0.01]), p(caixa(0.028, 0.06, 0.1), 0xc9a227, [0, 0.36, -0.03]), p(caixa(0.012, 0.06, 0.012), 0x8a4a3a, [0.05, 0.13, 0.115], [0, 0, 0.5])], MAT.metal));
  h.j.cotoveloE.add(malha([p(cil(0.3, 0.3, 0.04, 18), 0xc9a227, [0.09, -0.14, 0.05], [0, 0, Math.PI / 2]), p(esf(0.08), 0xe8c858, [0.12, -0.14, 0.05])], MAT.metal));
  h.segurar('lamina2'); h.item.scale.setScalar(1.55);
  return h;
}
export function criarImperador() {
  const h = criarHumano({ altura: 1.9, grosso: 0.9, ombros: 0.44, roupa: 0xe8e4da, junta: 0xc9a227, bota: 0x1a1a20, luva: 0x101014, pele: 0xe3cdbd, cabelo: 0xf0eee8, barba: 0xeceae4, peitoral: 0x4a6b8a, borda: 0xc9a227, capa: 0x1e2e4a, capaComp: 1.5 });
  h.j.quadril.add(malha([p(cil(0.17, 0.27, 0.82, 14, true), 0xe8e4da, [0, -0.38, 0]), p(toro(0.27, 0.014, 24), 0xc9a227, [0, -0.79, 0], [Math.PI / 2, 0, 0])], MAT.pano));
  h.j.tronco.add(malha(simboloConsorcio(0xc9a227, 0.06).map((g) => g.translate(0, 0.33, 0.14)), MAT.metal));
  h.j.maoD.add(malha([p(esf(0.022, 6), 0xffb02e, [0, -0.04, 0.052])], MAT.brilho, false));
  h.j.pescoco.scale.set(0.95, 1.08, 0.95);
  return h;
}
export function criarDrone() {
  const raiz = new THREE.Group(), corpo = grupo(raiz);
  corpo.add(malha([p(esf(0.3, 14), 0x4a6b8a, [0, 0, 0], [0, 0, 0], [1, 0.6, 1])], MAT.metal), malha([p(esf(0.09, 8), 0xd63a2e, [0, -0.15, 0.12])], MAT.brilho, false));
  const anel = grupo(corpo); anel.add(malha([p(toro(0.4, 0.025, 24), 0x8aa0b8, [0, 0, 0], [Math.PI / 2, 0, 0]), p(esf(0.04), 0xd8d2c4, [0.4, 0, 0])], MAT.metal));
  return { raiz, corpo, anel, altura: 0.6, drone: true };
}
