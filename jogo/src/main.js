// Renderizador, laço principal, menu vivo, início e carregamento de partida.
import { progressoTexturas } from './materiais.js';
import { progressoModelos } from './modelos/escaneados.js';
import { criarPos } from './pos.js';
import * as THREE from 'three';
import { G, carregarCfg, salvarCfg, novoSave, gravarSave } from './estado.js';
import { VILA } from './dados.js';
import { E, iniciarEntrada, limparQuadro, capturar } from './entrada.js';
import { iniciarSom, atualizarSom } from './som.js';
import { criarMundo, atualizarMundo, altura, chao, poeira } from './mundo.js';
import { criarJogador, atualizarJogador, atualizarCamera, teleportar, vestir, renascer, ferir, morrer } from './personagem.js';
import { atualizarSobrevivencia } from './sobrevivencia.js';
import { criarDepositos, criarColetorasInimigas, aplicarColetoras, atualizarAmbar, provedoresAmbar, colocarColetora, reabastecer, itensChao, largar } from './ambar.js';
import { atualizarBarulho, atualizarVerme, removerVerme, efeitosCorpo } from './verme.js';
import { atualizarMontaria, recolherTambores, derrubarSemDano } from './montaria.js';
import { criarBase, aplicarBase, atualizarBase, provedoresBase, removerPessoa, fogueiras } from './base.js';
import { atualizarInimigos, limparInimigos, limparAliados, sincronizarAliados, criarInimigo } from './inimigos.js';
import { atualizarNaves, atualizarFragata, provedoresNaves, limparNaves, partirFragata } from './naves.js';
import { criarFortaleza, atualizarFortaleza, fecharPortao } from './fortaleza.js';
import { ligarGanchos, abertura, guiaMira, atualizarHistoria, atualizarCena, terminarCena, aplicarFinal, provedoresHistoria, conversar, conversarCampo } from './historia.js';
import { criarUI, atualizarUI, teclasJanelas, fecharTudo, icone } from './ui.js';
import * as T from './telas.js';
import { menuTeste, criarCenaModelos, atualizarCenaModelos, expor } from './teste.js';
import { criarVerme } from './modelos/verme.js';
import { clamp, difAng } from './util.js';

const $ = (id) => document.getElementById(id);
let renderer, fpsReal = 60, quadros = 0, tFps = 0, fpsBaixo = 0, ultimo = 0, acumulador = 0;

function semWebGL() { $('erro').style.display = 'flex'; }

let pos;
function aplicarCfg() {
  const c = G.cfg;
  const q = { baixo: 0.65, media: 1, alto: Math.min(1.5, devicePixelRatio) }[c.qualidade];
  renderer.setPixelRatio((c.escala / 100) * q);
  renderer.setSize(innerWidth, innerHeight);
  renderer.domElement.style.filter = c.brilho === 100 && c.contraste === 100 ? '' : `brightness(${c.brilho}%) contrast(${c.contraste}%)`;
  renderer.shadowMap.enabled = c.sombras && c.qualidade !== 'baixo';
  pos.ajustar(c, innerWidth, innerHeight);
  const luz = G.mundo?.luz;
  if (luz) { const tam = { baixo: 1024, media: 2048, alto: 4096 }[c.qualidade]; if (luz.shadow.mapSize.x !== tam) { luz.shadow.mapSize.set(tam, tam); luz.shadow.map?.dispose(); luz.shadow.map = null; } }
  G.camera.aspect = innerWidth / innerHeight; G.camera.updateProjectionMatrix();
}

/* ---------- partida ---------- */
function zerarMundo() {
  terminarCenaSemFim(); fecharTudo(); removerVerme(); recolherTambores(); limparInimigos(); limparAliados(); limparNaves(); partirFragata();
  if (G.verme) { G.verme.m.liberar(); G.verme = null; }
  for (const it of itensChao.splice(0)) G.scene.remove(it.mesh, it.anel);
  for (const a of G.moradoresBase || []) a.funcao = 'velho';
  if (G.aldorPoco) { removerPessoa(G.aldorPoco); G.aldorPoco = null; }
  Object.assign(G, { batalha: null, batalhaColosso: null, retaliacao: null, retaliacaoPendente: true, retomada: null, defesa: null, tributo: null, obra: null, obraAcamp: null, filtrando: 0, alarme: 0, ambienteExtra: 0, horaVisual: null, silencio: false, imortal: false, esquadraoPendente: false, reforco: null, ordem: 0, alvoVida: null, subindo: null, missao: null });
  G.barulho.valor = 0; G.mundo.tempestade.estado = 'calmo'; G.mundo.tempestade.t = 240; G.mundo.tempestade.forca = 0;
  const J = G.jogador; J.montado = null; J.morto = false; J.ocupado = 0; J.escalando = null; J.escudoT = 0; J.escudoCD = 0; J.primeira = false; J.h.corpo.rotation.z = 0; J.h.anim.acao = null; J.grupo.visible = true;
  fecharPortao();
}
const terminarCenaSemFim = () => { if (G.cena) { G.cena = null; G.ui.legendaCena(null); } };

