// Tambor de chão, lança-cabo, subida pelo cabo, equilíbrio e pilotagem (seção 11.3).
import * as THREE from 'three';
import { G } from './estado.js';
import { altura, poeira, areiaPlana, areaAberta } from './mundo.js';
import { VILA } from './dados.js';
import { criarTambor } from './modelos/objetos.js';
import { apertou, segurando } from './entrada.js';
import { clamp, amortecer } from './util.js';
import { tem, selecionado } from './inventario.js';
import { ferir, teleportar } from './personagem.js';
import { vermeAtivo, removerVerme, avancar, virarPara, emergir, efeitosCorpo, explodirAreia } from './verme.js';
import { criarVerme } from './modelos/verme.js';
import { VERMES } from './dados.js';
import { acao } from './animacao.js';
import { som } from './som.js';

export const tambores = [];
const aneisVib = [];
let cabo, C = null; // C: estado do cabo e da montaria

const linhaCabo = () => {
  if (!cabo) { cabo = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: 0x1a1410 })); cabo.frustumCulled = false; G.scene.add(cabo); }
  return cabo;
};

export function fincarTambor(pos, semGastar) {
  const J = G.jogador;
  const t = { mesh: criarTambor(), x: pos.x, z: pos.z, batida: 1.2, idade: 0, chamou: false };
  t.mesh.position.set(t.x, altura(t.x, t.z), t.z); G.scene.add(t.mesh); tambores.push(t);
  if (!semGastar) { J.ocupado = 1.2; acao(J.h, 'fincar', 1.2); G.dica?.('tambor'); }
  return t;
}
export function recolherTambores() { for (const t of tambores) G.scene.remove(t.mesh); tambores.length = 0; }
function tentarTambor() {
  const J = G.jogador;
  if (J.montado || J.morto || J.ocupado > 0 || !apertou('tambor')) return;
  if (!tem('tambor')) { G.avisar('Você não tem um tambor de chão', '🥁'); return; }
  if (tambores.length && !G.batalhaColosso) { G.avisar('O tambor já está fincado. Recolha com E.', '🥁'); return; }
  const p = new THREE.Vector3(J.pos.x + Math.sin(J.yaw) * 1.2, 0, J.pos.z + Math.cos(J.yaw) * 1.2);
  if (!areiaPlana(p.x, p.z) && !G.imortal) { G.avisar('Precisa de areia plana', '🥁'); return; }
  fincarTambor(p);
  G.aoFincarTambor?.();
}

// Verme chamado pelo tambor: chega em 15 s em linha reta, passando ao lado do tambor.
export function vermeDoTambor(tipo, t, extra = {}) {
  removerVerme();
  const def = VERMES[tipo], m = criarVerme(tipo); G.scene.add(m.raiz); m.raiz.visible = false;
  const J = G.jogador;
  let dx = t.x - J.pos.x, dz = t.z - J.pos.z; const n = Math.hypot(dx, dz) || 1;
  // direção perpendicular à linha jogador-tambor
  const dirX = dz / n, dirZ = -dx / n;
  const v = (G.verme = { tipo, m, def, estado: 'tambor', t: 0, pos: new THREE.Vector3(), dir: new THREE.Vector3(dirX, 0, dirZ), alvo: new THREE.Vector3(t.x, 0, t.z), controlado: true, onda: 0, ...extra });
  return v;
}
const atual = () => G.verme && G.verme.controlado ? G.verme : vermeAtivo();

function atualizarTambores(dt) {
  const J = G.jogador;
  for (const t of tambores) {
    t.idade += dt; t.batida -= dt;
    const m = t.mesh.userData.martelo;
    m.rotation.z = t.batida < 0.25 ? -0.6 * Math.sin((t.batida / 0.25) * Math.PI) - 0.02 : amortecer(m.rotation.z, -0.55, 4, dt);
    if (t.batida <= 0) {
      t.batida = 2;
      const d = Math.hypot(J.pos.x - t.x, J.pos.z - t.z);
      som('tambor', clamp(1.2 - d / 60, 0.1, 1)); G.legenda?.('[tambor batendo]');
      if (d < 25) J.tremor = Math.max(J.tremor, 0.12);
      poeira(t.mesh.position, { n: 14, raio: 0.4, vel: 1.5, sobe: 0.3 });
      const a = new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x7a4a24, transparent: true, opacity: 0.6, depthWrite: false }));
      a.position.set(t.x, altura(t.x, t.z) + 0.12, t.z); G.scene.add(a); aneisVib.push({ a, t: 0 });
    }
    if (!t.chamou && t.idade > 0.5 && !G.verme && !G.batalhaColosso) {
      t.chamou = true;
      const anel = Math.max(Math.abs(t.x - VILA.x), Math.abs(t.z - VILA.z));
      vermeDoTambor(tem('cabo2') && (anel > 350 || G.forcarTipo === 'grande') ? 'grande' : 'medio', t);
      G.avisar('O verme vem em 15 s', '🐛');
    }
  }
  for (let i = aneisVib.length - 1; i >= 0; i--) {
    const r = aneisVib[i]; r.t += dt; r.a.scale.setScalar(1 + r.t * 9); r.a.material.opacity = 0.6 * (1 - r.t / 1.8);
    if (r.t > 1.8) { G.scene.remove(r.a); r.a.geometry.dispose(); aneisVib.splice(i, 1); }
  }
}

