// O Devorador (seção 6.6): couro rachado com espinhos, colar de chifres, três mandíbulas, túnel de dentes, sem olhos.
import * as THREE from 'three';
import { grupo, MAT } from './comum.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { VERMES } from '../dados.js';
import { clamp, rng } from '../util.js';

const cache = {};
// ---------- ruído 3D para o couro rachado ----------
const hash = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
const sm = (t) => t * t * (3 - 2 * t);
function ruido(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = sm(x - i), v = sm(y - j), w = sm(z - k);
  const L = (a, b, t) => a + (b - a) * t;
  return L(L(L(hash(i, j, k), hash(i + 1, j, k), u), L(hash(i, j + 1, k), hash(i + 1, j + 1, k), u), v), L(L(hash(i, j, k + 1), hash(i + 1, j, k + 1), u), L(hash(i, j + 1, k + 1), hash(i + 1, j + 1, k + 1), u), v), w) * 2 - 1;
}
const COR = (h) => new THREE.Color(h);
const FENDA = COR(0x140a07), COURO = COR(0x6b5040), CINZA = COR(0x8c7964), FERRUGEM = COR(0x6e3822), BORDA = COR(0xab9276);
const CARNE = COR(0x5c1712), CARNE2 = COR(0x2a0806), BREU = COR(0x030000);

// malha a partir de uma função (u,v) -> [ponto, cor], ambos em 0..1
function superficie(nu, nv, f, inverter) {
  const pos = [], cor = [], uv = [], idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const [q, c] = f(i / nu, j / nv); pos.push(q[0], q[1], q[2]); cor.push(c.r, c.g, c.b); uv.push(i / nu, j / nv); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = j * (nu + 1) + i, b = a + 1, d = a + nu + 1, e = d + 1;
    if (inverter) idx.push(a, d, b, b, d, e); else idx.push(a, b, d, b, e, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}
// couro rachado: devolve [relevo, cor] num ponto
function couro(x, y, z, tom) {
  const grosso = ruido(x * 2.3 + tom, y * 2.3, z * 2.3), fino = ruido(x * 7, y * 7 + tom, z * 7), grao = ruido(x * 17, y * 17, z * 17 + tom);
  const racha = Math.max(0, 1 - Math.abs(ruido(x * 3.6, y * 3.6 + tom * 2, z * 3.6)) * 6.5);
  const relevo = grosso * 0.07 + fino * 0.028 + grao * 0.012 - racha * 0.075;
  const c = COURO.clone().lerp(CINZA, sm(Math.max(0, Math.min(1, grosso * 1.6 + 0.3)))).lerp(FERRUGEM, Math.max(0, ruido(x * 1.4 - tom, y * 1.4, z * 1.4)) * 1.3);
  c.lerp(FENDA, Math.min(1, racha * 1.2)).multiplyScalar(1 + grao * 0.28 + fino * 0.2);
  return [relevo, c];
}
// espinho/dente: cone curvo que nasce em "base" e aponta para "dir"
const _Y = new THREE.Vector3(0, 1, 0);
function espinho(base, dir, comp, raio, curva, cor, lados = 6) {
  const d = new THREE.ConeGeometry(raio, comp, lados, 4, true);
  d.translate(0, comp / 2, 0);
  const v = d.attributes.position, cores = new Float32Array(v.count * 3), c = new THREE.Color();
  for (let i = 0; i < v.count; i++) {
    const t = v.getY(i) / comp; v.setZ(i, v.getZ(i) - t * t * comp * curva);
    c.copy(cor).multiplyScalar(0.35 + t * 0.9).toArray(cores, i * 3); // raiz encardida, ponta clara
  }
  d.computeVertexNormals();
  d.setAttribute('color', new THREE.BufferAttribute(cores, 3));
  d.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(_Y, new THREE.Vector3(...dir).normalize()));
  d.translate(...base);
  return d;
}
const MARFIM = COR(0xd9c9a0), CHIFRE = COR(0x9c8566);

