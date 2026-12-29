// O Devorador (seção 6.6): anéis com placas sobrepostas, três mandíbulas, dentes, garganta em brasa, sem olhos.
import * as THREE from 'three';
import { p, malha, grupo, cil, cone, toro, MAT } from './comum.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { VERMES } from '../dados.js';
import { clamp, rng } from '../util.js';

const cache = {};
// geometrias em raio 1 e comprimento de anel 1 (eixo Z = frente)
const irregular = (g, f, k) => {
  const q = g.attributes.position;
  for (let i = 0; i < q.count; i++) {
    const x = q.getX(i), y = q.getY(i), z = q.getZ(i), n = 1 + Math.sin(x * k + z * 7.1) * Math.sin(y * k * 1.3 - z * 5.3) * f + Math.sin(x * k * 3 + y * 11) * Math.sin(y * k * 3.3 + x * 13) * f * 0.5;
    q.setXYZ(i, x * n, y * n, z);
  }
  g.computeVertexNormals(); return g;
};
function geoAnel() {
  if (cache.anel) return cache.anel;
  // pele escura e úmida entre as placas: cilindro com gomos
  const gomo = new THREE.CylinderGeometry(0.9, 0.9, 1.2, 48, 6, true);
  const q = gomo.attributes.position;
  for (let i = 0; i < q.count; i++) { const y = q.getY(i), k = 1 - 0.07 * Math.abs(Math.sin(y * 13)) + Math.sin(Math.atan2(q.getZ(i), q.getX(i)) * 23 + y * 9) * 0.012; q.setXYZ(i, q.getX(i) * k, y, q.getZ(i) * k); }
  gomo.computeVertexNormals(); gomo.rotateX(Math.PI / 2);
  const pele = [p(gomo, 0x3a211a)];
  const couro = [];
  const r = rng(31);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + (r() - 0.5) * 0.08, tom = [0x9a5630, 0x87472a, 0xa5643a][i % 3];
    const placa = (r0, r1, comp, arco, cor, z) => {
      const g = new THREE.CylinderGeometry(r0, r1, comp, 14, 6, true, -arco / 2, arco);
      // bordas irregulares e abaulamento, como pedra
      const v = g.attributes.position;
      for (let k = 0; k < v.count; k++) {
        const x = v.getX(k), y = v.getY(k), zz = v.getZ(k), t = y / comp + 0.5, ang = Math.atan2(x, zz) / (arco / 2);
        const bojo = 1 + 0.075 * Math.sin(t * Math.PI) * (1 - ang * ang * 0.8) - (Math.abs(ang) > 0.96 ? 0.07 : 0);
        v.setXYZ(k, x * bojo, y + (Math.abs(t - 0.5) > 0.49 ? Math.sin(ang * 9 + i * 3) * 0.05 : 0), zz * bojo);
      }
      g.rotateX(Math.PI / 2); g.rotateZ(a);
      return p(irregular(g, 0.014, 17 + i), cor, [0, 0, z]);
    };
    couro.push(placa(0.99, 1.1, 0.95 + r() * 0.08, 0.66, tom, -0.02), placa(1.09, 1.14, 0.17, 0.62, 0x6a361c, -0.55));
    couro.push(p(cone(0.075, 0.24, 7), 0x7a4224, [Math.sin(a) * 1.11, -Math.cos(a) * 1.11, -0.5], [-Math.PI / 2 + 0.55, 0, a]));
    for (let k = 0; k < 3; k++) { const b = a + (r() - 0.5) * 0.5, z = (r() - 0.5) * 0.7; couro.push(p(new THREE.IcosahedronGeometry(0.025 + r() * 0.035, 0), 0x6a361c, [Math.sin(b) * 1.12, -Math.cos(b) * 1.12, z], [r() * 3, r() * 3, 0])); }
  }
  const g = mergeGeometries([mergeGeometries(couro), mergeGeometries(pele)], true);
  return (cache.anel = g);
}
// dente curvo: cone que entorta para a ponta
function dente(comp, raioBase) {
  const d = new THREE.ConeGeometry(raioBase, comp, 8, 6);
  d.translate(0, comp / 2, 0);
  const v = d.attributes.position;
  for (let i = 0; i < v.count; i++) { const t = v.getY(i) / comp; v.setZ(i, v.getZ(i) - t * t * comp * 0.32); }
  d.computeVertexNormals(); return d;
}
function geoMandibula(ang, nDentes, dMin, dMax, raio) {
  // pétala curva que parte da borda do anel (dobradiça em z=0) e se fecha num bico em z=+1.5
  const fora = [], dentro = [], ossos = [];
  const arco = (Math.PI * 2) / 3 - 0.08;
  const petala = (rBase, rPonta, cor) => {
    const g = new THREE.CylinderGeometry(rPonta, rBase, 1.5, 22, 12, true, -arco / 2, arco);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) { const t = (pos.getY(i) + 0.75) / 1.5, r = Math.hypot(pos.getX(i), pos.getZ(i)); const k = r ? (rBase + (rPonta - rBase) * t * t) / r : 1; pos.setXYZ(i, pos.getX(i) * k, pos.getY(i), pos.getZ(i) * k); }
    g.computeVertexNormals(); g.translate(0, 0.75, 0); g.rotateX(Math.PI / 2);
    // o arco nasce em +Z (antes de deitar) e fica em -Y; gira para o ângulo pedido
    g.rotateZ(ang + Math.PI);
    return p(irregular(g, 0.016, 19), cor);
  };
  fora.push(petala(1.05, 0.14, 0x8e4e2c)); dentro.push(petala(0.94, 0.07, 0x5a241a));
  const r = rng(Math.round(ang * 100) + 7);
  for (let i = 0; i < nDentes * 2; i++) {
    const miudo = i >= nDentes, fila = i % 3, t = 0.92 - fila * 0.27 - r() * 0.1 - (miudo ? 0.13 : 0), col = (Math.floor((i % nDentes) / 3) + 0.5 + r() * 0.3 + (miudo ? 0.5 : 0)) / Math.ceil(nDentes / 3) - 0.5;
    const a = ang + col * arco * 0.92, rad = 0.94 + (0.07 - 0.94) * t * t;
    const comp = ((dMin + (dMax - dMin) * t * (0.7 + r() * 0.3)) / raio) * (miudo ? 0.5 : 1.15);
    const d = dente(comp, comp * 0.17);
    // dente apontando para o eixo e para dentro da garganta
    const dir = new THREE.Vector3(-Math.sin(a), -Math.cos(a), -0.55).normalize();
    d.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir));
    ossos.push(p(d, miudo ? 0x8a7650 : 0xcdbb8e, [Math.sin(a) * rad, Math.cos(a) * rad, t * 1.5]));
  }
  return mergeGeometries([mergeGeometries(fora), mergeGeometries(dentro), mergeGeometries(ossos)], true);
}

