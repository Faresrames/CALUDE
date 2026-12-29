// O Devorador (seção 6.6): anéis com placas sobrepostas, três mandíbulas, dentes, garganta em brasa, sem olhos.
import * as THREE from 'three';
import { p, malha, grupo, cil, cone, toro, MAT } from './comum.js';
import { VERMES } from '../dados.js';
import { clamp, rng } from '../util.js';

const cache = {};
// geometrias em raio 1 e comprimento de anel 1 (eixo Z = frente)
function geoAnel() {
  if (cache.anel) return cache.anel;
  const L = [p(cil(0.9, 0.86, 1.15, 14, true), 0x2e1a14, [0, 0, 0], [Math.PI / 2, 0, 0])];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const placa = (r0, r1, comp, arco, cor, z) => {
      const g = new THREE.CylinderGeometry(r0, r1, comp, 4, 1, true, -arco / 2, arco);
      g.rotateX(Math.PI / 2); g.rotateZ(a);
      return p(g, cor, [0, 0, z]);
    };
    L.push(placa(0.99, 1.1, 0.95, 0.66, i % 2 ? 0x7a3e22 : 0x74391f, -0.02), placa(1.095, 1.13, 0.16, 0.66, 0x5e2e18, -0.55));
    L.push(p(cone(0.09, 0.2, 4), 0x5e2e18, [Math.sin(a) * 1.1, -Math.cos(a) * 1.1, -0.5], [-Math.PI / 2 + 0.5, 0, a]));
  }
  return (cache.anel = malha(L, MAT.pano).geometry);
}
function geoMandibula(ang, nDentes, dMin, dMax, raio) {
  // pétala curva que parte da borda do anel (dobradiça em z=0) e se fecha num bico em z=+1.5
  const L = [];
  const arco = (Math.PI * 2) / 3 - 0.08;
  const petala = (rBase, rPonta, cor) => {
    const g = new THREE.CylinderGeometry(rPonta, rBase, 1.5, 8, 3, true, -arco / 2, arco);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) { const t = (pos.getY(i) + 0.75) / 1.5, r = Math.hypot(pos.getX(i), pos.getZ(i)); const k = r ? (rBase + (rPonta - rBase) * t * t) / r : 1; pos.setXYZ(i, pos.getX(i) * k, pos.getY(i), pos.getZ(i) * k); }
    g.computeVertexNormals(); g.translate(0, 0.75, 0); g.rotateX(Math.PI / 2);
    // o arco nasce em +Z (antes de deitar) e fica em -Y; gira para o ângulo pedido
    g.rotateZ(ang + Math.PI);
    return p(g, cor);
  };
  L.push(petala(1.04, 0.14, 0x6e3a20), petala(0.94, 0.07, 0x3a1e14));
  const r = rng(Math.round(ang * 100) + 7);
  for (let i = 0; i < nDentes; i++) {
    const fila = i % 3, t = 0.92 - fila * 0.27 - r() * 0.1, col = (Math.floor(i / 3) + 0.5 + r() * 0.3) / Math.ceil(nDentes / 3) - 0.5;
    const a = ang + col * arco * 0.92, rad = 0.94 + (0.07 - 0.94) * t * t;
    const comp = (dMin + (dMax - dMin) * t * (0.7 + r() * 0.3)) / raio;
    const d = cone(comp * 0.2, comp, 5);
    d.translate(0, comp / 2, 0);
    // dente apontando para o eixo e para dentro da garganta
    const dir = new THREE.Vector3(-Math.sin(a), -Math.cos(a), -0.55).normalize();
    d.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir));
    L.push(p(d, 0x14100e, [Math.sin(a) * rad, Math.cos(a) * rad, t * 1.5]));
  }
  return malha(L, MAT.pano).geometry;
}

export function criarVerme(tipo = 'medio') {
  const def = VERMES[tipo], R = def.diam / 2, n = def.aneis;
  const raiz = new THREE.Group();
  const aneis = [];
  const passo = (def.comp - R * 1.5) / n;
  for (let i = 0; i < n; i++) {
    const afina = i < n * 0.45 ? 1 : 1 - Math.pow((i - n * 0.45) / (n * 0.55), 1.4) * 0.82;
    const g = grupo(raiz);
    const m = new THREE.Mesh(geoAnel(), MAT.pano);
    m.userData.compartilhada = true;
    m.scale.set(R * afina, R * afina, passo * 1.12);
    m.castShadow = true; m.receiveShadow = true;
    g.add(m);
    aneis.push({ g, raio: R * afina, dist: R * 0.3 + (i + 0.5) * passo });
  }
  // cabeça: borda da boca + 3 mandíbulas + garganta
  const cabeca = grupo(raiz);
  const boca = grupo(cabeca); boca.scale.setScalar(R);
  boca.add(malha([p(toro(0.98, 0.1, 24), 0x5e2e18), p(cil(0.92, 0.55, 0.9, 16, true), 0x3a1e14, [0, 0, -0.45], [Math.PI / 2, 0, 0])], MAT.pano));
  const [dMin, dMax] = { filhote: [0.1, 0.2], medio: [0.25, 0.6], grande: [0.5, 1.2], colosso: [1.4, 3] }[tipo];
  const mandibulas = [0, (Math.PI * 2) / 3, (-Math.PI * 2) / 3].map((ang) => {
    const pivo = grupo(boca, Math.sin(ang) * 0.02, Math.cos(ang) * 0.02, 0);
    const m = new THREE.Mesh(geoMandibula(ang, def.dentes / 3, dMin, dMax, R), MAT.pano);
    m.castShadow = true; pivo.add(m);
    return { pivo, eixo: new THREE.Vector3(-Math.cos(ang), Math.sin(ang), 0) };
  });
  const garganta = new THREE.Mesh(new THREE.SphereGeometry(0.55, 14, 10), new THREE.MeshBasicMaterial({ color: 0xff7a1e, toneMapped: false }));
  garganta.position.z = -0.62; garganta.scale.z = 0.4; boca.add(garganta);
  const brasa = new THREE.Mesh(new THREE.CircleGeometry(0.75, 18), new THREE.MeshBasicMaterial({ color: 0xff5a10, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  brasa.position.z = -0.3; boca.add(brasa);

  const v = { tipo, def, R, raiz, cabeca, aneis, mandibulas, garganta, trilha: [], abertura: [0, 0, 0] };
  // abertura 0..1; a mandíbula de cima abre primeiro, as de baixo 0,15 s depois (atraso aplicado pela mola)
  v.abrir = (alvo, dt) => {
    mandibulas.forEach((m, i) => {
      v.atraso = v.atraso ?? [0, 0, 0];
      v.atraso[i] = alvo > v.abertura[i] ? (v.atraso[i] + dt) : 0;
      if (i === 0 || v.atraso[i] > 0.15 || alvo < v.abertura[i]) v.abertura[i] += (alvo - v.abertura[i]) * (1 - Math.exp(-7 * dt));
      m.pivo.quaternion.setFromAxisAngle(m.eixo, -v.abertura[i] * 1.0);
    });
    garganta.scale.setScalar(1 + Math.sin(performance.now() / 420) * 0.08); garganta.scale.z *= 0.4;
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
  v.liberar = () => { raiz.parent?.remove(raiz); mandibulas.forEach((m) => m.pivo.children[0].geometry.dispose()); };
  v.visivel = (y) => clamp(y, -R, R);
  return v;
}
