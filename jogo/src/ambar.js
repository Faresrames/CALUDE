// Âmbar: depósitos, coleta à mão, máquina coletora, coletoras inimigas, itens no chão e efeitos de voo.
import * as THREE from 'three';
import { G } from './estado.js';
import { VILA, ANEIS, CAMPOS_ALIADOS, CAMPOS_INIMIGOS, ITENS, NAVE_CAIDA } from './dados.js';
import { altura, chao, poeira, addColisor, removerColisor, colisores } from './mundo.js';
import { criarDeposito, criarColetora, criarItemChao, criarSaco } from './modelos/objetos.js';
import { criarItemMao } from './modelos/personagens.js';
import { MAT } from './modelos/comum.js';
import { rng, clamp } from './util.js';
import { darAmbar, dar, tirar, capacidade, selecionado } from './inventario.js';
import { acao } from './animacao.js';
import { som } from './som.js';

export const depositos = [];
export const coletorasInimigas = [];
const voos = [];
let fantasma, maquina, sacoMesh;

/* ---------- efeitos ---------- */
const geoVoo = new THREE.OctahedronGeometry(0.11), matVoo = new THREE.MeshBasicMaterial({ color: 0xffb02e, toneMapped: false });
export function voar(de, para, dur = 0.6, obj) {
  const m = obj || new THREE.Mesh(geoVoo, matVoo);
  G.scene.add(m); m.position.copy(de);
  voos.push({ m, de: de.clone(), para, t: 0, dur, proprio: !obj });
}
function atualizarVoos(dt) {
  for (let i = voos.length - 1; i >= 0; i--) {
    const v = voos[i]; v.t += dt / v.dur;
    const alvo = typeof v.para === 'function' ? v.para() : v.para;
    v.m.position.lerpVectors(v.de, alvo, Math.min(1, v.t)).y += Math.sin(Math.min(1, v.t) * Math.PI) * 1.3;
    v.m.rotation.x += dt * 9; v.m.rotation.y += dt * 7;
    if (v.t >= 1) { G.scene.remove(v.m); voos.splice(i, 1); }
  }
}

/* ---------- depósitos ---------- */
export function criarDepositos(scene) {
  const r = rng(1234), livres = (x, z) => !colisores.some((c) => c.r && Math.hypot(c.x - x, c.z - z) < c.r + 3) &&
    ![...CAMPOS_ALIADOS, ...CAMPOS_INIMIGOS].some((c) => Math.hypot(c.x - x, c.z - z) < 36) && Math.hypot(x - VILA.x, z - VILA.z) > 55 && Math.hypot(x - NAVE_CAIDA.x, z - NAVE_CAIDA.z) > 15 && Math.abs(x) < 560 && Math.abs(z) < 575;
  const anel = (min, max, n) => {
    let feitos = 0, tent = 0;
    while (feitos < n && tent++ < 4000) {
      const x = VILA.x + (r() * 2 - 1) * max, z = VILA.z + (r() * 2 - 1) * max, d = Math.max(Math.abs(x - VILA.x), Math.abs(z - VILA.z));
      if (d < min || d > max - 8 || !livres(x, z) || depositos.some((o) => Math.hypot(o.x - x, o.z - z) < 30)) continue;
      const rico = min > 0 && feitos < 3;
      depositos.push({ i: depositos.length, x, z, rico, max: rico ? 25 : 10, mesh: null }); feitos++;
    }
  };
  // primeiro depósito no caminho da Mira
  depositos.push({ i: 0, x: 30, z: 480, rico: false, max: 10 });
  anel(0, 200, 11); anel(200, ANEIS[1].r, 8); anel(ANEIS[1].r, ANEIS[2].r, 8); anel(ANEIS[2].r, 950, 8);
  for (const d of depositos) { d.mesh = criarDeposito(d.rico); d.mesh.position.set(d.x, altura(d.x, d.z), d.z); scene.add(d.mesh); }
}
export const unidades = (d) => G.s?.dep?.[d.i] ?? d.max;
function gastar(d, n = 1) { (G.s.dep ||= {})[d.i] = Math.max(0, unidades(d) - n); }
export function reabastecer() { if (G.s) G.s.dep = {}; }
export const depositoEm = (x, z, raio = 3.2) => depositos.find((d) => unidades(d) > 0 && Math.hypot(d.x - x, d.z - z) < raio);