const maisPerto = (v, p) => {
  let md = 1e9, seg = null;
  for (const a of v.m.aneis) { if (a.g.position.y + a.raio < altura(a.g.position.x, a.g.position.z)) continue; const d = Math.hypot(a.g.position.x - p.x, a.g.position.z - p.z) - a.raio; if (d < md) { md = d; seg = a; } }
  return { d: md, seg };
};

function soltar(v, dano, msg) {
  const J = G.jogador;
  J.montado = null; C = null; linhaCabo().visible = false; G.ui.anel(null); G.ui.equilibrio(null);
  if (v) {
    const lado = v.m.aneis[3].g.position, x = lado.x + v.dir.z * (v.m.R + 2.5), z = lado.z - v.dir.x * (v.m.R + 2.5);
    teleportar(x, z, altura(x, z)); v.estado = 'partir'; v.t = 0; v.controlado = true;
  }
  poeira(J.pos, { n: 30, raio: 1, vel: 2, sobe: 0.6, tam: 0.6 }); J.pouso = 0.25; J.h.anim.dano = 0.35;
  if (dano) ferir(dano, null, 'O verme te derrubou');
  if (msg) G.avisar(msg, '🐛');
}
export function derrubarSemDano() { if (C) soltar(G.verme, 0); }

export function atualizarMontaria(dt) {
  const J = G.jogador;
  tentarTambor();
  atualizarTambores(dt);
  const v = atual();
  if (C && (!v || J.morto)) { J.montado = null; C = null; linhaCabo().visible = false; G.ui.equilibrio(null); }
  if (!v) { G.ui.anel(null); return; }
  if (v.controlado) {
    const vel = v.def.vel;
    v.t += dt;
    if (v.estado === 'tambor') {
      if (!v.m.raiz.visible) {
        // chega em 15 s: nasce de modo a alcançar o tambor nesse tempo
        if (v.t > 4 || G.imortal) { const d = vel * (15 - Math.min(v.t, 4)); const de = { x: v.alvo.x - v.dir.x * d, z: v.alvo.z - v.dir.z * d }; emergir(v, de, v.dir.x, v.dir.z); }
      } else {
        const passou = (v.pos.x - v.alvo.x) * v.dir.x + (v.pos.z - v.alvo.z) * v.dir.z;
        avancar(v, dt, vel * (v.tipo === 'colosso' ? 0.5 : 0.8), -v.m.R * (v.tipo === 'colosso' ? 0.55 : 0.33), 0.25);
        v.m.abrir(Math.abs(passou) < 20 ? 0.3 : 0, dt);
        const dj = Math.hypot(v.pos.x - J.pos.x, v.pos.z - J.pos.z);
        if (dj < v.m.R * 0.8 && !J.montado && !C && !(v.atingiu > G.t) && J.pos.y - altura(J.pos.x, J.pos.z) < 2) { v.atingiu = G.t + 6; ferir(30, v.pos, 'O verme passou por cima de você'); J.pos.x += v.dir.z * (v.m.R + 1); J.pos.z -= v.dir.x * (v.m.R + 1); }
        if (passou > 60 + v.def.comp) { if (v.persistente) { const d = 120; emergir(v, { x: v.alvo.x - v.dir.x * d, z: v.alvo.z - v.dir.z * d }, v.dir.x, v.dir.z); } else { v.estado = 'partir'; v.t = 0; } }
      }
    } else if (v.estado === 'partir') {
      avancar(v, dt, vel, -v.def.diam * 1.8, 0.1); v.m.abrir(0, dt);
      if (v.t > v.def.comp / vel + 2) { v.m.liberar(); G.verme = null; return; }
    }
    if (!v.m.raiz.visible) return;
    efeitosCorpo(v, dt); v.m.seguir(G.t);
  }
  G.silencio = false;
  if (!C) tentarLancar(v, dt); else atualizarPreso(v, dt);
}

