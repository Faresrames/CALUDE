// Os cinco tipos de inimigo (mais o drone), detecção, patrulhas, aliados em combate e golpes do jogador.
import * as THREE from 'three';
import { G, dificuldade } from './estado.js';
import { INIMIGOS, COMPOSICAO, CAMPOS_INIMIGOS, ITENS, NOMES_ALIADOS, VILA } from './dados.js';
import { altura, chao, linhaDeVisao, naRocha, rochaProxima, poeira, empurrar } from './mundo.js';
import * as P from './modelos/personagens.js';
import { criarPessoa, removerPessoa, irPara, assentar, conquistar } from './base.js';
import { acao } from './animacao.js';
import { E, apertou } from './entrada.js';
import { clamp, difAng, amortecer } from './util.js';
import { ferir } from './personagem.js';
import { tem, selecionado } from './inventario.js';
import { largar, coletorasInimigas, ferirColetoraInimiga, ferirColetora } from './ambar.js';
import { ferirVerme, vermeAtivo } from './verme.js';
import { som } from './som.js';

const FABRICA = { soldado: P.criarSoldado, guarda: P.criarGuarda, atirador: P.criarAtirador, saqueador: P.criarSaqueador, comandante: P.criarComandante };
const tracos = [];
const v3 = () => new THREE.Vector3();

export function tiro(de, para, cor = 0xfff0b0) {
  const g = new THREE.BufferGeometry().setFromPoints([de, para]);
  const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: cor, transparent: true }));
  l.frustumCulled = false; G.scene.add(l); tracos.push({ l, t: 0.14 });
}
function icone(texto, cor) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  x.font = 'bold 52px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 8; x.strokeStyle = '#14100c'; x.strokeText(texto, 32, 34); x.fillStyle = cor; x.fillText(texto, 32, 34);
  return new THREE.CanvasTexture(c);
}
let texQ, texE;
function marcar(a) {
  const q = a.estado === 'suspeito', e = a.estado === 'combate';
  if (!a.marca) { texQ ||= icone('?', '#ffd23e'); texE ||= icone('!', '#ff4a30'); a.marca = new THREE.Sprite(new THREE.SpriteMaterial({ depthTest: false })); a.marca.scale.set(0.55, 0.55, 1); G.scene.add(a.marca); }
  a.marca.visible = (q || e) && a.pos.distanceTo(G.camera.position) < 90;
  a.marca.material.map = q ? texQ : texE; a.marca.position.set(a.pos.x, a.pos.y + (a.drone ? 0.8 : a.h.altura + 0.45), a.pos.z);
}

/* ---------- criação ---------- */
export function criarInimigo(tipo, x, z, extra = {}) {
  const d = INIMIGOS[tipo];
  const h = tipo === 'drone' ? P.criarDrone() : FABRICA[tipo]();
  const vida = d.vida;
  const a = { inimigo: true, drone: tipo === 'drone', tipo, def: d, h, pos: new THREE.Vector3(x, 0, z), yaw: Math.random() * 6, vel: 0, vida, max: vida, estado: 'patrulha', t: Math.random() * 3, cd: 1 + Math.random(), semVer: 0, casa: { x, z }, tiros: 0, morto: 0, ...extra };
  a.pos.y = chao(x, z);
  h.raiz.position.copy(a.pos); G.scene.add(h.raiz); G.actores.push(a);
  a.ferir = (dano, origem, verme) => ferirInimigo(a, dano, origem, verme);
  return a;
}
export function removerInimigo(a) {
  if (a.marca) G.scene.remove(a.marca);
  if (a.laser) G.scene.remove(a.laser);
  removerPessoa(a);
}
function ferirInimigo(a, dano, origem, verme) {
  if (a.morto) return;
  // o escudo do guarda bloqueia golpe frontal
  if (!verme && origem && (a.tipo === 'guarda' || a.tipo === 'comandante') && a.atacando <= 0) {
    const frente = Math.abs(difAng(a.yaw, Math.atan2(origem.x - a.pos.x, origem.z - a.pos.z))) < 1.0;
    if (frente && (a.tipo === 'guarda' || Math.random() < 0.35)) { som('bloqueio'); poeira(a.pos.clone().setY(a.pos.y + 1.2), { n: 6, cor: 0xfff0c0, tam: 0.12 }); alertar(a); return; }
  }
  a.vida -= dano; a.pisca = 0.1; a.barra = 4;
  if (a.h.anim) { a.h.anim.dano = 0.35; a.h.anim.danoLado = Math.random() < 0.5 ? -1 : 1; }
  if (origem) { const dx = a.pos.x - origem.x, dz = a.pos.z - origem.z, n = Math.hypot(dx, dz) || 1; a.pos.x += (dx / n) * 0.25; a.pos.z += (dz / n) * 0.25; }
  if (!verme) alertar(a);
  G.alvoVida = { nome: a.def.nome, v: a.vida, max: a.max, t: 3 };
  if (a.tipo === 'comandante' && a.vida < a.max / 2 && !a.reforco && !a.duelo?.semReforco) { a.reforco = true; acao(a.h, 'apontar', 1.2); som('trompa'); G.avisar('Varek chama reforço!', '⚔'); for (let i = 0; i < 3; i++) alertar(criarInimigo('soldado', a.pos.x + 8 + i * 1.5, a.pos.z + 6, { grupo: a.grupo, campo: a.campo, batalha: a.batalha })); }
  if (a.vida <= 0) matar(a, verme);
}
function matar(a, verme) {
  a.morto = 0.001; a.vel = 0; if (a.laser) a.laser.visible = false;
  poeira(a.pos, { n: 16, raio: 0.8 });
  if (a.drone) { som('explosao', 0.4); }
  if (a.tipo === 'comandante' && a.duelo) { a.duelo.aoCair(); return; }
  G.s.stats.abatidos = (G.s.stats.abatidos || 0) + 1;
  if (a.campo) { const m = (G.s.mortos[a.campo] ||= []); if (a.idc != null) m.push(a.idc); }
  if (!verme && !a.drone) {
    largar('ambar', 3 + ((Math.random() * 6) | 0), a.pos.x + 0.7, a.pos.z);
    if (Math.random() < 0.55) largar('suja', 1, a.pos.x - 0.7, a.pos.z + 0.3);
    if (a.tipo === 'comandante') { largar('pecas', 3, a.pos.x, a.pos.z + 1); largar('ambar', 40, a.pos.x, a.pos.z - 1); }
  }
  G.aoMatar?.(a);
}
export function alertar(a) {
  if (a.morto) return;
  if (a.estado !== 'combate') { a.estado = 'combate'; a.semVer = 0; if (a.grupo) for (const b of G.actores) if (b.inimigo && b.grupo === a.grupo && b.pos.distanceTo(a.pos) < 35 && b.estado !== 'combate') { b.estado = 'combate'; b.semVer = 0; } }
}