/* ---------- itens no chão ---------- */
export const itensChao = [];
const RARO = { ambar: 0xffb02e, suja: 0xffffff, pecas: 0x6ad070 };
export function largar(tipo, n, x, z, y) {
  const mesh = criarItemChao(tipo, criarItemMao);
  const anel = new THREE.Mesh(new THREE.RingGeometry(0.22, 0.3, 16).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: RARO[tipo] || 0xffffff, transparent: true, opacity: 0.6, depthWrite: false }));
  const it = { tipo, n, x, z, y: y ?? chao(x, z), mesh, anel };
  anel.position.set(x, it.y + 0.03, z); G.scene.add(mesh, anel); itensChao.push(it);
  if (itensChao.length > 80) pegarMesh(itensChao.shift());
  return it;
}
function pegarMesh(it) { G.scene.remove(it.mesh, it.anel); }
export function pegarItem(it) {
  const J = G.jogador;
  if (it.tipo === 'ambar') { const c = darAmbar(it.n); if (!c) return; if ((it.n -= c) > 0) return; }
  else { dar(it.tipo, it.n); G.flutuar?.('+' + it.n + ' ' + ITENS[it.tipo].nome); }
  const i = itensChao.indexOf(it); if (i >= 0) itensChao.splice(i, 1);
  G.scene.remove(it.anel); voar(it.mesh.position, () => J.pos.clone().setY(J.pos.y + 1), 0.35, it.mesh); som('pegar');
}

/* ---------- máquina coletora do jogador ---------- */
export function colocarColetora() {
  const J = G.jogador;
  if (G.s.coletora || !fantasma?.visible) return;
  const d = depositoEm(fantasma.position.x, fantasma.position.z);
  if (!d) { G.avisar('Coloque a coletora sobre um depósito de Âmbar', '⚙'); som('grave'); return; }
  tirar('coletora');
  G.s.coletora = { x: fantasma.position.x, z: fantasma.position.z, yaw: J.yaw + Math.PI, tanque: 0, vida: 200, ligada: true, montando: 2, gasto: 0 };
  J.ocupado = 2; acao(J.h, 'fincar', 2); som('rocha');
  G.aoColocarColetora?.();
}
function menuColetora() {
  const c = G.s.coletora;
  G.ui.dialogo('Máquina coletora', `Tanque: ${Math.floor(c.tanque)}/100 · Vida: ${Math.ceil(c.vida)}/200`, [
    { t: `Recolher Âmbar (${Math.floor(c.tanque)} no tanque)`, f: () => { const n = darAmbar(Math.floor(c.tanque)); c.tanque -= n; for (let i = 0; i < Math.min(n, 12); i++) setTimeout(() => { if (maquina) voar(maquina.position.clone().setY(maquina.position.y + 1.6), () => G.jogador.pos.clone().setY(G.jogador.pos.y + 1), 0.5); }, i * 70); if (n) som('cristal'); } },
    { t: c.ligada ? 'Desligar' : 'Ligar', f: () => { c.ligada = !c.ligada; } },
    { t: 'Desmontar e levar', f: () => { darAmbar(Math.floor(c.tanque)); G.s.coletora = null; dar('coletora'); } },
    { t: 'Fechar' },
  ]);
}
export function ferirColetora(dano) {
  const c = G.s?.coletora; if (!c) return;
  c.vida -= dano;
  if (c.vida <= 0) { som('explosao'); poeira(new THREE.Vector3(c.x, altura(c.x, c.z) + 1, c.z), { n: 50, cor: 0x55504a, tam: 1, sobe: 2, vida: 2 }); largar('ambar', Math.floor(c.tanque * 0.5) || 1, c.x + 2, c.z); largar('pecas', 1, c.x - 2, c.z); G.s.coletora = null; G.avisar('Sua máquina coletora foi destruída', '⚙'); }
}
function atualizarColetora(dt) {
  const c = G.s?.coletora;
  if (!c) { if (maquina) { G.scene.remove(maquina); removerColisor(maquina.userData.col); maquina = null; } return; }
  if (!maquina) { maquina = criarColetora(); G.scene.add(maquina); }
  if (c.voando) { maquina.visible = true; maquina.position.copy(c.voando); removerColisor(maquina.userData.col); maquina.userData.col = null; return; }
  const y = altura(c.x, c.z);
  if (!maquina.userData.col) maquina.userData.col = addColisor({ x: c.x, z: c.z, r: 1.1, base: y - 1, topo: y + 1.5 });
  c.montando = Math.max(0, (c.montando || 0) - dt);
  const d = depositoEm(c.x, c.z);
  const trabalha = c.ligada && !c.montando && d && c.tanque < 100;
  c.trabalhando = !!trabalha;
  maquina.position.set(c.x, y + (trabalha ? Math.sin(G.t * 37) * 0.012 : 0), c.z); maquina.rotation.y = c.yaw;
  maquina.scale.setScalar(1 - (c.montando / 2) * 0.5);
  const U = maquina.userData;
  U.liquido.scale.y = Math.max(0.02, c.tanque / 100);
  U.luz.material.color.set(!d ? 0xff3020 : c.tanque >= 100 ? 0x30ff60 : 0xffb02e);
  U.luz.visible = !trabalha || Math.sin(G.t * 8) > 0;
  if (trabalha) {
    for (const pa of U.pas) pa.rotation.x += dt * 9;
    const n = Math.min(2 * dt, 100 - c.tanque); c.tanque += n; c.gasto += n;
    while (c.gasto >= 5) { c.gasto -= 5; gastar(d, 1); G.s.stats.ambarColetado += 0; }
    G.ruido?.(maquina.position, 25 * dt, 'maquina');
    if (Math.random() < dt * 10) { const f = new THREE.Vector3(Math.sin(c.yaw), 0, Math.cos(c.yaw)); poeira(maquina.position.clone().addScaledVector(f, 1.6), { n: 3, raio: 0.5, tam: 0.45 }); poeira(maquina.localToWorld(U.chamine.clone()), { n: 1, cor: 0x8a8078, tam: 0.3, sobe: 1, grav: 0.1, vida: 1.8 }); }
  }
  if (c.vida < 150 && Math.random() < dt * (200 - c.vida) * 0.08) poeira(maquina.position.clone().setY(y + 1.6), { n: 1, cor: 0x302c28, tam: 0.6, sobe: 1, grav: 0.1, vida: 2 });
}

