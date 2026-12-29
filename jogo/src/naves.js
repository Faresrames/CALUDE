// Arraia, Cargueiro (seções 12.7 e 15.9) e a Fragata do tributo.
import * as THREE from 'three';
import { G } from './estado.js';
import { VILA } from './dados.js';
import { altura, chao, poeira, areiaPlana, solido } from './mundo.js';
import { criarArraia, criarCargueiro, criarFragata, girarHelices } from './modelos/naves.js';
import { segurando, apertou } from './entrada.js';
import { clamp, amortecer } from './util.js';
import { teleportar } from './personagem.js';
import { pagar } from './inventario.js';
import { som } from './som.js';

const frota = {};
const DEF = { arraia: { vel: 18, teto: 25, nome: 'Arraia' }, cargueiro: { vel: 14, teto: 30, nome: 'Cargueiro' } };
let voando = null;

G.entregarNave = (tipo, onde) => {
  const p = onde || { x: VILA.x + (tipo === 'arraia' ? 30 : -30), z: VILA.z + 62 };
  if (!G.s.nave) G.s.nave = {};
  G.s.nave[tipo] = { x: p.x, z: p.z, yaw: Math.PI, dano: false };
};
export function limparNaves() { for (const k of Object.keys(frota)) { G.scene.remove(frota[k].m); delete frota[k]; } voando = null; }
export const pilotando = () => voando;

function nave(tipo) {
  if (!frota[tipo]) {
    const m = tipo === 'arraia' ? criarArraia() : criarCargueiro(); G.scene.add(m);
    const d = G.s.nave[tipo];
    frota[tipo] = { tipo, m, pos: new THREE.Vector3(d.x, altura(d.x, d.z), d.z), yaw: d.yaw, vel: 0, vy: 0, gasto: 0, coberta: 0, areia: 0, forca: 0 };
  }
  return frota[tipo];
}
function embarcar(n) {
  const J = G.jogador, d = G.s.nave[n.tipo];
  if (d.dano) return G.avisar('Nave danificada: conserte na oficina (30 Âmbar)', '✈');
  if (n.coberta > 0) return G.avisar('Coberta de areia: aguarde para decolar', '✈');
  voando = n; n.entrou = G.t; J.montado = { tipo: 'nave', camera };
  // o cargueiro leva a coletora pendurada
  if (n.tipo === 'cargueiro' && G.s.coletora && Math.hypot(G.s.coletora.x - n.pos.x, G.s.coletora.z - n.pos.z) < 14) { n.carga = true; G.avisar('Coletora presa nos cabos', '⚙'); }
  G.avisar('W acelera · S freia · A/D viram · Espaço sobe · C desce · Shift impulso · E sai', '✈');
}
function sair() {
  const J = G.jogador, n = voando;
  if (n.pos.y - chao(n.pos.x, n.pos.z, n.pos.y) > 1.2) return G.avisar('Só dá para sair pousado', '✈');
  J.montado = null; voando = null; n.vel = 0;
  teleportar(n.pos.x + Math.cos(n.yaw) * (n.tipo === 'arraia' ? 3.6 : 6), n.pos.z - Math.sin(n.yaw) * (n.tipo === 'arraia' ? 3.6 : 6));
  J.h.raiz.visible = true;
  Object.assign(G.s.nave[n.tipo], { x: n.pos.x, z: n.pos.z, yaw: n.yaw });
  if (n.carga && G.s.coletora) { n.carga = false; delete G.s.coletora.voando; G.s.coletora.x = n.pos.x - Math.cos(n.yaw) * 3; G.s.coletora.z = n.pos.z + Math.sin(n.yaw) * 3; }
}
function camera(dt, pos, alvo) {
  const J = G.jogador, n = voando; if (!n) return;
  const d = n.tipo === 'arraia' ? 9 : 17;
  J.camYaw += Math.atan2(Math.sin(n.yaw - J.camYaw), Math.cos(n.yaw - J.camYaw)) * Math.min(1, dt * 2.5);
  alvo.copy(n.pos); alvo.y += 2;
  pos.set(alvo.x - Math.sin(J.camYaw) * d, alvo.y + 2 + J.camPitch * 5, alvo.z - Math.cos(J.camYaw) * d);
  pos.y = Math.max(pos.y, altura(pos.x, pos.z) + 1.5);
}

