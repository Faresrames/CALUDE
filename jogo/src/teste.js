// Menu de teste (F9), cena de modelos com régua (seção 2) e a API window.AV usada nos testes.
import * as THREE from 'three';
import { G, gravarSave } from './estado.js';
import { VILA, FORTE, ITENS, CAMPOS_INIMIGOS, CAMPOS_ALIADOS } from './dados.js';
import * as P from './modelos/personagens.js';
import * as O from './modelos/objetos.js';
import { criarVerme } from './modelos/verme.js';
import { criarArraia, criarCargueiro, criarFragata } from './modelos/naves.js';
import { el, botao, abrir, fecharTudo, inventario, mapa } from './ui.js';
import { E } from './entrada.js';
import { dar } from './inventario.js';
import { teleportar, vestir } from './personagem.js';
import { sincronizarAliados, limparAliados, cuidarCampos, limparInimigos } from './inimigos.js';
import { aplicarBase, campos, conquistar, dormir, menuBase, evoluirBase, acampamento } from './base.js';
import { chamarVerme, removerVerme } from './verme.js';
import { fincarTambor } from './montaria.js';
import { forcarTempestade, altura, rochaProxima } from './mundo.js';
import { abertura, batalhaFinal, cobrarTributo, avancarCapitulo, terminarCena, CAPITULOS, aplicarFinal } from './historia.js';

/* ---------- saltar para um capítulo ---------- */
export function irCapitulo(n) {
  const s = G.s;
  fecharTudo(); terminarCena(); removerVerme(); limparInimigos();
  const base = [0, 1, 1, 2, 2, 2, 3, 4, 4, 4, 4][n];
  Object.assign(s, { cap: n, base: Math.max(s.base, base), escolha: n >= 10 ? s.escolha || 'A' : null });
  s.flags.chegou = n > 1 || s.flags.chegou ? 1 : 0;
  if (n >= 4) { s.flags.tributoEscolha = 'pagar'; s.proxTributo = s.dia + 7; }
  if (n >= 7) { s.flags.lencoVigia = 1; s.flags.defendeuVila = 1; }
  if (n >= 4) { for (const id of ['tambor', 'cabo']) if (!s.itens[id]) dar(id); }
  if (n >= 8) { if (!s.itens.cabo2) dar('cabo2'); s.conquistados = CAMPOS_INIMIGOS.map((c) => c.id); s.flags.retomouPoco = 1; darAliados(10); }
  aplicarBase(); vestir(); G.tributo = null; G.retaliacao = null; G.retaliacaoPendente = true; G.batalha = null;
  if (n === 9) batalhaFinal(2); else if (n === 10) { aplicarFinal(); teleportar(VILA.x, VILA.z + 8); } else teleportar(VILA.x + 4, VILA.z + 8);
  G.avisar(`Teste: capítulo ${n} — ${CAPITULOS[n].nome}`, '🛠');
  G.hudSujo = true;
}
export function darAliados(n) { while (G.s.aliados.length < n && G.recrutar({ silencioso: true })); sincronizarAliados(); }

export function menuTeste() {
  if (G.ui.aberta === 'teste') return fecharTudo();
  const s = G.s, b = (t, f) => botao(t, () => { fecharTudo(); f(); });
  abrir('teste', el('div', { class: 'caixa larga' }, el('h2', {}, 'Menu de teste (F9)'),
    el('h4', {}, 'Capítulos'), el('div', { class: 'linha' }, CAPITULOS.slice(1).map((c, i) => b(`${i + 1}. ${c.nome}`, () => irCapitulo(i + 1)))),
    el('h4', {}, 'Recursos'), el('div', { class: 'linha' }, b('+500 Âmbar', () => { s.guardado += 500; }), b('10 aliados', () => darAliados(10)), b('Todo equipamento', darTudo), b('Invencível: ' + (G.imortal ? 'ligado' : 'desligado'), () => { G.imortal = !G.imortal; })),
    el('h4', {}, 'Ir para'), el('div', { class: 'linha' }, b('Vila', () => teleportar(VILA.x, VILA.z + 8)), b('Fortaleza', () => teleportar(FORTE.x, FORTE.z + FORTE.r + 14)), b('Batalha final', () => irCapitulo(9)), ...[2, 3, 4, 5].map((f) => b('Fase ' + f, () => { irCapitulo(9); batalhaFinal(f); })), ...CAMPOS_INIMIGOS.map((c) => b(c.nome, () => teleportar(c.x, c.z + 30)))),
    el('h4', {}, 'Eventos'), el('div', { class: 'linha' }, b('Chamar verme', () => chamarVerme('medio', G.jogador.pos.clone())), b('Tributo', () => cobrarTributo(false)), b('Tempestade', () => forcarTempestade(5)), b('Abertura', abertura)),
    botao('Fechar', fecharTudo)));
}
export function darTudo() {
  for (const id of Object.keys(ITENS)) if (!['suja', 'pecas', 'coletora', 'arraia', 'cargueiro'].includes(id) && !G.s.itens[id]) dar(id);
  dar('pecas', 10); dar('coletora'); dar('suja', 2); dar('tamaras', 3); G.entregarNave('arraia'); G.entregarNave('cargueiro'); G.s.itens.arraia = 1; G.s.itens.cargueiro = 1;
}