// anel do corpo: raio 1, comprimento 1 (eixo Z = frente). A borda de trás se levanta como telha sobre o anel seguinte.
function geoAnel(variante) {
  const chave = 'anel' + variante;
  if (cache[chave]) return cache[chave];
  const tom = variante * 7.31, placas = 7 + variante;
  const casca = superficie(96, 18, (u, v) => {
    const a = u * Math.PI * 2, z = 0.5 - v * 1.12, x = Math.cos(a), y = Math.sin(a);
    const [rel, c] = couro(x, y, z * 0.8, tom);
    const sulco = Math.pow(Math.abs(Math.sin((a * placas) / 2 + ruido(x * 2, y * 2, z * 2 + tom) * 0.9)), 0.22); // emendas entre placas
    const labio = Math.pow(v, 3) * 0.17;
    let r = 0.9 + labio + rel + (sulco - 1) * 0.08;
    if (v > 0.96) r -= 0.07;
    c.lerp(FENDA, (1 - sulco) * 0.85).lerp(BORDA, Math.max(0, v - 0.8) * 2.6 * sulco);
    if (v < 0.14) c.multiplyScalar(0.35 + v * 4.6); // sombra debaixo da telha da frente
    return [[x * r, y * r, z], c];
  }, true);
  const espinhos = [casca], r = rng(41 + variante);
  for (let i = 0; i < placas * 2; i++) {
    const a = ((i + r() * 0.6) / (placas * 2)) * Math.PI * 2, grande = i % 4 === variante % 4;
    espinhos.push(espinho([Math.cos(a) * 1.02, Math.sin(a) * 1.02, -0.5], [Math.cos(a) * 0.75, Math.sin(a) * 0.75, -1], grande ? 0.42 : 0.14 + r() * 0.12, grande ? 0.085 : 0.045, -0.25, CHIFRE));
  }
  const pele = superficie(48, 8, (u, v) => {
    const a = u * Math.PI * 2, z = 0.6 - v * 1.2, r = 0.75 - Math.abs(Math.sin(v * 19)) * 0.04;
    return [[Math.cos(a) * r, Math.sin(a) * r, z], CARNE2.clone().multiplyScalar(0.8 + ruido(a * 9, z * 9, tom) * 0.3)];
  }, true);
  return (cache[chave] = mergeGeometries([mergeGeometries(espinhos), pele], true));
}