/* ---------- coletoras inimigas ---------- */
export function criarColetorasInimigas(scene) {
  const lugares = CAMPOS_INIMIGOS.map((c) => ({ id: 'col_' + c.id, x: c.x + 9, z: c.z + 4, campo: c.id }));
  depositos.filter((d) => d.rico).slice(3, 5).forEach((d, i) => lugares.push({ id: 'col_solta' + i, x: d.x + 3.5, z: d.z, campo: null }));
  for (const l of lugares) {
    const mesh = criarColetora(true); const y = altura(l.x, l.z); mesh.position.set(l.x, y, l.z); scene.add(mesh);
    coletorasInimigas.push({ ...l, mesh, vida: 300, col: addColisor({ x: l.x, z: l.z, r: 1.6, base: y - 1, topo: y + 1.8 }), morta: false, pos: mesh.position });
  }
}
export function aplicarColetoras() {
  for (const c of coletorasInimigas) {
    c.morta = !!G.s.mortos[c.id]; c.vida = 300; c.mesh.visible = !c.morta;
    removerColisor(c.col); if (!c.morta) c.col = addColisor({ x: c.x, z: c.z, r: 1.6, base: c.pos.y - 1, topo: c.pos.y + 1.8 });
  }
}
export function ferirColetoraInimiga(c, dano) {
  if (c.morta) return;
  c.vida -= dano; poeira(c.pos.clone().setY(c.pos.y + 1.2), { n: 5, cor: 0x9a9a9a, tam: 0.3 }); som('bloqueio');
  G.alvoVida = { nome: 'Coletora do Consórcio', v: c.vida, max: 300, t: 3 };
  if (c.vida > 0) return;
  c.morta = true; c.mesh.visible = false; removerColisor(c.col); G.s.mortos[c.id] = 1;
  som('explosao'); poeira(c.pos.clone().setY(c.pos.y + 1), { n: 80, raio: 1.5, cor: 0x6a5a48, tam: 1.4, sobe: 2.5, vel: 4, vida: 2.5 });
  G.jogador.tremor = 0.6;
  for (let i = 0; i < 8; i++) { const a = i * 0.785; largar('ambar', 6, c.x + Math.cos(a) * 2.6, c.z + Math.sin(a) * 2.6); }
  largar('pecas', 2, c.x, c.z + 1.5);
  G.ruido?.(c.pos, 40, 'explosao');
  G.s.medo = Math.min(100, G.s.medo + 10); G.avisar('Coletora do Consórcio destruída — reforços a caminho. Medo do Consórcio +10', '💥');
  G.aoDestruirColetora?.(c);
}