G.comecar = (slot, dados, dif) => {
  iniciarSom();
  T.carregando(() => {
    zerarMundo();
    G.slot = slot; G.s = dados || novoSave(dif); G.modo = 'jogo'; G.pausado = false;
    const s = G.s, J = G.jogador;
    aplicarColetoras(); aplicarBase(); vestir(); aplicarFinal(); sincronizarAliados();
    teleportar(s.pos.x, s.pos.z, s.pos.y || undefined); J.yaw = J.camYaw = s.pos.yaw;
    if (!dados) abertura(); else if (!s.flags.chegou && s.cap === 1) guiaMira();
    atualizarCamera(0.016); gravarSave();
  }).then(() => { if (G.modo === 'jogo' && !G.ui.aberta) capturar(renderer.domElement); });
};
G.voltarMenu = () => {
  zerarMundo(); G.s = null; G.modo = 'menu'; G.pausado = false; T.menu(); prepararMenu();
};
G.antesDeSalvar = () => {
  const J = G.jogador, s = G.s;
  if (J.morto) return;
  // montado ou voando: carrega em chão seguro
  const p = J.montado ? G.cama : J.pos;
  s.pos = { x: p.x, y: J.montado ? 0 : J.noAr ? 0 : p.y || 0, z: p.z, yaw: J.yaw };
};
G.renascer = renascer; G.morrer = morrer; G.ferir = ferir; G.colocarColetora = colocarColetora; G.reabastecer = reabastecer; G.removerVerme = removerVerme; G.aplicarCfg = aplicarCfg;
G.verModelos = () => { iniciarSom(); criarCenaModelos(); G.modo = 'modelos'; T.esconderTela(); $('ajudaModelos').style.display = 'block'; };

/* ---------- menu vivo: pôr do sol, câmera deslizando e um verme médio passando a cada 20 s ---------- */
let vermeMenu, tMenu = 0;
function prepararMenu() {
  G.horaVisual = 17.1 / 24; tMenu = 0;
  $('ajudaModelos').style.display = 'none';
  const x = 30, z = 205; teleportar(x, z); G.jogador.yaw = Math.PI; G.jogador.grupo.visible = true;
}
function atualizarMenu(dt) {
  tMenu += dt; const J = G.jogador, P = J.pos, cam = G.camera;
  const desl = Math.sin(tMenu * 0.07) * 3;
  cam.position.set(P.x - 1.5 + desl, P.y + 2.1, P.z + 4.2); cam.lookAt(P.x - 3.4 + desl * 0.5, P.y + 1.7, P.z - 10);
  J.grupo.position.copy(P); J.grupo.rotation.set(0, Math.PI, 0); J.vista.visible = false;
  G.animarMenu?.(dt);
  if (!vermeMenu) { vermeMenu = criarVerme('medio'); G.scene.add(vermeMenu.raiz); vermeMenu.t = 99; }
  const v = vermeMenu;
  v.t += dt;
  if (v.t > 20) { v.t = 0; v.p = new THREE.Vector3(P.x - 85, P.y, P.z - 55); v.reiniciar(v.p.clone().setY(P.y - 8), new THREE.Vector3(1, 0, 0)); }
  v.raiz.visible = v.t < 17;
  if (v.raiz.visible) {
    v.p.x += 11 * dt;
    const y = altura(v.p.x, v.p.z) - v.R * 0.45 + Math.max(0, Math.sin((v.p.x - P.x) * 0.09)) * 4.5;
    v.mover(new THREE.Vector3(v.p.x, y, v.p.z + Math.sin(v.t) * 3)); v.seguir(G.t); v.abrir((v.p.x - P.x) > -8 && (v.p.x - P.x) < 18 ? 0.7 : 0.05, dt);
    efeitosCorpo({ m: v }, dt);
  }
  return P;
}