// uma das três mandíbulas, em direção "alfa": nasce na borda (z=0) e fecha em bico em z=+1.7
function geoMandibula(alfa) {
  const chave = 'mand' + alfa.toFixed(2);
  if (cache[chave]) return cache[chave];
  const L = 1.7, meio = Math.PI / 3 - 0.02;
  const larg = (t) => meio * (1 - Math.pow(t, 3) * 0.45);
  const raioF = (t) => 1.12 - 1.06 * Math.pow(t, 2.1) + Math.sin(t * Math.PI) * 0.12;
  const raioD = (t) => raioF(t) - 0.17 * (1 - t) - 0.015;
  const ponto = (w, t, r) => { const a = alfa + w * larg(t); return [Math.cos(a) * r, Math.sin(a) * r, t * L]; };
  const fora = superficie(44, 30, (u, t) => {
    const w = u * 2 - 1, q = ponto(w, t, 1), [rel, c] = couro(q[0], q[1], q[2] * 0.8, alfa * 3);
    const crista = Math.max(0, 1 - Math.abs(w) * 6) * 0.07 * Math.sin(t * Math.PI), degrau = ((t * 5) % 1) * 0.045;
    c.lerp(FENDA, ((t * 5) % 1) < 0.1 ? 0.6 : 0).lerp(BORDA, Math.max(0, t - 0.8) * 2);
    return [ponto(w, t, raioF(t) + rel * (1 - t * 0.6) + crista + degrau * (1 - t)), c];
  });
  const dentro = superficie(30, 24, (u, t) => {
    const w = u * 2 - 1, rugas = Math.sin(t * 46 + w * 3) * 0.014 + ruido(w * 6, t * 14, alfa) * 0.022;
    const c = CARNE.clone().lerp(CARNE2, 1 - t).multiplyScalar(0.85 + rugas * 14);
    return [ponto(w * 0.97, t, raioD(t) + rugas), c];
  }, true);
  const lados = [-1, 1].map((s) => superficie(30, 1, (t, v) => [ponto(s * (v ? 0.97 : 1), t, v ? raioD(t) : raioF(t)), CARNE.clone().lerp(BORDA, v ? 0 : 0.35)], s > 0));
  const carne = mergeGeometries([dentro, ...lados]);
  const r = rng(Math.round(alfa * 100) + 77), dentes = [];
  const eixo = (w, t, incl) => { const a = alfa + w * larg(t); return [-Math.cos(a), -Math.sin(a), incl]; };
  // presas grandes nas duas beiradas
  for (const s of [-1, 1]) for (let i = 0; i < 11; i++) {
    const t = 0.1 + (i / 11) * 0.86, comp = (i % 3 === 1 ? 0.5 : 0.24) * (0.8 + r() * 0.4) * (1 - t * 0.25);
    const base = ponto(s * 0.93, t, raioD(t)), tang = ponto(s * 1.2, t, raioD(t));
    const d = eixo(s * 0.93, t, -0.3);
    dentes.push(espinho(base, [d[0] * 0.8 + (tang[0] - base[0]) * 0.8, d[1] * 0.8 + (tang[1] - base[1]) * 0.8, d[2]], comp, 0.028 + comp * 0.07, 0.35, MARFIM));
  }
  // fileiras menores forrando o céu da boca
  for (let f = 0; f < 6; f++) for (let i = 0; i < 9 - f; i++) {
    const t = 0.06 + f * 0.15 + r() * 0.04, w = ((i + 0.5 + (r() - 0.5) * 0.5) / (9 - f)) * 1.5 - 0.75;
    dentes.push(espinho(ponto(w, t, raioD(t) + 0.02), eixo(w, t, -0.6), 0.1 + r() * 0.13, 0.032, 0.3, MARFIM, 5));
  }
  dentes.push(espinho(ponto(0, 0.95, raioF(0.95)), [-Math.cos(alfa) * 0.5, -Math.sin(alfa) * 0.5, 1], 0.42, 0.075, 0.5, CHIFRE, 7));
  return (cache[chave] = mergeGeometries([fora, carne, mergeGeometries(dentes)], true));
}