/* ---------- atualização e interações ---------- */
export function atualizarAmbar(dt) {
  const J = G.jogador, t = G.t;
  for (const d of depositos) {
    const dist2 = (d.x - G.camera.position.x) ** 2 + (d.z - G.camera.position.z) ** 2;
    d.mesh.visible = dist2 < 400 ** 2;
    if (!d.mesh.visible) continue;
    const u = unidades(d), f = u / d.max, C = d.mesh.userData.cristais;
    C.scale.setScalar(u ? 0.35 + f * 0.65 : 0.001);
    d.mesh.userData.mat.emissiveIntensity = 0.55 + Math.sin(t * 2 + d.i) * 0.25 + G.mundo.noite * 0.8;
    if (u && dist2 < 80 ** 2 && Math.random() < dt * 4) { const a = t * 2 + d.i + Math.random(); poeira(new THREE.Vector3(d.x + Math.cos(a) * 0.9, d.mesh.position.y + 0.2, d.z + Math.sin(a) * 0.9), { n: 1, cor: 0xffc850, tam: 0.12, sobe: 0.9, grav: 0, vel: 0.1, vida: 1.6, alfa: 1 }); }
    if (u && G.modo === 'jogo' && dist2 < 15 ** 2 && Math.random() < dt * 0.35) som('cristal', 0.4);
  }
  atualizarVoos(dt);
  if (!G.s) return;
  atualizarColetora(dt);
  for (const it of itensChao) { it.mesh.position.set(it.x, it.y + 0.4 + Math.sin(t * 2 + it.x) * 0.05, it.z); it.mesh.rotation.y += dt * 1.6; }
  for (const c of coletorasInimigas) {
    if (c.morta) continue;
    const perto = c.pos.distanceToSquared(G.camera.position) < 200 ** 2; c.mesh.visible = perto || c.pos.distanceToSquared(G.camera.position) < 400 ** 2;
    if (!perto) continue;
    for (const pa of c.mesh.userData.pas) pa.rotation.x += dt * 9;
    c.mesh.userData.luz.visible = Math.sin(t * 6) > 0;
    c.mesh.userData.liquido.scale.y = 0.6;
    if (Math.random() < dt * 8) poeira(c.pos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 2, 0.2, 2.2)), { n: 3, tam: 0.7 });
  }
  // fantasma verde da coletora
  const coloca = selecionado() === 'coletora' && !G.s.coletora && !J.montado;
  if (coloca && !fantasma) {
    fantasma = criarColetora();
    const verde = new THREE.MeshBasicMaterial({ color: 0x50ff80, transparent: true, opacity: 0.3, depthWrite: false });
    fantasma.traverse((o) => { if (o.isMesh) o.material = verde; }); G.scene.add(fantasma);
  }
  if (fantasma) {
    fantasma.visible = coloca;
    if (coloca) {
      let x = J.pos.x + Math.sin(J.yaw) * 2.6, z = J.pos.z + Math.cos(J.yaw) * 2.6;
      const d = depositoEm(x, z, 4); if (d) { x = d.x; z = d.z; }
      fantasma.position.set(x, altura(x, z), z); fantasma.rotation.y = J.yaw + Math.PI;
    }
  }
  // saco com o Âmbar perdido
  const s = G.s.saco;
  if (s) { s.t -= dt; if (!sacoMesh) { sacoMesh = criarSaco(); G.scene.add(sacoMesh); } sacoMesh.position.set(s.x, chao(s.x, s.z), s.z); if (s.t <= 0) G.s.saco = null; }
  if (!G.s.saco && sacoMesh) { G.scene.remove(sacoMesh); sacoMesh = null; }
}

export function provedoresAmbar() {
  G.provedores.push(
    (p) => {
      const d = depositoEm(p.x, p.z, 2.5);
      if (!d || G.s.coletora?.x === d.x) return null;
      if (G.s.ambar >= capacidade()) return { d: 2, texto: 'Mochila cheia — entregue na base ou guarde no acampamento', agir: () => {} };
      G.dica?.('coleta');
      return { d: Math.hypot(d.x - p.x, d.z - p.z), texto: 'Segure E para coletar', dur: 1.5, pose: 'coletar', agir: () => {
        gastar(d); darAmbar(1); som('cristal'); G.aoColetarMao?.();
        const J = G.jogador; J.yaw = Math.atan2(d.x - p.x, d.z - p.z);
        voar(new THREE.Vector3(d.x, altura(d.x, d.z) + 0.6, d.z), () => J.pos.clone().setY(J.pos.y + 1.1), 0.55);
        G.ruido?.(p, 2, 'coleta');
      } };
    },
    (p) => { const c = G.s.coletora; if (!c || c.voando) return null; const d = Math.hypot(c.x - p.x, c.z - p.z); return d < 3 ? { d, prio: 2, texto: 'E — Máquina coletora', agir: menuColetora } : null; },
    (p) => {
      let m = null;
      for (const it of itensChao) { const d = Math.hypot(it.x - p.x, it.z - p.z); if (d < 2 && Math.abs(it.y - p.y) < 2 && (!m || d < m.d)) m = { d, prio: 3, texto: 'E — Pegar ' + (it.tipo === 'ambar' ? it.n + ' Âmbar' : ITENS[it.tipo].nome), agir: () => pegarItem(it) }; }
      return m;
    },
    (p) => {
      const s = G.s.saco; if (!s) return null; const d = Math.hypot(s.x - p.x, s.z - p.z);
      return d < 2 ? { d, prio: 4, texto: 'E — Recuperar seu Âmbar (' + s.ambar + ')', agir: () => { const n = darAmbar(s.ambar); s.ambar -= n; if (s.ambar <= 0) G.s.saco = null; som('pegar'); } } : null;
    },
  );
}
export { clamp, MAT };
