// Medidor de barulho e o Devorador: aviso, aproximação, salto, mergulho, ronda, funil e filhote.
import * as THREE from 'three';
import { G, dificuldade } from './estado.js';
import { VILA, CAMPOS_ALIADOS, VERMES } from './dados.js';
import { altura, naRocha, poeira, rochaProxima } from './mundo.js';
import { criarVerme } from './modelos/verme.js';
import { clamp, lerp, suave, amortecer } from './util.js';
import { som } from './som.js';
import { ferir, morrer } from './personagem.js';
import { ferirColetora, largar } from './ambar.js';
import { E } from './entrada.js';

const B = { valor: 0, soma: 0, maior: 0, ponto: new THREE.Vector3(), respiro: 0, tipoFonte: 'jogador' };
G.barulho = B;
G.ruido = (pos, q, tipo = 'outro') => {
  if (G.jogador?.montado) return;
  B.soma += q * (G.mundo.tempestade.forca > 0.5 && tipo === 'jogador' ? 0.5 : 1);
  if (q > B.maior) { B.maior = q; B.ponto.copy(pos); B.tipoFonte = tipo; }
};

const povoado = (p) => Math.hypot(p.x - VILA.x, p.z - VILA.z) < 60 || CAMPOS_ALIADOS.concat((G.s.conquistados || []).map((id) => G.campoPorId?.(id)).filter(Boolean)).some((c) => Math.hypot(p.x - c.x, p.z - c.z) < 32);
const anelDe = (p) => { const d = Math.max(Math.abs(p.x - VILA.x), Math.abs(p.z - VILA.z)); return d < 200 ? 0 : d < 350 ? 1 : d < 660 ? 2 : 3; };

let V = null, aro = null;
export const vermeAtivo = () => V;
export function removerVerme() { if (V) { V.m.liberar(); V = null; G.silencio = false; } if (aro) aro.visible = false; }
function novoVerme(tipo, extra) {
  removerVerme();
  const m = criarVerme(tipo);
  G.scene.add(m.raiz); m.raiz.visible = false;
  return (V = G.verme = { tipo, m, def: VERMES[tipo], estado: 'aviso', t: 0, pos: new THREE.Vector3(), dir: new THREE.Vector3(0, 0, 1), alvo: new THREE.Vector3(), mergulhos: 0, vida: 40, onda: 0, ...extra });
}
export function chamarVerme(tipo, ponto, fonte = 'jogador') {
  const v = novoVerme(tipo); v.alvo.copy(ponto); v.fonte = fonte;
  G.avisar('O verme está vindo!', '🐛'); G.legenda?.('[ronco grave ao longe]'); G.dica?.('barulho');
  return v;
}
// Posiciona o verme fora da areia vindo de `dist` metros em direção ao alvo.
export function emergir(v, de, dirX, dirZ) {
  v.dir.set(dirX, 0, dirZ).normalize();
  v.pos.set(de.x, altura(de.x, de.z) - v.m.R * 0.33, de.z);
  v.m.reiniciar(v.pos.clone().setY(v.pos.y - v.def.diam), v.dir); v.m.mover(v.pos);
  v.m.raiz.visible = true;
  explodirAreia(v.pos, v.m.R);
}
export function explodirAreia(p, R) {
  const c = new THREE.Vector3(p.x, altura(p.x, p.z), p.z);
  poeira(c, { n: 60, raio: R * 1.2, cor: G.mundo.areia, tam: 0.5 + R * 0.4, sobe: 2 + R, vel: 2 + R, grav: -1.2, vida: 1.8, alfa: 0.85 });
  som('explosao', clamp(1.3 - G.camera.position.distanceTo(c) / 150, 0.1, 1));
}
// Areia escorrendo das placas e rastro levantado.
export function efeitosCorpo(v, dt) {
  const R = v.m.R;
  for (let i = 0; i < v.m.aneis.length; i += 3) {
    const g = v.m.aneis[i].g.position, h = altura(g.x, g.z), r = v.m.aneis[i].raio;
    if (g.y + r > h && g.y - r < h && Math.random() < dt * 14) poeira(new THREE.Vector3(g.x + (Math.random() - 0.5) * r * 2.4, h, g.z + (Math.random() - 0.5) * r * 2.4), { n: 2, raio: r * 0.6, cor: G.mundo.areia, tam: 0.3 + R * 0.35, sobe: 0.6 + R * 0.4, vel: 1 + R * 0.5 });
    else if (g.y - r > h + 0.5 && Math.random() < dt * 9) poeira(g, { n: 2, raio: r * 0.8, cor: G.mundo.areia, tam: 0.2 + R * 0.2, sobe: -0.5, grav: -1.4, vida: 1.6 });
  }
}
export function avancar(v, dt, vel, yRel, onda = 0.35) {
  v.onda += dt;
  v.pos.x += v.dir.x * vel * dt; v.pos.z += v.dir.z * vel * dt;
  const w = Math.cos(v.onda * 2.2) * v.m.R * onda * 2.2;
  const x = v.pos.x + v.dir.z * Math.sin(v.onda * 2.2) * v.m.R * onda, z = v.pos.z - v.dir.x * Math.sin(v.onda * 2.2) * v.m.R * onda;
  const alvoY = altura(x, z) + yRel;
  v.pos.y = amortecer(v.pos.y, alvoY + w * 0.12, 5, dt);
  v.m.mover(new THREE.Vector3(x, v.pos.y, z));
}
export function virarPara(v, x, z, taxa, dt) {
  const a = Math.atan2(v.dir.x, v.dir.z), b = Math.atan2(x - v.pos.x, z - v.pos.z);
  const d = Math.atan2(Math.sin(b - a), Math.cos(b - a)), n = a + clamp(d, -taxa * dt, taxa * dt);
  v.dir.set(Math.sin(n), 0, Math.cos(n));
}