/* ---------- cena de modelos com régua ---------- */
let cena, cam, foco, ang;
function placa(texto, x, z, y = 0.02, esc = 1) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d');
  g.fillStyle = '#14100c'; g.fillRect(0, 0, 512, 128); g.strokeStyle = '#ffb02e'; g.lineWidth = 6; g.strokeRect(3, 3, 506, 122);
  g.fillStyle = '#f2c6a0'; g.font = 'bold 44px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const [n, h] = texto.split('|'); g.fillText(n, 256, 44); if (h) { g.font = '36px sans-serif'; g.fillText(h, 256, 96); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t })); s.position.set(x, y + 0.2 * esc, z); s.scale.set(1.5 * esc, 0.375 * esc, 1); cena.add(s);
}
export function criarCenaModelos() {
  if (cena) return { cena, cam };
  cena = new THREE.Scene(); cena.background = new THREE.Color(0xd9c4a0); cena.fog = new THREE.Fog(0xd9c4a0, 90, 400);
  cam = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 900);
  cena.add(new THREE.HemisphereLight(0xfff0d8, 0x7a5038, 1.3));
  const sol = new THREE.DirectionalLight(0xfff0d0, 2.6); sol.position.set(30, 60, 40); cena.add(sol);
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(900, 500).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xc89c62, roughness: 1 })); chao.position.y = -0.01; cena.add(chao);
  // faixas no chão a cada 5 m e régua de 10 m
  for (let x = -5; x <= 200; x += 5) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.01, 12), new THREE.MeshBasicMaterial({ color: 0x6b4a2f })); f.position.set(x, 0, 1); cena.add(f); if (x >= 0) placa(x + ' m', x, 7.5, 0, 0.7); }
  for (let y = 0; y <= 10; y++) { const seg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1, 0.16), new THREE.MeshStandardMaterial({ color: y % 2 ? 0xc63a2e : 0xf0ece0 })); if (y < 10) { seg.position.set(-3, y + 0.5, 0); cena.add(seg); } placa(y + ' m', -4, 0, y - 0.2, 0.6); }
  const humano = (h) => h.raiz;
  const lista = [
    ['Personagem', () => humano(P.criarPersonagemPrincipal()), 2], ['Aliado (traje completo)', () => humano(P.criarAliado(0, true)), 2], ['Morador sem máscara', () => humano(P.criarMorador(1)), 2],
    ['Tambor', O.criarTambor, 2], ['Lança-cabo apoiado', () => { const g = P.criarItemMao('cabo2'); g.rotation.x = -1.2; g.position.y = 0.5; const w = new THREE.Group(); w.add(g); return w; }, 2],
    ['Depósito de Âmbar', () => O.criarDeposito(false), 3], ['Coletora', O.criarColetora, 4], ['Coletora inimiga', () => O.criarColetora(true), 4], ['Tenda', O.criarTenda, 3.5], ['Fogueira', O.criarFogueira, 2], ['Caixa', O.criarCaixa, 2],
    ['Rocha grande', () => { const m = new THREE.Mesh(O.geoRocha(3), new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.92 })); m.scale.set(4, 6, 4); const w = new THREE.Group(); w.add(m); return w; }, 9],
    ['Soldado', () => humano(P.criarSoldado()), 2], ['Guarda pesado', () => humano(P.criarGuarda()), 2.4], ['Atirador', () => humano(P.criarAtirador()), 2], ['Saqueador', () => humano(P.criarSaqueador()), 2], ['Comandante Varek', () => humano(P.criarComandante()), 3],
    ['Filhote', () => verme('filhote'), 5], ['Verme médio', () => verme('medio'), 30], ['Verme grande (curva em C)', () => verme('grande', true), 45],
    ['Aldor Vane', () => humano(P.criarImperador()), 2], ['Varek', () => humano(P.criarComandante()), 3], ['Mira', () => humano(P.criarMira()), 2], ['Tomás', () => humano(P.criarTomas()), 2], ['Lia', () => humano(P.criarLia()), 2], ['Cabra', O.criarCabra, 2], ['Drone', () => { const d = P.criarDrone().raiz; d.position.y = 1.4; const w = new THREE.Group(); w.add(d); return w; }, 3],
    ['Casa (interior visível)', () => { const c = O.criarCasa({ w: 6, d: 5, varanda: true }); c.traverse((o) => { if (o.name === 'teto' || o.userData.teto) o.visible = false; }); return c; }, 9], ['Arraia', criarArraia, 9], ['Cargueiro', criarCargueiro, 14], ['Fragata', () => { const f = criarFragata(); f.position.y = 8; const w = new THREE.Group(); w.add(f); return w; }, 36],
  ];
  let x = 0;
  for (const [nome, fabrica, larg] of lista) {
    x += larg / 2;
    const obj = fabrica(); obj.position.x += x; cena.add(obj);
    const bb = new THREE.Box3().setFromObject(obj), h = Math.max(0, bb.max.y);
    placa(`${nome}|${h.toFixed(1)} m`, x, Math.min(5, Math.max(1.6, bb.max.z + 0.6)), 0, Math.min(1.2, 0.7 + larg / 12));
    x += larg / 2 + 0.6;
  }
  // Colosso: cabeça e um segmento em escala real, ao fundo
  const col = criarVerme('colosso'); col.reiniciar(new THREE.Vector3(60, 7, -70), new THREE.Vector3(0.4, 0, 1).normalize()); col.abrir(0.8, 9); col.seguir(0); cena.add(col.raiz);
  placa('Colosso|18.0 m de diâmetro, 200 m', 78, -40, 0, 9);
  foco = new THREE.Vector3(4, 1.2, 0); ang = { a: 0, p: 0.18, d: 9 };
  return { cena, cam };
  function verme(t, curva) {
    const v = criarVerme(t), w = new THREE.Group(), R = v.def.diam / 2, comp = v.def.comp;
    if (curva) { const raio = comp / 3.6; v.reiniciar(new THREE.Vector3(-raio, R * 0.8, 0), new THREE.Vector3(0, 0, 1)); for (let i = 0; i <= 60; i++) { const a = Math.PI - (i / 60) * comp / raio; v.mover(new THREE.Vector3(Math.cos(a) * raio, R * 0.8, -Math.sin(a) * raio)); } w.position.z = -14; }
    else v.reiniciar(new THREE.Vector3(comp / 2, R * 0.9, -4), new THREE.Vector3(1, 0, 0));
    v.abrir(0.5, 9); v.seguir(0); w.add(v.raiz); return w;
  }
}
export function atualizarCenaModelos(dt) {
  if (E.mouseE) { ang.a -= E.mx * 0.005; ang.p = Math.max(-0.05, Math.min(1.3, ang.p + E.my * 0.004)); }
  ang.d = Math.max(2, Math.min(150, ang.d * (1 + E.roda * 0.12)));
  const v = (E.baixo.has('ShiftLeft') ? 30 : 10) * dt, fx = Math.sin(ang.a), fz = Math.cos(ang.a);
  if (E.baixo.has('KeyW')) { foco.x -= fx * v; foco.z -= fz * v; }
  if (E.baixo.has('KeyS')) { foco.x += fx * v; foco.z += fz * v; }
  if (E.baixo.has('KeyA')) { foco.x -= fz * v; foco.z += fx * v; }
  if (E.baixo.has('KeyD')) { foco.x += fz * v; foco.z -= fx * v; }
  cam.position.set(foco.x + Math.sin(ang.a) * Math.cos(ang.p) * ang.d, foco.y + Math.sin(ang.p) * ang.d, foco.z + Math.cos(ang.a) * Math.cos(ang.p) * ang.d);
  cam.lookAt(foco); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix();
}
export const verModelosEm = (x, y, z, a = 0, p = 0.18, d = 9) => { foco.set(x, y, z); ang = { a, p, d }; };

export function expor() {
  window.AV = { G, irCapitulo, darTudo, darAliados, menuTeste, teleportar, chamarVerme, fincarTambor, cobrarTributo, batalhaFinal, abertura, terminarCena, forcarTempestade, avancarCapitulo, inventario, mapa, fecharTudo, dormir, menuBase, evoluirBase, acampamento, campos, conquistar, cuidarCampos, verModelosEm, gravarSave, altura, rochaProxima, aplicarBase, limparAliados, CAMPOS_ALIADOS, CAMPOS_INIMIGOS, VILA, FORTE };
}