/* ---------- laço ---------- */
function relogio(dt) {
  const s = G.s;
  // um dia = 10 minutos reais
  s.hora += dt / 600; s.tempoJogo += dt;
  if (s.hora >= 1) { s.hora -= 1; s.dia++; }
  if (s.hora >= 0.25 && s.diaAmanhecido !== s.dia) { s.diaAmanhecido = s.dia; G.aoAmanhecer?.(); }
}
let tAuto = 0;
export function passo(dt) {
  G.t += dt;
  if (G.modo === 'jogo' && G.s) {
    teclasJanelas();
    if (E.novo.has('F9')) menuTeste();
    const parado = G.pausado || (G.ui.aberta && G.ui.aberta !== 'derrota');
    if (!parado) {
      relogio(dt);
      if (G.cena) { atualizarCena(dt, E.baixo.has('Space')); G.jogador.morto || atualizarJogadorCena(dt); }
      else { atualizarJogador(dt); atualizarSobrevivencia(dt); }
      atualizarMontaria(dt); atualizarVerme(dt); atualizarBarulho(dt); atualizarAmbar(dt); atualizarBase(dt); atualizarInimigos(dt); atualizarNaves(dt); atualizarFragata(dt); atualizarFortaleza(dt); atualizarHistoria(dt);
      if (!G.cena) atualizarCamera(dt);
      tAuto += dt; if (tAuto > 120 && !G.cena && !G.jogador.morto) { tAuto = 0; gravarSave(); G.avisar('Jogo salvo automaticamente', '💾'); }
      // conversa: a câmera enquadra os dois de lado
    } else if (G.ui.conversa) {
      const a = G.ui.conversa, J = G.jogador, m = a.pos.clone().add(J.pos).multiplyScalar(0.5), dx = a.pos.x - J.pos.x, dz = a.pos.z - J.pos.z, n = Math.hypot(dx, dz) || 1;
      G.camera.position.lerp(new THREE.Vector3(m.x + (dz / n) * 3, m.y + 1.9, m.z - (dx / n) * 3), 1 - Math.exp(-4 * dt)); G.camera.lookAt(m.x, m.y + 1.2, m.z);
      a.h.raiz.rotation.y = a.yaw;
    }
    atualizarMundo(parado ? 0 : dt, G.jogador.pos);
  } else if (G.modo === 'menu') {
    const foco = atualizarMenu(dt);
    atualizarMundo(dt, foco); atualizarAmbar(dt); atualizarBase(dt); atualizarFortaleza(dt);
  } else if (G.modo === 'modelos') atualizarCenaModelos(dt);
  if (G.modo !== 'menu' && vermeMenu) vermeMenu.raiz.visible = false;
  atualizarSom(dt, somDoQuadro());
}
// durante a cena o jogador só respira
function atualizarJogadorCena(dt) {
  const J = G.jogador; if (J.montado) return;
  J.velocidade = 0; J.grupo.position.copy(J.pos); J.grupo.rotation.set(0, J.yaw, 0);
  G.animarMenu?.(dt);
}
function somDoQuadro() {
  if (G.modo !== 'jogo' || !G.s) return { menu: true, hora: 0.73 };
  const J = G.jogador, v = G.verme, dv = v ? v.pos.distanceTo(J.pos) : 999;
  const combate = G.actores.some((a) => a.inimigo && !a.morto && a.estado === 'combate');
  return { hora: G.s.hora, tempestade: G.mundo.tempestade.forca, montado: J.montado?.tipo === 'verme', verme: v && v.m.raiz.visible ? clamp(1 - dv / 140, 0, 1) : 0,
    perigo: G.pausado ? 0 : v && !v.controlado ? 0.8 : G.barulho.valor > 75 ? 0.45 : combate ? 0.55 : 0, maquina: G.s.coletora?.trabalhando ? clamp(1 - Math.hypot(G.s.coletora.x - J.pos.x, G.s.coletora.z - J.pos.z) / 60, 0, 1) : 0, escudo: J.escudoT > 0 };
}
function desenhar() {
  if (G.modo === 'modelos') { const { cena, cam } = criarCenaModelos(); renderer.render(cena, cam); }
  else desenharMundo(G.camera);
}
const _ator = new THREE.Vector3();
function desenharMundo(camera) {
  for (const a of G.actores) if (a.h?.lod && a.h.raiz.visible) a.h.lod(a.h.raiz.getWorldPosition(_ator).distanceTo(camera.position) < (G.cfg.qualidade === 'baixo' ? 7 : 20));
  const h = G.horaVisual ?? G.s?.hora ?? 0.74;
  pos.desenhar(G.scene, camera, G.cfg, { calor: clamp(1 - Math.abs(h - 0.52) / 0.18, 0, 1), t: G.t });
}
function quadro(agora) {
  requestAnimationFrame(quadro);
  if (G.manual) return;
  const limite = 1000 / G.cfg.fps;
  if (agora - ultimo < limite - 2) return;
  const real = Math.min(2, (agora - (ultimo || agora)) / 1000), dt = Math.min(0.05, real); ultimo = agora;
  quadros++; tFps += real; // o FPS usa o tempo real, mesmo quando o quadro demora muito
  if (tFps >= 0.5) {
    fpsReal = Math.round(quadros / tFps); quadros = 0;
    // qualidade automática: abaixo de 45 FPS por 10 s, baixa um degrau
    fpsBaixo = (G.modo === 'jogo' || G.modo === 'menu') && G.cfg.autoQualidade && G.cfg.fps >= 60 && fpsReal < 45 && !G.pausado ? fpsBaixo + tFps : 0;
    // travando de verdade (menos de 20 FPS por 3 s): vai direto para a qualidade baixa
    if (fpsBaixo > 3 && fpsReal < 20 && G.cfg.qualidade !== 'baixo') { fpsBaixo = 0; G.cfg.qualidade = 'baixo'; aplicarCfg(); salvarCfg(); G.avisar('Qualidade baixa ligada para o jogo não travar', '⚙'); }
    if (fpsBaixo > 10) { fpsBaixo = 0; if (G.cfg.qualidade !== 'baixo') { G.cfg.qualidade = G.cfg.qualidade === 'alto' ? 'media' : 'baixo'; aplicarCfg(); salvarCfg(); G.avisar('Qualidade reduzida para manter o jogo fluido', '⚙'); } else if (G.cfg.escala > 50) { G.cfg.escala -= 25; aplicarCfg(); salvarCfg(); } }
    tFps = 0;
  }
  if (dt <= 0) return;
  passo(dt);
  atualizarUI(dt, fpsReal);
  desenhar();
  limparQuadro();
}