export function criarVerme(tipo = 'medio') {
  const def = VERMES[tipo], R = def.diam / 2, n = def.aneis;
  const raiz = new THREE.Group();
  const aneis = [];
  const passo = (def.comp - R * 1.5) / n;
  for (let i = 0; i < n; i++) {
    const afina = i < n * 0.45 ? 1 : 1 - Math.pow((i - n * 0.45) / (n * 0.55), 1.4) * 0.82;
    const g = grupo(raiz);
    const m = new THREE.Mesh(geoAnel(), [MAT.couraca, MAT.umida]);
    m.userData.compartilhada = true;
    m.scale.set(R * afina, R * afina, passo * 1.12);
    m.castShadow = true; m.receiveShadow = true;
    g.add(m);
    aneis.push({ g, raio: R * afina, dist: R * 0.3 + (i + 0.5) * passo });
  }
  // cabeça: borda da boca + 3 mandíbulas + garganta
  const cabeca = grupo(raiz);
  const boca = grupo(cabeca); boca.scale.setScalar(R);
  boca.add(malha([p(toro(0.98, 0.11, 48), 0x7a4224)], MAT.couraca), malha([p(cil(0.92, 0.55, 0.9, 40, true), 0x4a1c14, [0, 0, -0.45], [Math.PI / 2, 0, 0]), ...[0.2, 0.45, 0.7].map((z) => p(toro(0.86 - z * 0.45, 0.045, 40), 0x5a2418, [0, 0, -z]))], MAT.umida));
  const [dMin, dMax] = { filhote: [0.1, 0.2], medio: [0.25, 0.6], grande: [0.5, 1.2], colosso: [1.4, 3] }[tipo];
  const mandibulas = [0, (Math.PI * 2) / 3, (-Math.PI * 2) / 3].map((ang) => {
    const pivo = grupo(boca, Math.sin(ang) * 0.02, Math.cos(ang) * 0.02, 0);
    const m = new THREE.Mesh(geoMandibula(ang, def.dentes / 3, dMin, dMax, R), [MAT.couraca, MAT.umida, MAT.osso]);
    m.castShadow = true; pivo.add(m);
    return { pivo, eixo: new THREE.Vector3(-Math.cos(ang), Math.sin(ang), 0) };
  });
  const garganta = new THREE.Mesh(new THREE.SphereGeometry(0.55, 28, 20), new THREE.MeshBasicMaterial({ color: 0xff8a2a, toneMapped: false }));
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