export function atualizarNaves(dt) {
  if (!G.s?.nave) return;
  const J = G.jogador, T = G.mundo.tempestade;
  if (voando && J.montado?.tipo !== 'nave') voando = null; // morreu ou foi tirado da nave
  for (const tipo of Object.keys(G.s.nave)) {
    const n = nave(tipo), def = DEF[tipo], d = G.s.nave[tipo];
    const piloto = voando === n;
    const solo = chao(n.pos.x, n.pos.z, n.pos.y);
    const noAr = n.pos.y - solo > 0.4;
    let alvoVel = 0, alvoVy = 0, turbo = false;
    if (piloto && !J.morto) {
      if (apertou('interagir') && G.t > n.entrou) sair();
      if (!voando) continue;
      turbo = segurando('correr');
      alvoVel = segurando('frente') ? def.vel * (turbo ? 1.5 : 1) : segurando('tras') ? (noAr ? 2 : -3) : noAr ? def.vel * 0.3 : 0;
      alvoVy = segurando('pular') ? 6 : segurando('agachar') ? -6 : 0;
      n.yaw += ((segurando('esq') ? 1 : 0) - (segurando('dir') ? 1 : 0)) * 1.1 * dt;
      // combustível: 1 Âmbar a cada 10 s de voo
      if (noAr) n.gasto += dt * (turbo ? 2 : 1);
      if (n.gasto >= 10) { n.gasto -= 10; if (G.s.ambar > 0) { G.s.ambar--; G.hudSujo = true; } else n.seco = true; }
      if (n.seco && G.s.ambar > 0) n.seco = false;
      if (n.seco) { alvoVy = -2.5; alvoVel = def.vel * 0.45; if (!n.avisou) { n.avisou = true; G.avisar('Sem combustível: planando até pousar', '✈'); } }
    } else if (noAr) alvoVy = -4;
    if (T.estado === 'ativa' && T.forca > 0.6 && noAr) { alvoVy = -9; n.coberta = 5; if (!n.caiu) { n.caiu = true; G.avisar('A tempestade derrubou a nave!', '🌪'); if (piloto) J.tremor = 0.6; } } else if (!noAr) n.caiu = false;
    if (n.coberta > 0 && T.estado !== 'ativa') n.coberta -= dt;
    n.vel = amortecer(n.vel, alvoVel, 1.2, dt); n.vy = amortecer(n.vy, alvoVy, 3, dt);
    const nx = n.pos.x + Math.sin(n.yaw) * n.vel * dt, nz = n.pos.z + Math.cos(n.yaw) * n.vel * dt;
    if (noAr && solido(nx + Math.sin(n.yaw) * 2, n.pos.y + 0.6, nz + Math.cos(n.yaw) * 2)) {
      if (Math.abs(n.vel) > 9) { d.dano = true; G.avisar('A nave bateu e ficou danificada (conserto: 30 Âmbar)', '💥'); som('explosao', 0.6); G.ferir?.(15); }
      n.vel = 0;
    } else { n.pos.x = clamp(nx, -580, 580); n.pos.z = clamp(nz, -590, 590); }
    const g2 = chao(n.pos.x, n.pos.z, n.pos.y);
    n.pos.y = clamp(n.pos.y + n.vy * dt, g2, altura(n.pos.x, n.pos.z) + def.teto);
    // só pousa em areia plana (ou área aberta)
    if (n.pos.y - g2 < 1.5 && n.vy < -0.5 && !areiaPlana(n.pos.x, n.pos.z) && Math.abs(n.vel) > 3) n.pos.y = g2 + 1.5;
    n.forca = amortecer(n.forca, piloto || noAr ? 1 : 0, 2, dt);
    girarHelices(n.m, n.forca, dt);
    n.m.position.copy(n.pos); n.m.rotation.set(noAr ? -n.vy * 0.03 : 0, n.yaw, noAr && piloto ? ((segurando('dir') ? 1 : 0) - (segurando('esq') ? 1 : 0)) * 0.25 : 0, 'YXZ');
    if (n.forca > 0.3 && n.pos.y - g2 < 6 && Math.random() < dt * 20) poeira(new THREE.Vector3(n.pos.x + (Math.random() - 0.5) * 6, altura(n.pos.x, n.pos.z), n.pos.z + (Math.random() - 0.5) * 6), { n: 3, raio: 1, vel: 3, tam: 0.9 });
    if (piloto) {
      const s = n.m.userData.assento.clone().applyEuler(n.m.rotation);
      J.pos.copy(n.pos).add(s); J.grupo.position.copy(J.pos); J.grupo.rotation.set(0, n.yaw, 0);
      if (n.carga && G.s.coletora) { G.s.coletora.voando = n.pos.clone(); G.s.coletora.x = n.pos.x; G.s.coletora.z = n.pos.z; G.s.coletora.voando.y -= 0.4; }
    }
  }
}
export function provedoresNaves() {
  G.provedores.push((p) => {
    for (const n of Object.values(frota)) {
      const d = Math.hypot(n.pos.x - p.x, n.pos.z - p.z);
      if (d < (n.tipo === 'arraia' ? 4 : 7)) {
        if (G.s.nave[n.tipo].dano) return { d, texto: 'E — Consertar (30 Âmbar)', agir: () => { if (pagar(30)) { G.s.nave[n.tipo].dano = false; som('rocha'); } else G.avisar('Âmbar insuficiente', '✈'); } };
        return { d, texto: 'E — Pilotar ' + DEF[n.tipo].nome, agir: () => embarcar(n) };
      }
    }
    return null;
  });
}

/* ---------- Fragata do Consórcio ---------- */
let fragata = null;
export function chamarFragata(x, z, alturaPouso = 0) {
  if (fragata) G.scene.remove(fragata.m);
  const m = criarFragata(); G.scene.add(m);
  const y = altura(x, z);
  fragata = { m, x, z, y: y + 70, alvo: y + alturaPouso, saindo: false };
  m.position.set(x, fragata.y, z);
  som('trompa'); G.legenda?.('[motores pesados descendo]');
  return fragata;
}
export function partirFragata() { if (fragata) fragata.saindo = true; }
export function atualizarFragata(dt) {
  const f = fragata; if (!f) return;
  if (f.saindo) { f.y += dt * (4 + (f.y - f.alvo) * 0.3); if (f.y > f.alvo + 90) { G.scene.remove(f.m); fragata = null; return; } }
  else f.y += (f.alvo - f.y) * Math.min(1, dt * 0.45);
  f.m.position.set(f.x, f.y, f.z);
  for (const [i, c] of f.m.userData.feixes.entries()) { c.rotation.z = Math.sin(G.t * 0.8 + i * 2) * 0.4; c.rotation.x = Math.cos(G.t * 0.6 + i) * 0.25; }
  if (f.y - altura(f.x, f.z) < 14 && Math.random() < dt * 30) { const a = Math.random() * 6.28; poeira(new THREE.Vector3(f.x + Math.cos(a) * 11, altura(f.x, f.z), f.z + Math.sin(a) * 14), { n: 4, raio: 2, vel: 8, tam: 1.6, sobe: 0.6 }); }
}