/* ---------- acampamentos e patrulhas ---------- */
const ativos = new Set();
function povoarCampo(c) {
  const comp = COMPOSICAO[c.tipo]; let id = 0, k = 0;
  const mortos = G.s.mortos[c.id] || [];
  for (const [tipo, n] of Object.entries(comp)) for (let i = 0; i < n; i++, id++) {
    if (mortos.includes(id)) continue;
    const ang = k++ * 2.4, r = 6 + (k % 4) * 3.5;
    let x = c.x + Math.cos(ang) * r, z = c.z + Math.sin(ang) * r;
    if (tipo === 'atirador') { const rocha = rochaProxima(c.x + Math.cos(ang) * 44, c.z + Math.sin(ang) * 44, 30); if (rocha) { x = rocha.x; z = rocha.z; } }
    const a = criarInimigo(tipo, x, z, { campo: c.id, idc: id, grupo: c.id, raio: tipo === 'atirador' ? 0 : 7 });
    if (tipo === 'soldado') a.trio = Math.floor(i / 3);
  }
}
const ROTAS = [[{ x: -60, z: 150 }, { x: -240, z: 190 }, { x: -290, z: -40 }], [{ x: 110, z: 70 }, { x: 290, z: 170 }, { x: 250, z: -110 }], [{ x: -300, z: -60 }, { x: -60, z: -150 }, { x: 60, z: -240 }], [{ x: 260, z: -110 }, { x: 60, z: -240 }, { x: -50, z: -50 }]];
function cuidarPatrulhas(dt) {
  const s = G.s;
  G.patrulhas ||= ROTAS.map((rota, i) => ({ rota, i, m: [], volta: 0, p: 0, x: rota[0].x, z: rota[0].z }));
  for (const p of G.patrulhas) {
    if (p.m.length && p.m.every((a) => a.morto)) { p.m = []; p.volta = s.tempoJogo + 600; }
    const perto = Math.hypot(p.x - G.jogador.pos.x, p.z - G.jogador.pos.z) < 150;
    if (!p.m.length) {
      const R = Math.max(Math.abs(p.x - VILA.x), Math.abs(p.z - VILA.z));
      if (perto && s.cap >= 2 && s.tempoJogo >= p.volta && R > 110 && !G.batalha) {
        const n = 3 + dificuldade().patrulha + (s.medo > 60 ? 1 : 0);
        for (let k = 0; k < n; k++) p.m.push(criarInimigo('soldado', p.x + (k % 2 ? 1.6 : -1.6) * Math.ceil(k / 2), p.z + Math.ceil(k / 2) * 2, { grupo: 'pat' + p.i, patrulha: p, k }));
      }
    } else if (!perto && p.m.every((a) => a.morto || a.estado !== 'combate') && Math.hypot(p.x - G.jogador.pos.x, p.z - G.jogador.pos.z) > 220) { p.m.forEach(removerInimigo); p.m = []; }
    // avança o ponto de marcha
    if (!p.m.some((a) => a.estado === 'combate')) {
      const alvo = p.rota[(p.p + 1) % p.rota.length], dx = alvo.x - p.x, dz = alvo.z - p.z, d = Math.hypot(dx, dz);
      if (d < 3) p.p = (p.p + 1) % p.rota.length; else { p.x += (dx / d) * 1.6 * dt; p.z += (dz / d) * 1.6 * dt; p.yaw = Math.atan2(dx, dz); }
    }
  }
}
export function cuidarCampos() {
  const J = G.jogador.pos;
  for (const c of CAMPOS_INIMIGOS) {
    const d = Math.hypot(c.x - J.x, c.z - J.z), livre = G.s.conquistados.includes(c.id);
    if (!ativos.has(c.id) && d < 140 && !livre) { ativos.add(c.id); povoarCampo(c); }
    else if (ativos.has(c.id) && d > 220) { ativos.delete(c.id); for (const a of [...G.actores]) if (a.inimigo && a.campo === c.id) removerInimigo(a); }
  }
}
export function verificarConquista() {
  for (const c of CAMPOS_INIMIGOS) {
    if (G.s.conquistados.includes(c.id)) continue;
    const comp = Object.values(COMPOSICAO[c.tipo]).reduce((a, b) => a + b, 0);
    if ((G.s.mortos[c.id] || []).length >= comp && G.s.presosSoltos[c.id] && !G.subindo) conquistar(c);
  }
}
export function limparInimigos() { for (const a of [...G.actores]) if (a.inimigo) removerInimigo(a); ativos.clear(); G.patrulhas = null; }