function tentarLancar(v, dt) {
  const J = G.jogador, id = selecionado();
  v.recarga = (v.recarga || 0) - dt;
  if ((id !== 'cabo' && id !== 'cabo2') || J.montado || J.morto || v.tipo === 'filhote' || !v.m.raiz.visible || v.estado === 'partir') { G.ui.anel(null); return; }
  const { d, seg } = maisPerto(v, J.pos);
  const alcance = v.tipo === 'colosso' ? 26 : 12;
  if (!seg || d > alcance || v.recarga > 0) { G.ui.anel(null); v.ciclo = 0; return; }
  if ((v.tipo === 'grande' || v.tipo === 'colosso') && id !== 'cabo2') { if (!v.avisouDuplo) { v.avisouDuplo = true; G.avisar('Esse verme é grande demais: precisa do lança-cabo duplo', '⚙'); } return; }
  G.dica?.('cabo');
  const dur = 2.2, janela = G.cfg.miraAssistida ? 1.2 : 0.7;
  v.ciclo = ((v.ciclo || 0) + dt) % dur;
  const verde = v.ciclo > dur - janela - 0.1 && v.ciclo < dur - 0.1;
  G.ui.anel(seg.g.position.clone().setY(seg.g.position.y + seg.raio * 0.7), 1 - v.ciclo / dur, verde);
  if (apertou('interagir')) {
    if (verde || G.acertoGarantido) {
      som('garra'); v.cabos = (v.cabos || 0) + 1;
      if (v.tipo === 'colosso' && v.cabos < 2) { G.avisar('Primeiro cabo preso! Falta o segundo.', '⚙'); G.legenda?.('Aliado: "Segura! Agora o outro, no verde!"'); v.ciclo = 0; return; }
      if (v.tipo === 'colosso' && G.aliadosSeguindo() < 2) { G.avisar('O Colosso exige dois aliados com você', '⚙'); v.cabos = 0; return; }
      C = { fase: 'subindo', prog: 0, eq: 0, ve: 0, erros: 0, seg, parado: 0, vel: v.def.vel * 0.8, t: 0 };
      J.montado = { tipo: 'verme', camera: camera };
      v.controlado = true; v.estado = 'montado'; G.ui.anel(null); J.h.segurar(null); J.itemMostrado = undefined;
    } else {
      v.recarga = 5; v.cabos = 0; poeira(J.pos, { n: 30, raio: 2, vel: 3, tam: 0.7 }); J.h.anim.dano = 0.35;
      ferir(30, v.pos, 'O verme te derrubou'); G.avisar('Errou o cabo! Recarregando (5 s)', '⚙');
    }
  }
}