// boca fixa: colar grosso com chifres e o túnel de dentes que some no escuro
function geoGoela() {
  if (cache.goela) return cache.goela;
  const colar = superficie(96, 14, (u, v) => {
    const a = u * Math.PI * 2, b = v * Math.PI * 1.4 - 0.7, x = Math.cos(a), y = Math.sin(a);
    const [rel, c] = couro(x * 1.1, y * 1.1, b * 0.3, 9), r = 1.05 + Math.cos(b) * 0.24 + rel * 1.4;
    return [[x * r, y * r, Math.sin(b) * 0.3 - 0.12], c];
  });
  const chifres = [colar], r = rng(5);
  for (let i = 0; i < 18; i++) {
    const a = ((i + r() * 0.4) / 18) * Math.PI * 2, comp = (i % 3 === 0 ? 0.75 : 0.34) * (0.8 + r() * 0.4);
    chifres.push(espinho([Math.cos(a) * 1.17, Math.sin(a) * 1.17, -0.25], [Math.cos(a), Math.sin(a), -0.85], comp, comp * 0.16, -0.35, CHIFRE, 7));
  }
  const raioT = (p) => 1.04 - p * 0.86;
  const tunel = superficie(64, 30, (u, p) => {
    const a = u * Math.PI * 2, rr = raioT(p) + Math.sin(p * 44) * 0.035 * (1 - p) + ruido(a * 7, p * 12, 3) * 0.03;
    const c = CARNE.clone().lerp(CARNE2, Math.min(1, p * 2)).lerp(BREU, Math.max(0, p * 1.7 - 0.55)).multiplyScalar(0.9 + Math.sin(p * 44) * 0.25);
    return [[Math.cos(a) * rr, Math.sin(a) * rr, 0.06 - p * 1.9], c];
  });
  const fundo = superficie(32, 1, (u, v) => [[Math.cos(u * Math.PI * 2) * 0.2 * (1 - v), Math.sin(u * Math.PI * 2) * 0.2 * (1 - v), -1.84], BREU.clone()]);
  const dentes = [];
  for (let k = 0; k < 8; k++) {
    const p = k * 0.092, n = 34 - k * 2, rr = raioT(p) + 0.01, escuro = MARFIM.clone().lerp(CARNE2, k / 9);
    for (let i = 0; i < n; i++) {
      const a = ((i + (k % 2) * 0.5 + r() * 0.25) / n) * Math.PI * 2, comp = (0.34 - k * 0.026) * (0.65 + r() * 0.6) * (i % 2 ? 0.7 : 1);
      dentes.push(espinho([Math.cos(a) * rr, Math.sin(a) * rr, 0.06 - p * 1.9], [-Math.cos(a), -Math.sin(a), 0.4 + r() * 0.3], comp, comp * 0.11, 0.3, escuro, 5));
    }
  }
  return (cache.goela = mergeGeometries([mergeGeometries(chifres), mergeGeometries([tunel, fundo]), mergeGeometries(dentes)], true));
}