/* ---------- aliados ---------- */
export const ORDENS = ['seguir', 'esperar aqui', 'operar coletora', 'defender este ponto'];
export function recrutar({ gratis, de, silencioso } = {}) {
  const s = G.s;
  if (s.aliados.length >= 14) return false;
  const i = s.aliados.length;
  const dados = { nome: NOMES_ALIADOS[i % NOMES_ALIADOS.length], i, segue: s.aliados.filter((a) => a.segue).length < 4 };
  s.aliados.push(dados); s.stats.recrutados++;
  if (!silencioso) G.avisar(`${dados.nome} agora é seu aliado${dados.segue ? '' : ' (guarda a base)'}`, '🤝');
  if (de) { de.oculto = true; setTimeout(() => { de.h.raiz.visible = false; const k = G.actores.indexOf(de); if (k >= 0) G.actores.splice(k, 1); G.scene.remove(de.h.raiz); sincronizarAliados(); }, 3000); } else sincronizarAliados();
  G.aoRecrutar?.();
  return true;
}
G.recrutar = recrutar;
export function sincronizarAliados() {
  const J = G.jogador.pos;
  for (const d of G.s.aliados) {
    if (G.actores.some((a) => a.aliado && a.dados === d)) continue;
    const x = d.segue ? J.x + 2 + (d.i % 4) : VILA.x - 10 + (d.i % 5) * 3, z = d.segue ? J.z - 2 - (d.i % 3) : VILA.z + 8 + (d.i % 3) * 2;
    criarPessoa({ h: P.criarAliado(d.i, true), x, z, aliado: true, dados: d, nome: d.nome, vida: 100, quedas: 0, caido: 0, cd: 1, mascara: true, ordem: d.segue ? 0 : 3, ponto: { x, z } });
  }
}
G.aliadosSeguindo = () => G.actores.filter((a) => a.aliado && a.dados.segue && !a.caido && a.pos.distanceTo(G.jogador.pos) < 60).length;
export function limparAliados() { for (const a of [...G.actores]) if (a.aliado) removerPessoa(a); }
function darOrdem() {
  const meus = G.actores.filter((a) => a.aliado && a.dados.segue);
  if (!meus.length) return G.avisar('Nenhum aliado com você', '🤝');
  G.ordem = ((G.ordem || 0) + 1) % 4;
  for (const a of meus) { a.ordem = G.ordem; a.ponto = { x: G.jogador.pos.x + (Math.random() - 0.5) * 3, z: G.jogador.pos.z + (Math.random() - 0.5) * 3 }; }
  G.avisar('Aliados: ' + ORDENS[G.ordem], '🤝');
}
function inimigoPerto(p, r) { let m = null, md = r; for (const a of G.actores) if (a.inimigo && !a.morto) { const d = a.pos.distanceTo(p); if (d < md) { md = d; m = a; } } return m; }
function atualizarAliado(a, dt) {
  const J = G.jogador, h = a.h;
  a.cd -= dt;
  if (a.caido > 0) {
    a.caido -= dt; a.vel = 0;
    assentar(a, dt, { morto: Math.min(3, 20 - a.caido) });
    if (a.caido <= 0 && !inimigoPerto(a.pos, 20)) { a.vida = 50; h.corpo.rotation.z = 0; if (++a.quedas >= 3) { a.dados.segue = false; a.pos.set(VILA.x - 8, 0, VILA.z + 8); a.ordem = 3; a.ponto = { x: a.pos.x, z: a.pos.z }; G.avisar(a.nome + ' voltou para a base ferido', '🤝'); } } else if (a.caido <= 0) a.caido = 1;
    return;
  }
  if (!a.dados.segue && a.pos.distanceTo(J.pos) > 200) { h.raiz.visible = false; return; }
  const alvo = a.dados.segue || a.pos.distanceTo(J.pos) < 60 ? inimigoPerto(a.pos, 22) : null;
  h.raiz.visible = true;
  if (J.montado && a.dados.segue) { // viajam ao lado, em vermes médios
    const lado = (a.dados.i % 2 ? 1 : -1) * (14 + a.dados.i * 2);
    a.pos.x = J.pos.x + Math.cos(J.yaw) * lado; a.pos.z = J.pos.z - Math.sin(J.yaw) * lado; a.h.raiz.visible = false; a.pos.y = chao(a.pos.x, a.pos.z); return;
  }
  if (alvo && a.ordem !== 2) {
    const d = a.pos.distanceTo(alvo.pos);
    if (d > 1.8) irPara(a, alvo.pos.x, alvo.pos.z, 4.6, dt, 1.6);
    else { a.vel = 0; a.yaw = Math.atan2(alvo.pos.x - a.pos.x, alvo.pos.z - a.pos.z); if (a.cd <= 0) { a.cd = 1.2; acao(h, 'golpe', 0.68, { combo: 0 }); som('lamina', 0.4); setTimeout(() => { if (!alvo.morto) alvo.ferir(14, a.pos); }, 250); } }
    h.segurar('lamina', 0xffb02e);
  } else if (a.ordem === 0) {
    const n = a.dados.i % 4, x = J.pos.x - Math.sin(J.yaw) * (2.5 + (n > 1) * 1.6) + Math.cos(J.yaw) * (n % 2 ? 1.6 : -1.6), z = J.pos.z - Math.cos(J.yaw) * (2.5 + (n > 1) * 1.6) - Math.sin(J.yaw) * (n % 2 ? 1.6 : -1.6);
    const d = Math.hypot(x - a.pos.x, z - a.pos.z);
    irPara(a, x, z, d > 4 ? 7 : 4, dt, 0.7);
    // preso atrás de pedra: reaparece fora da vista
    a.preso_t = d > 14 ? (a.preso_t || 0) + dt : 0;
    if (a.preso_t > 5 || d > 90) { a.pos.x = J.pos.x - Math.sin(J.camYaw) * 7; a.pos.z = J.pos.z - Math.cos(J.camYaw) * 7; a.pos.y = chao(a.pos.x, a.pos.z); a.preso_t = 0; }
  } else if (a.ordem === 2 && G.s.coletora) {
    const c = G.s.coletora; if (irPara(a, c.x + 2, c.z + 0.5, 4, dt, 0.5)) { a.yaw = Math.atan2(c.x - a.pos.x, c.z - a.pos.z); if (!h.anim.acao) acao(h, 'coletar', 3); if (c.tanque >= 95) { c.tanque -= 60; G.s.guardado += 60; G.avisar(a.nome + ' levou 60 Âmbar para a base', '◆'); } c.ligada = true; }
  } else {
    // vigia o ponto; na base trabalha
    if (irPara(a, a.ponto.x, a.ponto.z, 3, dt, 0.5) && !h.anim.acao && Math.random() < dt * 0.15) acao(h, Math.random() < 0.5 ? 'sentar' : 'comer', 5);
    h.segurar('lanca', 0xffb02e);
  }
  // sem máscara só dentro da base
  const dentro = Math.hypot(a.pos.x - VILA.x, a.pos.z - VILA.z) < 45;
  if (dentro === a.mascara && a.pos.distanceTo(G.camera.position) < 90) { a.mascara = !dentro; const velho = a.h; a.h = P.criarAliado(a.dados.i, a.mascara); a.h.raiz.position.copy(a.pos); G.scene.add(a.h.raiz); G.scene.remove(velho.raiz); velho.raiz.traverse((o) => o.geometry?.dispose()); }
  assentar(a, dt, { lancaAlta: a.h.tipoItem === 'lanca' });
}
function ferirAliado(a, dano) { if (a.caido > 0) return; a.vida -= dano; a.h.anim.dano = 0.35; if (a.vida <= 0) { a.caido = 20; poeira(a.pos, { n: 10 }); } }

