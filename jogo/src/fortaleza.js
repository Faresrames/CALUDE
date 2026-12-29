// A fortaleza do imperador (seção 13.4).
import * as THREE from 'three';
import { G } from './estado.js';
import { FORTE } from './dados.js';
import { altura, addColisor, removerColisor } from './mundo.js';
import { criarJaula, criarColetora, criarBandeira, criarCaixa } from './modelos/objetos.js';
import { criarFragata } from './modelos/naves.js';
import { simboloConsorcio } from './modelos/personagens.js';
import { malha, MAT } from './modelos/comum.js';

export const F = { portao: null, colPortao: null, canais: [], agua: null, escudo: null, geradores: [] };
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.9, ...o });

export function criarFortaleza(scene) {
  const g = new THREE.Group(); scene.add(g); F.grupo = g;
  const { x: cx, z: cz, r } = FORTE, h0 = altura(cx, cz); F.h0 = h0;
  const pedra = mat(0x3a3a42, { flatShading: true }), clara = mat(0xc8bca8), azul = mat(0x4a6a8a, { metalness: 0.6, roughness: 0.4 });
  const por = (geo, m, x, y, z, ry = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.y = ry; o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  // muralha circular de 18 m; o portão fica ao sul (+z)
  const n = 72, seg = (2 * Math.PI * r) / n;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, x = cx + Math.sin(a) * r, z = cz + Math.cos(a) * r;
    if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.07) continue;
    por(new THREE.BoxGeometry(seg + 0.6, 20, 4), pedra, x, h0 + 8, z, a);
    if (i % 2) por(new THREE.BoxGeometry(seg * 0.6, 1.4, 4.4), pedra, x, h0 + 18.6, z, a);
    for (const k of [-0.3, 0.3]) { const b = a + (k * seg) / r; addColisor({ x: cx + Math.sin(b) * r, z: cz + Math.cos(b) * r, r: 3, base: h0 - 2, topo: h0 + 18 }); }
  }
  // 6 torres de 26 m (escaláveis)
  F.torres = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6, x = cx + Math.sin(a) * (r - 2), z = cz + Math.cos(a) * (r - 2);
    por(new THREE.CylinderGeometry(5, 6, 28, 10), pedra, x, h0 + 12, z);
    por(new THREE.TorusGeometry(5, 0.4, 6, 16).rotateX(Math.PI / 2), azul, x, h0 + 26.2, z);
    addColisor({ x, z, r: 6, base: h0 - 2, topo: h0 + 26, rocha: true });
    F.torres.push({ x, z, topo: h0 + 26 });
  }
  // portão duplo de 10 m com a gota
  const portao = new THREE.Group(); portao.position.set(cx, h0, cz + r); g.add(portao);
  for (const s of [-1, 1]) { const folha = new THREE.Mesh(new THREE.BoxGeometry(8, 10, 1), azul); folha.position.set(s * 4, 5, 0); folha.castShadow = true; portao.add(folha); }
  portao.add(malha(simboloConsorcio(0xd8d2c4, 2).map((q) => q.translate(0, 6, 0.65)), MAT.metal));
  F.portao = portao;
  por(new THREE.BoxGeometry(22, 8, 5), pedra, cx, h0 + 16, cz + r);
  // hangar com 2 fragatas
  for (const [dx, dz] of [[52, 30], [52, -32]]) { const f = criarFragata(); f.scale.setScalar(0.75); f.position.set(cx + dx, h0, cz + dz); g.add(f); addColisor({ x0: cx + dx - 5, x1: cx + dx + 5, z0: cz + dz - 8, z1: cz + dz + 8, base: h0 - 1, topo: h0 + 8 }); }
  for (let i = 0; i < 4; i++) { const c = criarColetora(true); c.position.set(cx - 20 + i * 13, h0, cz + 58); g.add(c); addColisor({ x: c.position.x, z: c.position.z, r: 1.7, base: h0 - 1, topo: h0 + 1.8 }); }
  // quartel
  por(new THREE.BoxGeometry(24, 7, 12), clara, cx - 45, h0 + 3.5, cz + 40); por(new THREE.BoxGeometry(24.4, 0.8, 12.4), azul, cx - 45, h0 + 7, cz + 40); por(new THREE.BoxGeometry(2.4, 3.4, 0.3), mat(0x1a1a20), cx - 45, h0 + 1.7, cz + 46.1);
  addColisor({ x0: cx - 57, x1: cx - 33, z0: cz + 34, z1: cz + 46, base: h0 - 1, topo: h0 + 7.4 });
  // prisão com 8 celas
  F.celas = [];
  for (let i = 0; i < 8; i++) { const x = cx - 66 + (i % 4) * 3.4, z = cz - 4 + Math.floor(i / 4) * 7; const j = criarJaula(); j.position.set(x, h0, z); g.add(j); F.celas.push({ x, z }); }
  F.portaPrisao = { x: cx - 61, z: cz + 7.5 };
  // reservatório de água roubada
  const tx = cx - 40, tz = cz - 48; F.tanque = { x: tx, z: tz };
  por(new THREE.CylinderGeometry(14.6, 15, 1.5, 24), azul, tx, h0 + 0.7, tz);
  const vidro = por(new THREE.CylinderGeometry(14, 14, 20, 28, 1, true), mat(0xbfe0ee, { transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide }), tx, h0 + 11, tz); vidro.castShadow = false;
  F.agua = por(new THREE.CylinderGeometry(13.6, 13.6, 17, 28).translate(0, 8.5, 0), mat(0x2f8fd0, { emissive: 0x0e4a7a, transparent: true, opacity: 0.85 }), tx, h0 + 1.4, tz);
  for (let y = 1.5; y <= 21; y += 6.5) por(new THREE.TorusGeometry(14.1, 0.25, 6, 40).rotateX(Math.PI / 2), azul, tx, h0 + y, tz);
  addColisor({ x: tx, z: tz, r: 15, base: h0 - 1, topo: h0 + 22 });
  F.valvulas = [0.3, 1.25, 2.2].map((a) => { const x = tx + Math.sin(a) * 16.2, z = tz + Math.cos(a) * 16.2; por(new THREE.CylinderGeometry(0.18, 0.18, 1.2, 8), azul, x, h0 + 0.6, z); const v = por(new THREE.TorusGeometry(0.5, 0.09, 6, 18), mat(0xc63a2e, { emissive: 0x501008 }), x, h0 + 1.3, z, a); return { x, z, roda: v, aberta: false }; });
  for (const a of [-0.5, 0.6, 1.8]) { const c = por(new THREE.BoxGeometry(2.4, 0.12, 1), mat(0x3e9bd6, { emissive: 0x124a6e }), tx, h0 + 0.12, tz); c.visible = false; c.rotation.y = a; F.canais.push({ m: c, a, l: 0 }); }
  // torre do trono: corpo sólido até 30 m (o piso da sala), paredes e cume a 40 m
  const piso = h0 + 30; F.piso = piso;
  por(new THREE.CylinderGeometry(16, 19, 30.5, 20, 1, true), clara, cx, h0 + 14.8, cz);
  for (const y of [9, 19, 29]) por(new THREE.TorusGeometry(17.6 - y * 0.05, 0.4, 6, 30).rotateX(Math.PI / 2), azul, cx, h0 + y, cz);
  por(new THREE.CircleGeometry(16, 32).rotateX(-Math.PI / 2), mat(0xd8d0c0, { roughness: 0.4 }), cx, piso, cz);
  addColisor({ x: cx, z: cz, r: 16, base: h0 - 2, topo: piso });
  F.porta = { x: cx, z: cz + 20.5 };
  por(new THREE.BoxGeometry(5, 7, 1.5), mat(0x14141a), cx, h0 + 3.5, cz + 18.6);
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2, janela = i % 4 === 2;
    const x = cx + Math.sin(a) * 15.6, z = cz + Math.cos(a) * 15.6;
    por(new THREE.BoxGeometry(2.8, janela ? 1.2 : 8, 0.7), clara, x, piso + (janela ? 0.6 : 4), z, a);
    if (janela) por(new THREE.BoxGeometry(2.8, 1.5, 0.7), clara, x, piso + 7.2, z, a);
    addColisor({ x, z, r: 1.35, base: piso - 0.5, topo: piso + 9 });
  }
  por(new THREE.ConeGeometry(17.5, 8, 20, 1, true), azul, cx, h0 + 42, cz);
  por(new THREE.PlaneGeometry(4, 24).rotateX(-Math.PI / 2), mat(0x1e2e4a), cx, piso + 0.03, cz + 2);
  for (let i = 0; i < 5; i++) por(new THREE.CylinderGeometry(5.6 - i * 0.6, 5.6 - i * 0.6, 0.22, 24), mat(0xb8b0a0), cx, piso + 0.11 + i * 0.22, cz - 8);
  addColisor({ x: cx, z: cz - 8, r: 4.6, base: piso - 0.2, topo: piso + 0.44 }); addColisor({ x: cx, z: cz - 8, r: 3.4, base: piso - 0.2, topo: piso + 0.88 }); addColisor({ x: cx, z: cz - 8, r: 2.6, base: piso - 0.2, topo: piso + 1.1 });
  const metal = mat(0x6a6a72, { metalness: 0.8, roughness: 0.35 }), ambar = mat(0xffb02e, { emissive: 0xc87000 });
  por(new THREE.BoxGeometry(1.4, 0.3, 1.1), metal, cx, piso + 1.6, cz - 9); por(new THREE.BoxGeometry(1.5, 2.6, 0.3), metal, cx, piso + 2.4, cz - 9.6);
  for (const s of [-0.8, 0.8]) { por(new THREE.BoxGeometry(0.2, 0.9, 1.1), metal, cx + s, piso + 1.9, cz - 9); por(new THREE.OctahedronGeometry(0.28), ambar, cx + s, piso + 3.9, cz - 9.6); }
  // mapa na parede: vilas marcadas como números
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256;
  const c2 = cv.getContext('2d'); c2.fillStyle = '#c9a870'; c2.fillRect(0, 0, 512, 256); c2.strokeStyle = '#6e4a2c'; c2.lineWidth = 3;
  for (let i = 0; i < 14; i++) { c2.beginPath(); c2.moveTo(0, i * 20); c2.bezierCurveTo(170, i * 20 - 30, 340, i * 20 + 34, 512, i * 20); c2.stroke(); }
  c2.fillStyle = '#1e2e4a'; c2.font = 'bold 26px serif'; [[60, 60, '01'], [180, 190, '07'], [260, 90, '12'], [370, 170, '23'], [450, 70, '31'], [120, 130, '40']].forEach(([x, y, t]) => { c2.beginPath(); c2.arc(x + 14, y - 9, 24, 0, 7); c2.stroke(); c2.fillText(t, x, y); });
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  por(new THREE.PlaneGeometry(8, 4), new THREE.MeshBasicMaterial({ map: tex }), cx - 10.3, piso + 4.4, cz - 10.3, Math.PI / 4);
  F.escudo = new THREE.Mesh(new THREE.SphereGeometry(5.2, 28, 18), new THREE.MeshBasicMaterial({ color: 0xffb02e, transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
  F.escudo.position.set(cx, piso + 2, cz - 8); F.escudo.visible = false; g.add(F.escudo);
  for (const [dx, dz] of [[-60, 70], [60, 70]]) { const b = criarBandeira(0x4a6a8a, true, 12); b.position.set(cx + dx, h0, cz + dz); g.add(b); }
  for (let i = 0; i < 9; i++) { const c = criarCaixa(0xd8c4a0); c.position.set(cx + 24 + (i % 3), h0 + Math.floor(i / 3) * 0.62, cz + 40); g.add(c); }
  fecharPortao();
}
export function fecharPortao() {
  if (F.colPortao) return;
  F.colPortao = addColisor({ x0: FORTE.x - 9, x1: FORTE.x + 9, z0: FORTE.z + FORTE.r - 2, z1: FORTE.z + FORTE.r + 2, base: F.h0 - 2, topo: F.h0 + 20 });
  F.portao.rotation.set(0, 0, 0); F.portao.position.y = F.h0;
}
export function abrirPortao(instantaneo) {
  removerColisor(F.colPortao); F.colPortao = null;
  if (instantaneo) { F.portao.rotation.x = -Math.PI / 2 + 0.02; F.portao.position.y = F.h0 + 0.5; }
}
export function atualizarFortaleza(dt) {
  F.grupo.visible = G.camera.position.z < FORTE.z + 750;
  if (!F.colPortao && F.portao.rotation.x > -Math.PI / 2 + 0.02) { F.portao.rotation.x = Math.max(-Math.PI / 2 + 0.02, F.portao.rotation.x - dt * (0.2 + -F.portao.rotation.x * 2)); }
  for (const v of F.valvulas) if (v.aberta) v.roda.rotation.z += dt * 2;
  const abertas = F.valvulas.filter((v) => v.aberta).length;
  if (G.s?.escolha === 'A') F.agua.scale.y = Math.max(0.03, F.agua.scale.y - dt * 0.2);
  else if (abertas) F.agua.scale.y = Math.max(1 - abertas * 0.2, F.agua.scale.y - dt * 0.04);
  for (const c of F.canais) if (abertas === 3) { c.m.visible = true; c.l = Math.min(90, c.l + dt * 9); c.m.scale.z = c.l; c.m.position.set(F.tanque.x + Math.sin(c.a) * (15 + c.l / 2), F.h0 + 0.12, F.tanque.z + Math.cos(c.a) * (15 + c.l / 2)); }
  if (F.escudo.visible) { F.escudo.rotation.y += dt * 0.6; F.escudo.material.opacity = 0.18 + Math.sin(G.t * 5) * 0.05; }
}