function aroFunil(c, raio, t) {
  if (!aro) {
    aro = new THREE.Group();
    for (let i = 1; i <= 4; i++) { const m = new THREE.Mesh(new THREE.TorusGeometry(i * 0.25, 0.012, 4, 40, 5.2).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x5a3418, transparent: true, opacity: 0.55 })); aro.add(m); }
    G.scene.add(aro);
  }
  aro.visible = true; aro.position.set(c.x, altura(c.x, c.z) + 0.4, c.z); aro.scale.set(raio, raio * 0.2, raio);
  aro.children.forEach((m, i) => { m.rotation.y = -t * (5 - i); });
}

function atacaTudo(centro, raio) {
  for (const a of G.actores) if (a.inimigo && !a.morto && Math.hypot(a.pos.x - centro.x, a.pos.z - centro.z) < raio && !naRocha(a.pos)) a.ferir(999, null, true);
  const c = G.s.coletora;
  if (c && !c.voando && Math.hypot(c.x - centro.x, c.z - centro.z) < raio + 2) ferirColetora(90);
}

function atualizarAtaque(dt) {
  const v = V, J = G.jogador, R = v.m.R, P = J.pos;
  const vel = v.def.vel * dificuldade().verme;
  v.t += dt;
  const distJ = Math.hypot(v.pos.x - P.x, v.pos.z - P.z);
  const distA = Math.hypot(v.pos.x - v.alvo.x, v.pos.z - v.alvo.z);
  const alvoJogador = v.fonte === 'jogador' && !J.morto;
  if (v.estado === 'aviso') {
    // grãos pulando e chão vibrando em pulsos que aceleram
    const f = v.t / 3;
    if ((v.pulso = (v.pulso || 0) - dt) <= 0) {
      v.pulso = 0.7 - f * 0.55; som('tambor', 0.3 + f * 0.5); J.tremor = Math.max(J.tremor, 0.1 + f * 0.25);
      for (let i = 0; i < 8; i++) poeira(new THREE.Vector3(P.x + (Math.random() - 0.5) * 9, altura(P.x, P.z), P.z + (Math.random() - 0.5) * 9), { n: 3, raio: 0.1, cor: 0xc89858, tam: 0.14, sobe: 1.6, grav: -2, vida: 0.6, alfa: 1 });
    }
    if (v.t >= 3) {
      const a = Math.random() * 6.283, d = v.tipo === 'filhote' ? 30 : 120;
      const de = { x: v.alvo.x + Math.cos(a) * d, z: v.alvo.z + Math.sin(a) * d };
      emergir(v, de, v.alvo.x - de.x, v.alvo.z - de.z); v.estado = v.tipo === 'filhote' ? 'filhote' : 'aproximar'; v.t = 0;
    }
  } else if (v.estado === 'filhote') {
    virarPara(v, P.x, P.z, 3, dt);
    const bote = (v.bote = (v.bote || 1.5) - dt);
    avancar(v, dt, distJ < 2 && bote > 0.3 ? 0 : bote < 0.3 ? vel * 1.8 : vel, bote < 0.3 && distJ < 4 ? 1.0 : 0.2, 0.9);
    v.m.abrir(bote < 0.5 ? 1 : 0.2, dt);
    if (bote <= 0) { v.bote = 1.6; if (distJ < 1.9 && P.y - altura(P.x, P.z) < 1.2) ferir(15, v.pos, 'O verme te engoliu'); }
    if (naRocha(P)) { v.rocha = (v.rocha || 0) + dt; if (v.rocha > 8) v.estado = 'fugir'; }
    if (J.morto || v.t > 60) v.estado = 'fugir';
  } else if (v.estado === 'aproximar') {
    if (alvoJogador && !naRocha(P) && distJ < 60) v.alvo.copy(P);
    virarPara(v, v.alvo.x, v.alvo.z, 1.3, dt);
    avancar(v, dt, vel, -R * 0.33);
    v.m.abrir(distA < 40 ? 0.25 : 0, dt);
    if (naRocha(P) && distJ < 30 + v.def.comp * 0.3 && alvoJogador) { v.estado = 'rondar'; v.t = 0; v.rocha = rochaProxima(P.x, P.z, 20); }
    else if (v.tipo === 'grande' && distA < 32 && !v.fezFunil) { v.estado = 'funil'; v.t = 0; v.fezFunil = true; }
    else if (distA < vel * 1.15 + R) { v.estado = 'antecipa'; v.t = 0; G.silencio = true; }
    else if (v.t > 40) v.estado = 'fugir';
  } else if (v.estado === 'funil') {
    const c = v.alvo;
    aroFunil(c, 20, v.t);
    const d = Math.hypot(P.x - c.x, P.z - c.z);
    if (d < 20 && d > 1 && !naRocha(P)) { P.x += ((c.x - P.x) / d) * 3 * dt; P.z += ((c.z - P.z) / d) * 3 * dt; J.tremor = Math.max(J.tremor, 0.2); }
    for (let i = 0; i < 4; i++) { const a = v.t * 3 + i * 1.57, r = 20 * (1 - ((v.t * 0.5 + i * 0.25) % 1)); poeira(new THREE.Vector3(c.x + Math.cos(a) * r, altura(c.x, c.z) + 0.3, c.z + Math.sin(a) * r), { n: 1, cor: G.mundo.areia, tam: 1.2, sobe: 0.3, vida: 0.8 }); }
    avancar(v, dt, 0, -v.def.diam, 0);
    if (v.t > 5) { aro.visible = false; v.estado = 'antecipa'; v.t = 0; G.silencio = true; v.pos.x = c.x - v.dir.x * vel; v.pos.z = c.z - v.dir.z * vel; }
  } else if (v.estado === 'antecipa') {
    avancar(v, dt, vel * 0.4, -R * 1.1, 0);
    v.m.abrir(0.1, dt);
    if (v.t >= 0.4) {
      v.estado = 'salto'; v.t = 0; G.silencio = false;
      if (alvoJogador && !naRocha(P) && distJ < v.def.vel * 2.5) v.alvo.copy(P);
      v.de = v.pos.clone();
      const dx = v.alvo.x - v.de.x, dz = v.alvo.z - v.de.z, d = Math.max(4, Math.hypot(dx, dz));
      v.dir.set(dx / d, 0, dz / d); v.alcance = d * 2; v.dur = clamp(v.alcance / (vel * 1.2), 1.4, 4);
      explodirAreia(v.de, R); J.tremor = Math.max(J.tremor, distJ < 60 ? 1 : 0.3); G.legenda?.('[explosão de areia]');
    }
  } else if (v.estado === 'salto') {
    const k = v.t / v.dur;
    const x = v.de.x + v.dir.x * v.alcance * k, z = v.de.z + v.dir.z * v.alcance * k;
    v.pos.set(x, altura(x, z) - R * 1.1 + Math.sin(Math.PI * clamp(k, 0, 1)) * v.def.diam * 2, z);
    if (k > 1) v.pos.y -= (k - 1) * v.def.diam * 5;
    v.m.mover(v.pos);
    v.m.abrir(k < 0.75 ? 1 : 0.1, dt);
    if (Math.random() < dt * 30) poeira(v.pos, { n: 3, raio: R, cor: G.mundo.areia, tam: R * 0.6 + 0.3, sobe: 0.2, grav: -1.5 });
    if (k >= 0.5 && !v.mordeu) {
      v.mordeu = true; explodirAreia(v.alvo, R); J.tremor = Math.max(J.tremor, distJ < 50 ? 1 : 0.2);
      const d = Math.hypot(P.x - v.alvo.x, P.z - v.alvo.z);
      atacaTudo(v.alvo, R * 1.3);
      if (!J.morto && d < R * 1.15 && !naRocha(P) && P.y - altura(P.x, P.z) < 3 && !J.montado) { J.grupo.visible = false; morrer('O verme te engoliu'); }
    }
    if (k >= 1.15) { v.estado = 'mergulho'; v.t = 0; }
  } else if (v.estado === 'mergulho') {
    avancar(v, dt, vel, -v.def.diam * 1.6, 0.1);
    v.m.abrir(0, dt);
    if (v.t > v.def.comp / vel + 1.5) {
      explodirAreia(v.pos, R * 0.5);
      v.mergulhos++; v.mordeu = false;
      // coletora atacada primeiro; depois vai atrás do jogador
      if (v.fonte === 'maquina') v.fonte = 'jogador';
      if (v.mergulhos >= 3 || J.morto || (naRocha(P) && v.fonte === 'jogador' && v.mergulhos > 1) || B.valor < 5 && v.mergulhos > 1) v.estado = 'fugir';
      else {
        v.alvo.copy(naRocha(P) ? B.ponto : P);
        const a = Math.random() * 6.283, de = { x: v.alvo.x + Math.cos(a) * 70, z: v.alvo.z + Math.sin(a) * 70 };
        emergir(v, de, v.alvo.x - de.x, v.alvo.z - de.z); v.estado = 'aproximar'; v.t = 0;
      }
    }
  } else if (v.estado === 'rondar') {
    const c = v.rocha || P, raio = (v.rocha?.r || 6) + R + 4;
    const a = Math.atan2(v.pos.z - c.z, v.pos.x - c.x) + 0.55;
    virarPara(v, c.x + Math.cos(a) * raio, c.z + Math.sin(a) * raio, 3, dt);
    avancar(v, dt, vel * 0.8, -R * 0.33, 0.1);
    v.m.abrir(0.4 + Math.sin(v.t * 1.6) * 0.3, dt);
    if (v.t > 10) { v.estado = 'fugir'; B.valor = 0; }
    if (!naRocha(P) && !J.morto && distJ < 40) { v.estado = 'aproximar'; v.alvo.copy(P); v.t = 0; }
  } else if (v.estado === 'fugir') {
    avancar(v, dt, vel, v.t2 > 1 ? -v.def.diam * 2 : -v.def.diam, 0.2);
    v.m.abrir(0, dt);
    v.t2 = (v.t2 || 0) + dt;
    if (v.t2 > v.def.comp / vel + 3) { removerVerme(); B.respiro = 60; B.valor = Math.min(B.valor, 40); return; }
  }
  efeitosCorpo(v, dt);
  v.m.seguir(G.t);
}