/* ---------- inteligência ---------- */
function alcanceVisao() {
  const J = G.jogador;
  let d = G.mundo.tempestade.forca > 0.5 ? 15 : G.mundo.noite > 0.5 ? (J.lanterna ? 30 : 25) : 45;
  if (J.agachado && J.velocidade < 0.2) d /= 2;
  return d;
}
function escolherAlvo(a) {
  const J = G.jogador;
  let alvo = J.morto ? null : J, md = J.morto ? 1e9 : a.pos.distanceTo(J.pos);
  for (const b of G.actores) if (b.aliado && !(b.caido > 0) && b.h.raiz.visible) { const d = a.pos.distanceTo(b.pos); if (d < md * 0.7) { md = d; alvo = b; } }
  const c = G.s.coletora;
  if (c && !alvo && Math.hypot(c.x - a.pos.x, c.z - a.pos.z) < 40) alvo = { pos: v3().set(c.x, altura(c.x, c.z), c.z), coletora: true };
  return alvo;
}
function acertar(a, alvo, dano, tiroDe) {
  const J = G.jogador;
  if (alvo === J) {
    if (tiroDe && J.escudoT > 0) { som('bloqueio'); poeira(v3().set(J.pos.x + Math.sin(J.yaw) * 0.8, J.pos.y + 1.2, J.pos.z + Math.cos(J.yaw) * 0.8), { n: 8, cor: 0xffb02e, tam: 0.15, sobe: 0.2 }); return; }
    const frente = Math.abs(difAng(J.yaw, Math.atan2(a.pos.x - J.pos.x, a.pos.z - J.pos.z))) < 1.2;
    if (!tiroDe && J.defendendo && frente) {
      som('bloqueio'); acao(J.h, 'defender', 0.3);
      // bloqueio no instante certo empurra o inimigo
      if (G.t - J.tDefesa < 0.3) { a.pos.x += Math.sin(J.yaw) * 1; a.pos.z += Math.cos(J.yaw) * 1; a.cd += 0.8; }
      J.pos.x -= Math.sin(J.yaw) * 0.2; J.pos.z -= Math.cos(J.yaw) * 0.2;
      dano /= 2;
    }
    const antes = G.s.vida;
    ferir(dano, a.pos);
    if (a.tipo === 'saqueador' && G.s.vida < antes) { a.seguidos = (a.seguidos || 0) + 1; if (a.seguidos >= 3 && G.s.ambar > 0) { a.roubo = Math.min(10, G.s.ambar); G.s.ambar -= a.roubo; G.hudSujo = true; a.seguidos = 0; a.estado = 'fugindo'; G.avisar('O saqueador roubou ' + a.roubo + ' Âmbar!', '⚠'); } }
  } else if (alvo.coletora) ferirColetora(dano);
  else ferirAliado(alvo, dano);
}
function atualizarInimigo(a, dt) {
  const J = G.jogador, h = a.h;
  if (a.morto) {
    a.morto += dt;
    if (a.drone) { a.pos.y = Math.max(chao(a.pos.x, a.pos.z), a.pos.y - a.morto * 4 * dt); h.raiz.position.copy(a.pos); h.corpo.rotation.z += dt * 4 * (a.morto < 1); }
    else assentar(a, dt, { morto: a.morto });
    if (a.marca) a.marca.visible = false;
    if (a.morto > 60) removerInimigo(a);
    return;
  }
  const dj = a.pos.distanceTo(J.pos);
  if (a.evento && !a.batalhaFixa && dj > 170) return removerInimigo(a);
  // quem está longe atualiza a cada 0,5 s
  if (dj > 90) { a.acum = (a.acum || 0) + dt; if (a.acum < 0.5) return; dt = a.acum; a.acum = 0; }
  a.cd -= dt; a.atacando = (a.atacando || 0) - dt; a.barra = (a.barra || 0) - dt;
  const olho = a.pos.clone(); olho.y += 1.6;
  const alvoCamera = J.pos.clone(); alvoCamera.y += J.agachado ? 0.9 : 1.4;
  a.tVisao = (a.tVisao || 0) - dt;
  if (a.tVisao <= 0) { a.tVisao = 0.25; a.ve = !J.morto && !G.cena && dj < Math.max(alcanceVisao(), a.tipo === 'atirador' ? alcanceVisao() * 1.3 : 0) && linhaDeVisao(olho, alvoCamera) && (a.estado === 'combate' || a.campo === 'forte' || Math.abs(difAng(a.yaw, Math.atan2(J.pos.x - a.pos.x, J.pos.z - a.pos.z))) < 1.7 || dj < 8); }
  const B = G.barulho;
  if (a.estado === 'patrulha') {
    if (a.ve) { a.estado = 'suspeito'; a.tSusp = 2; }
    else if (B.valor > 75 && B.ponto.distanceTo(a.pos) < 60) { a.estado = 'suspeito'; a.tSusp = 6; a.investiga = B.ponto.clone(); }
  } else if (a.estado === 'suspeito') {
    a.tSusp -= dt;
    if (a.ve && (a.tSusp < 0.5 || dj < 10)) alertar(a);
    else if (a.tSusp <= 0) { a.estado = a.ve ? 'combate' : 'patrulha'; a.investiga = null; }
  } else if (a.estado === 'combate') {
    if (a.ve) { a.semVer = 0; a.ultima = J.pos.clone(); } else a.semVer += dt;
    const fugiu = a.pos.distanceTo(v3().set(a.casa.x, a.pos.y, a.casa.z)) > 80 && !a.batalha && !a.patrulha;
    if ((a.semVer > 10 || J.morto || fugiu) && !a.batalha && !G.actores.some((b) => b.aliado && b.pos.distanceTo(a.pos) < 15)) a.estado = 'patrulha';
    if (a.batalha) a.ultima = J.pos.clone();
  }
  let extra = { rifle: a.tipo === 'soldado' || a.tipo === 'atirador' };
  const alvo = a.estado === 'combate' ? escolherAlvo(a) : null;
  const dAlvo = alvo ? a.pos.distanceTo(alvo.pos) : 0;
  const virar = (p, taxa = 6) => { a.yaw += clamp(difAng(a.yaw, Math.atan2(p.x - a.pos.x, p.z - a.pos.z)), -taxa * dt, taxa * dt); };
  const vePraTiro = () => { const p = alvo.pos.clone(); p.y += 1.2; return linhaDeVisao(olho, p); };
  if (a.estado === 'fugindo') { irPara(a, a.pos.x * 2 - J.pos.x, a.pos.z * 2 - J.pos.z, 5.8, dt); if (dj > 80) removerInimigo(a); }
  else if (a.estado === 'patrulha') {
    if (a.patrulha) { const p = a.patrulha, k = a.k, lado = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 1.6, atras = Math.ceil(k / 2) * 1.6, y = p.yaw || 0; irPara(a, p.x + Math.cos(y) * lado - Math.sin(y) * atras, p.z - Math.sin(y) * lado - Math.cos(y) * atras, 1.9, dt, 0.6); }
    else if (a.raio) { const ang = (G.t * 1.2) / a.raio + (a.trio != null ? a.trio * 2.1 : a.idc || 0); const off = (a.idc || 0) % 3; irPara(a, a.casa.x + Math.cos(ang) * a.raio + (off - 1), a.casa.z + Math.sin(ang) * a.raio + (off === 1 ? 1 : 0), 1.4, dt, 0.5); }
    else a.vel = 0;
  } else if (a.estado === 'suspeito') { if (a.investiga) irPara(a, a.investiga.x, a.investiga.z, 2.2, dt, 3); else { a.vel = 0; virar(J.pos); } }
  else if (!alvo) { if (a.ultima) irPara(a, a.ultima.x, a.ultima.z, a.def.vel, dt, 2); else a.vel = 0; }
  else if (a.tipo === 'soldado' || a.tipo === 'drone') {
    const ideal = a.drone ? 9 : 16;
    if (dAlvo > ideal + 6 || !a.ve && alvo === J) { const p = a.ve || a.batalha ? alvo.pos : a.ultima || alvo.pos; irPara(a, p.x, p.z, a.def.vel, dt, 4); extra.mirando = false; }
    else {
      // cada um abre para um lado e atira em rodízio
      a.lado ||= Math.random() < 0.5 ? -1 : 1;
      if (a.abrigo > 0) { a.abrigo -= dt; irPara(a, a.pos.x + Math.cos(a.yaw) * a.lado * 3, a.pos.z - Math.sin(a.yaw) * a.lado * 3, 2.4, dt); }
      else { a.vel = amortecer(a.vel, 0, 8, dt); extra.mirando = true; }
      virar(alvo.pos);
      const pressa = J.bebendo > 0 ? 2 : 1;
      a.cd -= dt * (pressa - 1);
      if (a.cd <= 0 && vePraTiro()) {
        a.cd = a.def.cadencia + Math.random() * 0.8; a.abrigo = Math.random() < 0.4 ? 1 : 0;
        const de = a.pos.clone(); de.y += a.drone ? 0 : 1.35; de.x += Math.sin(a.yaw) * 0.8; de.z += Math.cos(a.yaw) * 0.8;
        const para = alvo.pos.clone(); para.y += 1.1;
        const acerto = Math.random() < clamp(1.05 - dAlvo / 45 - (J.velocidade > 4.6 ? 0.25 : 0), 0.2, 0.8);
        if (!acerto) para.add(v3().set((Math.random() - 0.5) * 3, Math.random(), (Math.random() - 0.5) * 3));
        tiro(de, para, a.drone ? 0xff5040 : 0xfff0b0); som('tiro', clamp(1 - dj / 60, 0.15, 1)); G.legenda?.('[tiros]'); G.ruido?.(a.pos, 15, 'tiro');
        if (acerto) acertar(a, alvo, a.def.dano, de);
      }
    }
  } else if (a.tipo === 'atirador') {
    virar(alvo.pos, 3);
    if (!a.laser) { a.laser = new THREE.Line(new THREE.BufferGeometry().setFromPoints([v3(), v3()]), new THREE.LineBasicMaterial({ color: 0xff2a1a })); a.laser.frustumCulled = false; G.scene.add(a.laser); }
    if (dAlvo < 9) { a.mira = 0; a.laser.visible = false; irPara(a, a.pos.x * 2 - alvo.pos.x, a.pos.z * 2 - alvo.pos.z, 3.6, dt); }
    else if (a.muda > 0) { a.muda -= dt; a.laser.visible = false; irPara(a, a.destino.x, a.destino.z, 3, dt); }
    else {
      a.vel = 0; extra.mirando = true; extra.agachado = true;
      if (a.cd <= 0 && vePraTiro()) {
        a.mira = (a.mira || 0) + dt;
        const de = a.pos.clone(); de.y += 1.05; const para = alvo.pos.clone(); para.y += 1.1;
        a.laser.visible = true; a.laser.geometry.setFromPoints([de, para]);
        if (a.mira >= 2) {
          a.mira = 0; a.cd = a.def.cadencia; a.laser.visible = false; tiro(de, para, 0xffc0a0); som('tiro', clamp(1.2 - dj / 80, 0.25, 1.3)); G.ruido?.(a.pos, 15, 'tiro');
          if (alvo.pos.distanceTo(para.setY(alvo.pos.y)) < 1 && (alvo !== J || J.velocidade < 5 || Math.random() < 0.4)) acertar(a, alvo, a.def.dano, de);
          if (++a.tiros >= 2) { a.tiros = 0; a.muda = 3; const g = Math.random() * 6.28; a.destino = { x: a.casa.x + Math.cos(g) * 8, z: a.casa.z + Math.sin(g) * 8 }; }
        }
      } else { a.mira = 0; a.laser.visible = false; }
    }
  } else {
    // corpo a corpo: guarda, saqueador e comandante
    const alc = a.def.alcance;
    if (a.tipo === 'saqueador' && a.recua > 0) { a.recua -= dt; irPara(a, a.pos.x * 2 - alvo.pos.x, a.pos.z * 2 - alvo.pos.z, a.def.vel, dt); }
    else if (a.golpe) {
      a.golpe.t -= dt; a.vel = 0; if (a.golpe.t > 0.15) virar(alvo.pos, 2);
      if (a.golpe.t <= 0) {
        if (a.pos.distanceTo(alvo.pos) < alc + 0.4 && Math.abs(difAng(a.yaw, Math.atan2(alvo.pos.x - a.pos.x, alvo.pos.z - a.pos.z))) < 1) acertar(a, alvo, a.def.dano);
        som('lamina', 0.7);
        if (--a.golpe.resta > 0) { a.golpe.t = a.tipo === 'saqueador' ? 0.28 : 0.55; acao(h, 'golpe', 0.5, { combo: a.golpe.resta % 2 }); }
        else { a.cd = a.def.cadencia * (a.tipo === 'guarda' ? 1.2 : 1); if (a.tipo === 'saqueador') a.recua = 0.8; a.golpe = null; }
      }
    } else if (dAlvo > alc) {
      let x = alvo.pos.x, z = alvo.pos.z;
      if (a.tipo === 'saqueador') { a.lado ||= (a.pos.x + a.pos.z) % 2 > 1 ? 1 : -1; const k = Math.min(dAlvo * 0.4, 6) * (a.lado + Math.sin(G.t * 4 + a.casa.x) * 0.9); x += Math.cos(a.yaw) * k; z -= Math.sin(a.yaw) * k; }
      irPara(a, x, z, a.def.vel, dt, alc * 0.8);
      if (a.tipo === 'guarda') { a.tPo = (a.tPo || 0) - dt; if (a.tPo <= 0) { a.tPo = 0.6; poeira(a.pos, { n: 5, raio: 0.4, tam: 0.4 }); } }
    } else {
      a.vel = 0; virar(alvo.pos);
      if (a.cd <= 0) { const n = a.tipo === 'comandante' ? 3 : a.tipo === 'saqueador' ? 2 : 1; a.golpe = { t: a.tipo === 'guarda' ? 1.0 : 0.4, resta: n }; a.atacando = a.golpe.t + 0.6; acao(h, 'golpe', a.tipo === 'guarda' ? 1.6 : 0.68, { combo: a.tipo === 'guarda' ? 2 : 0 }); }
    }
  }
  if (a.drone) { h.anel.rotation.y += dt * 5; a.pos.y = chao(a.pos.x, a.pos.z) + 2.5 + Math.sin(G.t * 2 + a.casa.x) * 0.2; h.raiz.position.copy(a.pos); h.raiz.rotation.y = a.yaw; }
  else {
    // inimigo não entra na base murada nem sobe em rocha alta
    if (G.s.base >= 4 && !a.batalha && Math.hypot(a.pos.x - VILA.x, a.pos.z - VILA.z) < 48) { const ang = Math.atan2(a.pos.x - VILA.x, a.pos.z - VILA.z); a.pos.x = VILA.x + Math.sin(ang) * 48; a.pos.z = VILA.z + Math.cos(ang) * 48; }
    assentar(a, dt, { ...extra, lancaAlta: a.tipo === 'guarda' && !a.golpe });
    if (a.pisca > 0) a.pisca -= dt;
    h.raiz.scale.setScalar(a.pisca > 0 ? 1.06 : 1);
  }
  marcar(a);
}