export function criarVerme(tipo = 'medio') {
  const def = VERMES[tipo], R = def.diam / 2, n = def.aneis;
  const raiz = new THREE.Group();
  const aneis = [];
  const passo = (def.comp - R * 1.5) / n;
  for (let i = 0; i < n; i++) {
    const afina = i < n * 0.45 ? 1 : 1 - Math.pow((i - n * 0.45) / (n * 0.55), 1.4) * 0.82;
    const g = grupo(raiz);
    const m = new THREE.Mesh(geoAnel(i % 3), [MAT.couraca, MAT.umida]);
    m.rotation.z = i * 2.4; // gira cada anel para o couro não repetir
    m.userData.compartilhada = true;
    m.scale.set(R * afina, R * afina, passo * 1.12);
    m.castShadow = true; m.receiveShadow = true;
    g.add(m);
    aneis.push({ g, raio: R * afina, dist: R * 0.3 + (i + 0.5) * passo });
  }
  // cabeça: colar com chifres + túnel de dentes + 3 mandíbulas. Sem olhos.
  const cabeca = grupo(raiz);
  const boca = grupo(cabeca); boca.scale.setScalar(R * 1.15);
  const goela = new THREE.Mesh(geoGoela(), [MAT.couraca, MAT.carne, MAT.osso]); goela.castShadow = true; boca.add(goela);
  const mandibulas = [Math.PI / 2, Math.PI / 2 + (Math.PI * 2) / 3, Math.PI / 2 - (Math.PI * 2) / 3].map((alfa) => {
    const dx = Math.cos(alfa) * 1.1, dy = Math.sin(alfa) * 1.1;
    const pivo = grupo(boca, dx, dy, 0); // dobradiça na borda
    const m = new THREE.Mesh(geoMandibula(alfa), [MAT.couraca, MAT.carne, MAT.osso]);
    m.position.set(-dx, -dy, 0); m.castShadow = true; pivo.add(m);
    return { pivo, eixo: new THREE.Vector3(-Math.sin(alfa), Math.cos(alfa), 0) };
  });
  const garganta = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), new THREE.MeshBasicMaterial({ color: 0x4a0a00, toneMapped: false }));
  garganta.position.z = -1.78; boca.add(garganta);

  const v = { tipo, def, R, raiz, cabeca, aneis, mandibulas, garganta, trilha: [], abertura: [0, 0, 0] };
  // abertura 0..1; a mandíbula de cima abre primeiro, as de baixo 0,15 s depois (atraso aplicado pela mola)
  v.abrir = (alvo, dt) => {
    mandibulas.forEach((m, i) => {
      v.atraso = v.atraso ?? [0, 0, 0];
      v.atraso[i] = alvo > v.abertura[i] ? (v.atraso[i] + dt) : 0;
      if (i === 0 || v.atraso[i] > 0.15 || alvo < v.abertura[i]) v.abertura[i] += (alvo - v.abertura[i]) * (1 - Math.exp(-7 * dt));
      // nunca fecha de todo (os dentes aparecem) e, no bote, escancara e treme
      const treme = Math.sin(performance.now() / 45 + i * 2.1) * 0.025 * v.abertura[i];
      m.pivo.quaternion.setFromAxisAngle(m.eixo, 0.14 + v.abertura[i] * 0.82 + treme);
    });
    garganta.scale.setScalar(1 + Math.sin(performance.now() / 420) * 0.25);
  };
  v.abrir(0, 0.016);

  // Corpo segue o caminho percorrido pela cabeça: ondulação, salto e mergulho saem de graça.
  v.reiniciar = (pos, dir) => {
    v.trilha.length = 0;
    for (let i = 0; i <= 80; i++) v.trilha.push(pos.clone().addScaledVector(dir, -(def.comp * 1.1 * i) / 80));
    v.cabeca.position.copy(pos); v.cabeca.lookAt(pos.clone().add(dir)); v.seguir();
  };
  v.mover = (pos) => {
    const ant = v.trilha[0];
    const d = ant.distanceTo(pos);
    if (d > def.comp / 120) v.trilha.unshift(pos.clone()); else ant.copy(pos);
    if (d > 0.001) v.cabeca.lookAt(pos.x + (pos.x - (v.trilha[1] || ant).x), pos.y + (pos.y - (v.trilha[1] || ant).y), pos.z + (pos.z - (v.trilha[1] || ant).z));
    v.cabeca.position.copy(pos);
    if (v.trilha.length > 260) v.trilha.length = 260;
    v.seguir();
  };
  const a = new THREE.Vector3(), b = new THREE.Vector3();
  v.ponto = (dist, alvo) => {
    let soma = 0;
    a.copy(v.cabeca.position);
    for (let i = 0; i < v.trilha.length; i++) {
      const q = v.trilha[i], d = a.distanceTo(q);
      if (soma + d >= dist) return alvo.copy(a).lerp(q, d ? (dist - soma) / d : 0);
      soma += d; a.copy(q);
    }
    const t = v.trilha;
    b.copy(t[t.length - 1]).sub(t[t.length - 2] || v.cabeca.position).normalize();
    return alvo.copy(a).addScaledVector(b, dist - soma);
  };
  const pa = new THREE.Vector3(), pf = new THREE.Vector3();
  v.seguir = (t = 0) => {
    if (!v.trilha.length) return;
    pf.copy(v.cabeca.position);
    aneis.forEach((an, i) => {
      v.ponto(an.dist, pa);
      an.g.position.copy(pa);
      an.g.lookAt(pf);
      // placas abrindo e fechando de leve, com atraso de 0,08 s por anel
      const s = 1 + Math.sin(t * 5 - i * 0.4) * 0.025;
      an.g.scale.set(s, s, 1);
      pf.copy(pa);
    });
  };
  v.liberar = () => { raiz.parent?.remove(raiz); }; // geometrias ficam no cache para o próximo verme
  v.visivel = (y) => clamp(y, -R, R);
  return v;
}