function atualizarPreso(v, dt) {
  const J = G.jogador, linha = linhaCabo();
  C.t += dt;
  const seg = v.m.aneis[C.fase === 'subindo' ? v.m.aneis.indexOf(C.seg) : 3];
  const topo = seg.g.position.clone(); topo.y += seg.raio * 1.05;
  if (C.fase === 'subindo') {
    // o verme segue devagar enquanto você sobe
    avancar(v, dt, v.def.vel * 0.55, -v.m.R * (v.tipo === 'colosso' ? 0.55 : 0.2), 0.15); efeitosCorpo(v, dt); v.m.seguir(G.t); v.m.abrir(0, dt);
    if (segurando('frente')) { C.prog += dt / 3; C.parado = 0; } else C.parado += dt;
    const tol = tem('botas') ? 2 : 1;
    C.ve += (Math.sin(C.t * 2.3) * 1.3 + Math.sin(C.t * 3.7) * 0.6 + ((segurando('dir') ? 1 : 0) - (segurando('esq') ? 1 : 0)) * 3.2 - C.eq * 0.4) * dt;
    C.ve *= Math.exp(-2.2 * dt); C.eq += C.ve * dt / tol;
    if (G.imortal) C.eq = 0;
    if (Math.abs(C.eq) > 1) { C.erros++; C.eq = Math.sign(C.eq) * 0.3; C.ve = 0; som('grave'); G.avisar('Equilíbrio! (A / D)', '⚠'); if (C.erros >= 2) return soltar(v, v.tipo === 'colosso' ? 30 : 15, 'Você caiu do cabo'); }
    else if (Math.abs(C.eq) < 0.2) C.erros = 0;
    G.ui.equilibrio(C.eq, C.prog);
    const lado = new THREE.Vector3(v.dir.z, 0, -v.dir.x);
    const base = seg.g.position.clone().addScaledVector(lado, seg.raio + 0.5); base.y = altura(base.x, base.z) + 0.3;
    J.pos.lerpVectors(base, topo, C.prog).addScaledVector(lado, Math.sin(C.t * 3) * 0.3 + C.eq * 0.6);
    J.grupo.position.copy(J.pos); J.grupo.rotation.set(0, Math.atan2(-lado.x, -lado.z), C.eq * 0.3);
    linha.visible = true; linha.geometry.setFromPoints([J.pos.clone().setY(J.pos.y + 1.3), topo]);
    if (C.parado > 9) return soltar(v, 0, 'Segure W para subir pelo cabo');
    if (C.prog >= 1) { C.fase = 'montado'; C.t = 0; linha.visible = false; G.ui.equilibrio(null); G.s.stats.montarias++; G.avisar('Montado! A/D viram · Shift acelera · S freia · Espaço desce', '🐛'); G.aoMontar?.(v); }
    return;
  }
  // montado
  const col = v.tipo === 'colosso';
  const giro = (segurando('esq') ? 1 : 0) - (segurando('dir') ? 1 : 0);
  C.giro = amortecer(C.giro || 0, giro, 1.6, dt);
  const alvoVel = segurando('correr') ? v.def.vel * 1.5 : segurando('tras') ? 5 : v.def.vel;
  C.vel = amortecer(C.vel, alvoVel, 0.9, dt);
  const a = Math.atan2(v.dir.x, v.dir.z) + C.giro * (col ? 0.3 : 0.55) * dt;
  v.dir.set(Math.sin(a), 0, Math.cos(a));
  // o limite do mapa faz o verme curvar de volta
  const R = areaAberta() - 25;
  if (Math.abs(v.pos.x - VILA.x) > R || Math.abs(v.pos.z - VILA.z) > R || Math.abs(v.pos.x) > 540 || Math.abs(v.pos.z) > 555) virarPara(v, VILA.x, Math.min(VILA.z, 100), 0.8, dt);
  avancar(v, dt, C.vel * (G.acelerarMontaria || 1), -v.m.R * (col ? 0.45 : 0.1), 0.18);
  efeitosCorpo(v, dt); v.m.seguir(G.t); v.m.abrir(0, dt);
  J.pos.copy(topo); J.grupo.position.copy(topo); J.grupo.rotation.set(0, Math.atan2(v.dir.x, v.dir.z), -C.giro * 0.12);
  J.yaw = Math.atan2(v.dir.x, v.dir.z);
  J.tremor = Math.max(J.tremor, C.vel > v.def.vel * 1.2 ? 0.16 : 0.06);
  linha.visible = false;
  if (!col && !G.cena) {
    if (C.t > 75 && !C.avisou) { C.avisou = true; som('alarme'); G.avisar('O verme está cansando!', '⚠'); }
    if (C.t > 90) { explodirAreia(v.pos, v.m.R); return soltar(v, 0, 'O verme mergulhou e te jogou na areia'); }
  }
  G.tempoMontado = (G.tempoMontado || 0) + dt;
  if (apertou('pular') && !col && C.t > 0.5) soltar(v, C.vel < 8 ? 0 : 10);
  G.aoCavalgar?.(v, dt);
}

function camera(dt, pos, alvo) {
  const J = G.jogador, v = G.verme;
  if (!v) return;
  const col = v.tipo === 'colosso', d = col ? 75 : v.def.comp * 0.55 + 9;
  if (C?.fase === 'subindo') {
    // durante a subida a câmera fica de lado, para não entrar no corpo do verme
    const lx = v.dir.z, lz = -v.dir.x, r = v.m.R * 2 + 9;
    alvo.copy(J.pos); alvo.y += 1.5;
    pos.set(J.pos.x + lx * r - v.dir.x * 4, J.pos.y + 4 + v.m.R, J.pos.z + lz * r - v.dir.z * 4);
    pos.y = Math.max(pos.y, altura(pos.x, pos.z) + 3); J.camYaw = Math.atan2(v.dir.x, v.dir.z);
    return;
  }
  const sy = Math.sin(J.camYaw), cy = Math.cos(J.camYaw), p = clamp(J.camPitch + 0.18, 0.12, 1.1);
  alvo.copy(J.pos); alvo.y += 2;
  pos.set(alvo.x - sy * Math.cos(p) * d, alvo.y + Math.sin(p) * d, alvo.z - cy * Math.cos(p) * d);
  pos.y = Math.max(pos.y, altura(pos.x, pos.z) + 3);
  // a câmera acompanha a curva do verme
  const yawV = Math.atan2(v.dir.x, v.dir.z);
  J.camYaw += Math.atan2(Math.sin(yawV - J.camYaw), Math.cos(yawV - J.camYaw)) * Math.min(1, dt * 0.9);
}