/* ---------- golpes do jogador ---------- */
function atacarJogador(dt) {
  const J = G.jogador, id = selecionado();
  const armado = id === 'lamina' || id === 'lamina2' || id === 'lanca';
  const antes = J.defendendo;
  J.defendendo = armado && E.mouseD && !J.montado && !J.morto && G.ui.livre();
  if (J.defendendo && !antes) J.tDefesa = G.t;
  if (J.defendendo && (!J.h.anim.acao || J.h.anim.acao.nome === 'defender')) { if (!J.h.anim.acao) acao(J.h, 'defender', 0); }
  else if (J.h.anim.acao?.nome === 'defender' && !J.h.anim.acao.dur) J.h.anim.acao = null;
  J.ataqueT -= dt;
  if (J.pendente) {
    J.pendente.t -= dt;
    if (J.pendente.t <= 0) { const g = J.pendente; J.pendente = null; resolverGolpe(g); }
  }
  if (!armado || !E.clique || J.ataqueT > 0 || J.morto || J.montado || J.defendendo || !G.ui.livre()) return;
  const lanca = id === 'lanca';
  J.combo = G.t - (J.ultimoGolpe || -9) < 1.1 ? (J.combo + 1) % 3 : 0; J.ultimoGolpe = G.t;
  J.ataqueT = lanca ? 0.85 : 0.45;
  acao(J.h, 'golpe', lanca ? 0.9 : 0.68, { combo: lanca ? 2 : J.combo });
  if (!J.primeira) J.yaw = J.camYaw;
  setTimeout(() => som('lamina'), 150);
  J.pendente = { t: 0.25, dano: lanca ? 24 : id === 'lamina2' ? (J.combo === 2 ? 36 : 26) : J.combo === 2 ? 28 : 18, alcance: lanca ? 2.6 : 1.8, passo: J.combo === 2 && !lanca };
}
function resolverGolpe(g) {
  const J = G.jogador, fx = Math.sin(J.yaw), fz = Math.cos(J.yaw);
  if (g.passo) { J.pos.x += fx * 0.5; J.pos.z += fz * 0.5; empurrar(J.pos); }
  const acerta = (p, extra = 0) => { const dx = p.x - J.pos.x, dz = p.z - J.pos.z, d = Math.hypot(dx, dz); return d < g.alcance + extra && (d < 0.8 || (dx * fx + dz * fz) / d > 0.35); };
  let bateu = false;
  for (const a of [...G.actores]) if (a.inimigo && !a.morto && acerta(a.pos, 0.3)) { a.ferir(g.dano, J.pos); bateu = true; }
  for (const a of G.actores) if (a.aliado && acerta(a.pos)) { a.pos.x += fx * 0.3; a.pos.z += fz * 0.3; }
  for (const c of coletorasInimigas) if (!c.morta && acerta(c.pos, 1.7)) { ferirColetoraInimiga(c, g.dano); bateu = true; }
  const v = vermeAtivo(); if (v?.tipo === 'filhote' && acerta(v.pos, 1.2)) bateu = ferirVerme(g.dano);
  if (bateu) { som('golpe'); J.tremor = Math.max(J.tremor, 0.12); }
}