function iniciar() {
  carregarCfg();
  try { renderer = G.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); }
  catch { return semWebGL(); }
  pos = criarPos(renderer);
  renderer.shadowMap.type = THREE.PCFShadowMap; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  $('jogo').append(renderer.domElement);
  const scene = (G.scene = new THREE.Scene());
  G.camera = new THREE.PerspectiveCamera(G.cfg.fov, innerWidth / innerHeight, 0.1, 1800); scene.add(G.camera);
  G.ui = {}; G.provedores = [];
  criarMundo(scene); criarJogador(scene);
  criarUI();
  criarDepositos(scene); criarColetorasInimigas(scene); criarBase(scene); criarFortaleza(scene);
  provedoresAmbar(); provedoresBase(); provedoresNaves(); provedoresHistoria();
  ligarGanchos();
  G.conversar = conversar; G.conversarCampo = conversarCampo;
  G.animarMenu = (dt) => { import_animar(G.jogador, dt); };
  aplicarCfg();
  iniciarEntrada(renderer.domElement, T.escape, () => { if (G.modo === 'jogo' && !G.ui.aberta && !G.cena) T.pausar(); });
  addEventListener('resize', aplicarCfg);
  addEventListener('beforeunload', () => { if (G.modo === 'jogo' && G.s && !G.jogador.morto && !G.cena) gravarSave(); });
  addEventListener('pointerdown', () => iniciarSom(), { once: true });
  expor();
  Object.assign(window.AV, { passo, avancar: (seg, dt = 1 / 30) => { G.manual = true; for (let t = 0; t < seg; t += dt) { passo(dt); atualizarUI(dt, 0); limparQuadro(); } desenhar(); }, soltarRelogio: () => { G.manual = false; }, desenhar, render: () => desenharMundo(G.camera), icone, E, criarInimigo, derrubarSemDano, largar, chao, VILA, difAng, fogueiras, poeira });
  G.voltarMenu();
  carregando();
  requestAnimationFrame(quadro);
}
// tela de carregamento com o progresso das texturas
function carregando() {
  const tela = $('carregando'), p = Math.min(progressoTexturas(), progressoModelos());
  $('carregaBarra').style.width = Math.round(Math.max(0.05, p) * 100) + '%';
  $('carregaTexto').textContent = `Carregando texturas… ${Math.round(p * 100)}%`;
  if (p >= 1) tela.remove(); else setTimeout(carregando, 60);
}
import { animar } from './animacao.js';
function import_animar(J, dt) { animar(J.h, { vel: 0, vento: 0.2 }, dt); }
iniciar();