export function ferirVerme(dano) {
  if (!V || V.tipo !== 'filhote') return false;
  V.vida -= dano; som('golpe'); poeira(V.pos, { n: 8, cor: 0x7a3e22, tam: 0.3 });
  G.alvoVida = { nome: 'Filhote de verme', v: V.vida, max: 40, t: 3 };
  if (V.vida <= 0) { largar('ambar', 8, V.pos.x, V.pos.z); largar('suja', 1, V.pos.x + 1, V.pos.z); explodirAreia(V.pos, 1); removerVerme(); B.respiro = 60; B.valor = 0; }
  return true;
}

export function atualizarBarulho(dt) {
  const J = G.jogador;
  if (!J.montado && !J.morto && !G.cena) {
    const andando = J.velocidade > 0.3;
    let taxa = !andando ? -10 : J.agachado ? -4 : J.velocidade > 4.6 ? 12 : 4;
    if (J.coletando) taxa = 6;
    const rocha = naRocha(J.pos);
    if (rocha) taxa = -10;
    if (J.escudoT > 0) G.ruido(J.pos, 20 * dt, 'jogador');
    if (taxa > 0) G.ruido(J.pos, taxa * dt, 'jogador'); else if (B.soma <= 0 || rocha) B.soma += taxa * dt;
  } else if (J.montado) B.soma = -10 * dt;
  B.respiro -= dt;
  let teto = 100;
  if (povoado(B.ponto)) teto = 60; else if (B.respiro > 0) teto = 80;
  B.valor = clamp(B.valor + B.soma, 0, Math.max(teto, Math.min(B.valor, 100) - 25 * dt));
  if (teto < 100) B.valor = Math.min(B.valor, teto);
  B.soma = 0; B.maior = 0;
  if (B.valor > 75) G.dica?.('barulho');
  if (B.valor >= 100 && !V && !J.morto && !G.cena && !G.batalha && !G.semVerme) {
    const anel = anelDe(B.ponto);
    const tipo = anel === 0 ? (Math.random() < 0.3 ? 'filhote' : 'medio') : anel === 1 ? 'medio' : anel === 2 ? (Math.random() < 0.5 ? 'grande' : 'medio') : 'grande';
    chamarVerme(G.forcarTipo || tipo, B.ponto, B.tipoFonte);
    B.valor = 100;
  }
}
export function atualizarVerme(dt) {
  if (V && !V.controlado) atualizarAtaque(dt);
  if (V?.estado === 'mergulho' || V?.estado === 'fugir') B.valor = Math.min(B.valor, 60);
}
export { E, lerp, suave };