export function atualizarInimigos(dt) {
  if (apertou('ordem')) darOrdem();
  atacarJogador(dt);
  cuidarCampos();
  if (!G.batalha) cuidarPatrulhas(dt);
  for (const a of [...G.actores]) { if (a.estatico) continue; if (a.inimigo) atualizarInimigo(a, dt); else if (a.aliado) atualizarAliado(a, dt); }
  for (let i = tracos.length - 1; i >= 0; i--) { const r = tracos[i]; r.t -= dt; r.l.material.opacity = r.t / 0.14; if (r.t <= 0) { G.scene.remove(r.l); r.l.geometry.dispose(); tracos.splice(i, 1); } }
  verificarConquista();
}
export function ataqueSaqueadores(x, z, n = 2) {
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.28; const s = criarInimigo('saqueador', x + Math.cos(a) * 24, z + Math.sin(a) * 24, { grupo: 'saque', batalha: true, evento: true }); alertar(s); }
  G.avisar('Saqueadores atacando!', '⚔'); som('alarme');
}
export function esquadrao(x, z, n, extra = {}) {
  const l = [];
  for (let i = 0; i < n; i++) { const a = criarInimigo('soldado', x + (i % 4) * 2.2 - 3, z + Math.floor(i / 4) * 2.2, { grupo: 'evento', batalha: true, evento: true, ...extra }); alertar(a); l.push(a); }
  return l;
}
export { ITENS, naRocha };
