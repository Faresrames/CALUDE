// Vila das Fendas, base em 4 níveis, acampamentos, moradores, aliados, loja, tributo e animais.
import { revestir } from './materiais.js';
import * as THREE from 'three';
import { G, gravarSave } from './estado.js';
import { VILA, TOCA, NAVE_CAIDA, CAMPOS_ALIADOS, CAMPOS_INIMIGOS, ITENS, LOJA, CUSTO_BASE, NOME_BASE, NOMES_ALIADOS } from './dados.js';
import { altura, chao, addColisor, removerColisor, empurrar, poeira, areiaPlana, naSombra } from './mundo.js';
import * as O from './modelos/objetos.js';
import { criarCargueiro, criarArraia } from './modelos/naves.js';
import { criarAliado, criarMorador, criarMira, criarTomas, criarLia } from './modelos/personagens.js';
import { animar, acao } from './animacao.js';
import { clamp, difAng, rng } from './util.js';
import { tem, dar, tirar, pagar, entregar, darAmbar, cargasMax } from './inventario.js';
import { encherCantil } from './sobrevivencia.js';
import { teleportar } from './personagem.js';
import { apertou } from './entrada.js';
import { liberar } from './modelos/comum.js';
import { largar } from './ambar.js';
import { som } from './som.js';

export const fogueiras = [];
const lanternas = [], bandeiras = [], animais = [], passaros = [];
let cenaRaiz, grupoBase = null, grupoAcamp = null, nave = null;
export const campos = {}; // id -> grupo e dados
G.campoPorId = (id) => [...CAMPOS_ALIADOS, ...CAMPOS_INIMIGOS].find((c) => c.id === id);
const conquistado = (id) => !!G.s?.conquistados.includes(id);

/* ---------- peças no mundo ---------- */
// Coloca um objeto e registra colisores locais (relativos, sem rotação além de múltiplos de 90°).
function por(grupo, obj, x, z, { yaw = 0, y, cols } = {}) {
  const h = y ?? altura(x, z);
  obj.position.set(x, h, z); obj.rotation.y = yaw; grupo.add(obj);
  for (const c of cols || []) grupo.userData.cols.push(addColisor({ ...c, x0: c.x0 != null ? x + c.x0 : undefined, x1: c.x1 != null ? x + c.x1 : undefined, z0: c.z0 != null ? z + c.z0 : undefined, z1: c.z1 != null ? z + c.z1 : undefined, x: c.r ? x : undefined, z: c.r ? z : undefined, base: h - 1, topo: h + c.h }));
  if (obj.userData.fogo) fogueiras.push(obj);
  return obj;
}
const novoGrupo = () => { const g = new THREE.Group(); g.userData.cols = []; cenaRaiz.add(g); return g; };
function apagar(g) {
  if (!g) return;
  for (const c of g.userData.cols) removerColisor(c);
  g.traverse((o) => { const i = fogueiras.indexOf(o); if (i >= 0) fogueiras.splice(i, 1); });
  liberar(g);
}
// Casa com a porta virada para (frente), com paredes sólidas e vão aberto.
function casa(grupo, x, z, frente, op) {
  const giro = { s: 0, l: Math.PI / 2, n: Math.PI, o: -Math.PI / 2 }[frente];
  const obj = O.criarCasa(op), { w, d, h, e, porta } = obj.userData, lado = (w - porta) / 2;
  const paredes = [
    [-w / 2, w / 2, -d / 2, -d / 2 + e], [-w / 2, -w / 2 + e, -d / 2, d / 2], [w / 2 - e, w / 2, -d / 2, d / 2],
    [-w / 2, -porta / 2, d / 2 - e, d / 2], [porta / 2, w / 2, d / 2 - e, d / 2],
  ];
  const gira = (px, pz) => [px * Math.cos(giro) + pz * Math.sin(giro), -px * Math.sin(giro) + pz * Math.cos(giro)];
  const cols = paredes.map(([x0, x1, z0, z1]) => { const a = gira(x0, z0), b = gira(x1, z1); return { x0: Math.min(a[0], b[0]), x1: Math.max(a[0], b[0]), z0: Math.min(a[1], b[1]), z1: Math.max(a[1], b[1]), h }; });
  const hy = altura(x, z);
  por(grupo, obj, x, z, { yaw: giro, y: hy, cols });
  const meio = frente === 's' || frente === 'n' ? [w, d] : [d, w];
  grupo.userData.cols.push(addColisor({ x0: x - meio[0] / 2 + e, x1: x + meio[0] / 2 - e, z0: z - meio[1] / 2 + e, z1: z + meio[1] / 2 - e, base: hy + h - 0.3, topo: hy + h + 0.2, teto: true }));
  const fora = gira(0, d / 2 + 1.2), dentro = gira(0, -0.2);
  return { x, z, porta: { x: x + fora[0], z: z + fora[1] }, dentro: { x: x + dentro[0], z: z + dentro[1] }, obj };
}

/* ---------- pessoas ---------- */
export function criarPessoa(dados) {
  const a = { pos: new THREE.Vector3(dados.x, 0, dados.z), yaw: Math.random() * 6, vel: 0, t: Math.random() * 6, passo: 0, ...dados };
  a.pos.y = chao(a.pos.x, a.pos.z);
  a.h.raiz.position.copy(a.pos); cenaRaiz.add(a.h.raiz); G.actores.push(a);
  return a;
}
export function removerPessoa(a) {
  const i = G.actores.indexOf(a); if (i >= 0) G.actores.splice(i, 1);
  if (a.h) liberar(a.h.raiz);
}
export function irPara(a, x, z, vel, dt, parar = 0.4) {
  const dx = x - a.pos.x, dz = z - a.pos.z, d = Math.hypot(dx, dz);
  if (d <= parar) { a.vel = 0; return true; }
  const alvo = Math.atan2(dx, dz);
  a.yaw += clamp(difAng(a.yaw, alvo), -7 * dt, 7 * dt);
  a.vel = Math.min(vel, a.vel + dt * vel * 3, d * 3);
  a.pos.x += Math.sin(a.yaw) * a.vel * dt; a.pos.z += Math.cos(a.yaw) * a.vel * dt;
  empurrar(a.pos, 0.35);
  return false;
}
export function assentar(a, dt, extra = {}) {
  a.pos.y = chao(a.pos.x, a.pos.z, a.pos.y + 0.2);
  a.h.raiz.position.copy(a.pos); a.h.raiz.rotation.y = a.yaw;
  const d = a.pos.distanceToSquared(G.camera.position);
  a.h.raiz.visible = d < 120 * 120;
  if (!a.h.raiz.visible) return;
  const sombra = d < 30 * 30; // sombra só de quem está perto (menos chamadas de desenho)
  if (a.sombra !== sombra) { a.sombra = sombra; a.h.raiz.traverse((o) => { if (o.isMesh) o.castShadow = sombra; }); }
  animar(a.h, { vel: a.vel, vento: 0.1 + G.mundo.tempestade.forca * 0.6, ...extra }, dt);
}

const moradores = [];
function povoarVila() {
  const nomes = [
    ['Tomás', 'ancião', criarTomas(), 0, -9], ['Mira', 'vigia', criarMira(), 9, 14], ['Lia', 'ferreira', criarLia(), 14, -3],
    ['Rui', 'aguadeiro', criarMorador(2, { capacete: null }), -5, 3], ['Sara', 'tecelã', criarMorador(1), -14, -8], ['Beto', 'criança', criarMorador(3, { altura: 1.18 }), 4, 6], ['Nina', 'criança', criarMorador(5, { altura: 1.08 }), 6, 4],
    ...['Ana', 'Bento', 'Célia', 'Dário', 'Eva', 'Fausto'].map((n, i) => [n, 'morador', criarMorador(i + 4), Math.cos(i * 1.1) * 11, Math.sin(i * 1.1) * 11]),
  ];
  nomes.forEach(([nome, funcao, h, dx, dz], i) => {
    const a = criarPessoa({ nome, funcao, h, x: VILA.x + dx, z: VILA.z + dz, morador: true, posto: { x: VILA.x + dx, z: VILA.z + dz }, i });
    if (funcao === 'criança') { const bola = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), new THREE.MeshStandardMaterial({ color: 0xa63d2e })); cenaRaiz.add(bola); a.bola = bola; }
    moradores.push(a);
  });
}
function rotinaMorador(a, dt) {
  const hora = G.s ? G.s.hora * 24 : 17.6;
  const alarme = G.alarme > 0, noite = hora < 6 || hora > 21;
  a.t += dt;
  let extra = {};
  const casaA = casasVila[a.i % casasVila.length];
  let esconder = alarme || (noite && !['vigia', 'aguadeiro'].includes(a.funcao));
  if (a.guia) esconder = false;
  if (esconder) {
    a.h.raiz.visible = true;
    if (Math.hypot(a.pos.x - casaA.dentro.x, a.pos.z - casaA.dentro.z) > 0.6) {
      // entra pela porta
      const viaPorta = Math.hypot(a.pos.x - casaA.porta.x, a.pos.z - casaA.porta.z) > 0.8 && !a.naPorta;
      if (viaPorta) irPara(a, casaA.porta.x, casaA.porta.z, alarme ? 4 : 1.4, dt, 0.7); else { a.naPorta = true; irPara(a, casaA.dentro.x, casaA.dentro.z, 1.6, dt, 0.5); }
    } else a.vel = 0;
    a.travado = (a.travado || 0) + dt; if (a.travado > 12) { a.pos.x = casaA.dentro.x; a.pos.z = casaA.dentro.z; }
  } else {
    if (a.naPorta) { if (irPara(a, casaA.porta.x, casaA.porta.z, 1.4, dt, 0.6)) a.naPorta = false; }
    else if (a.guia) a.guia(a, dt);
    else if (a.funcao === 'criança') {
      const ang = a.t * 0.55 + a.i; irPara(a, VILA.x + Math.cos(ang) * 9 + (a.i % 2) * 2, VILA.z + Math.sin(ang * 1.3) * 8, 3.4, dt, 0.2);
      if (a.bola) { a.bola.position.set(a.pos.x + Math.sin(a.yaw) * 1.1, a.pos.y + 0.16 + Math.abs(Math.sin(a.t * 6)) * 0.25, a.pos.z + Math.cos(a.yaw) * 1.1); a.bola.visible = a.h.raiz.visible; }
    } else if (a.funcao === 'ferreira') { if (irPara(a, VILA.x + 15.5, VILA.z - 1.3, 1.4, dt, 0.3)) { a.yaw = Math.PI; if (!a.h.anim.acao) acao(a.h, 'martelar', 0); if (Math.sin(a.h.anim.acao?.t * 5 || 0) > 0.98 && a.pos.distanceTo(G.camera.position) < 25) som('bloqueio', 0.3); } }
    else if (['ancião', 'aguadeiro', 'vigia'].includes(a.funcao)) { irPara(a, a.posto.x, a.posto.z, 1.3, dt, 0.3); }
    else {
      const almoco = hora > 12 && hora < 13;
      if (!a.alvo || a.t > a.ate) { a.ate = a.t + 9 + Math.random() * 14; const r = almoco ? 4 : 6 + Math.random() * 12, g = Math.random() * 6.28; a.alvo = { x: VILA.x + Math.cos(g) * r, z: VILA.z + Math.sin(g) * r * 0.9 }; }
      irPara(a, a.alvo.x, a.alvo.z, 1.2, dt, 0.5);
      // conversa em dupla
      if (a.vel < 0.1) { const b = moradores.find((o) => o !== a && o.vel < 0.1 && o.pos.distanceTo(a.pos) < 2.4); if (b) { a.yaw += difAng(a.yaw, Math.atan2(b.pos.x - a.pos.x, b.pos.z - a.pos.z)) * dt * 4; if (!a.h.anim.acao && Math.random() < dt) acao(a.h, 'falar', 2 + Math.random() * 2); } if (almoco && !a.h.anim.acao) acao(a.h, 'comer', 2); }
    }
    a.travado = 0;
  }
  assentar(a, dt, extra);
}

/* ---------- vila e base ---------- */
const casasVila = [];
export const caixaEntrega = { x: TOCA.x + 3.4, z: TOCA.z + 3 };
function montarVila() {
  const g = novoGrupo(), V = VILA;
  // chão batido da praça, com borda que se desfaz na areia
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x2 = c.getContext('2d'), grad = x2.createRadialGradient(64, 64, 30, 64, 64, 64); grad.addColorStop(0, '#fff'); grad.addColorStop(1, '#000'); x2.fillStyle = grad; x2.fillRect(0, 0, 128, 128);
  const praca = new THREE.Mesh(new THREE.CircleGeometry(17, 48).rotateX(-Math.PI / 2), revestir(new THREE.MeshStandardMaterial({ color: 0xb08a62, roughness: 1, transparent: true, depthWrite: false, alphaMap: new THREE.CanvasTexture(c) }), 'cascalho', { escala: 0.33, mundo: true }));
  praca.position.set(V.x, altura(V.x, V.z) + 0.05, V.z); praca.receiveShadow = true; g.add(praca);
  const cortinas = [0xb03a2e, 0x2e5a88, 0x3e7a3a, 0xd9a441];
  const lugares = [
    [0, -22, 's', 8, 6, true], [-14, -19, 's', 6, 5], [14, -19, 's', 6, 4.5], [-23, -8, 'l', 5.5, 4.5], [24, 8, 'o', 6, 5], [23, 21, 'o', 5, 4], [-22, 26, 'l', 6, 4.5], [-6, 24, 'n', 5.5, 4], [21, -13, 'o', 5, 4],
  ];
  lugares.forEach(([dx, dz, f, w, d, varanda], i) => casasVila.push(casa(g, V.x + dx, V.z + dz, f, { w, d, varanda, cortina: cortinas[i % 4], parede: i % 3 ? 0xc9b18c : 0xbfa27c })));
  por(g, O.criarPoco(), V.x - 7, V.z + 2, { cols: [{ r: 1.45, h: 0.95 }] });
  por(g, O.criarForja(), V.x + 16, V.z - 3, { cols: [{ x0: -0.8, x1: 0.8, z0: -0.6, z1: 0.6, h: 1.1 }] });
  casa(g, V.x + 8, V.z + 25, 'n', { w: 6, d: 5, parede: 0xb09878, cortina: 0xd9a441 });
  por(g, O.criarCaixa(0x3a3a3c), V.x + 8, V.z + 25.5);
  const torre = por(g, O.criarTorre(12), V.x + 19, V.z + 30, { cols: [{ x0: -1.3, x1: 1.3, z0: -1.3, z1: 1.3, h: 3 }] });
  G.torreSino = torre;
  por(g, O.criarCercado(5, 18), V.x - 27, V.z + 10);
  por(g, O.criarCercado(4.5, 16), V.x + 2, V.z + 38);
  for (let i = 0; i < 6; i++) animais.push(criarAnimal(V.x - 27 + Math.cos(i) * 2.6, V.z + 10 + Math.sin(i * 2) * 2.6, { x: V.x - 27, z: V.z + 10, r: 4.2 }));
  for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283 + 0.5; lanternas.push(por(g, O.criarLanterna(), V.x + Math.cos(a) * 13, V.z + Math.sin(a) * 13)); }
  // toca emprestada: porta na rocha, cama, balde e caixa de entrega
  const L = new THREE.Group();
  const porta = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.2, 1.4), new THREE.MeshStandardMaterial({ color: 0x5e3d22 })); porta.position.set(-0.2, 1.1, 0);
  const vao = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.5, 1.8), new THREE.MeshBasicMaterial({ color: 0x0c0806 })); vao.position.set(-0.3, 1.25, 0); L.add(porta, vao);
  por(g, L, -25.6, TOCA.z);
  por(g, O.criarCama(), TOCA.x + 3.2, TOCA.z - 2.6, { yaw: Math.PI / 2 });
  por(g, O.criarCaixa(0xc98a2e), caixaEntrega.x, caixaEntrega.z, { yaw: Math.PI / 2, cols: [{ x0: -0.35, x1: 0.35, z0: -0.5, z1: 0.5, h: 0.6 }] });
  G.cama = { x: TOCA.x + 4.6, z: TOCA.z - 2.4 };
  // nave quebrada da abertura
  nave = criarArraia(); nave.position.set(NAVE_CAIDA.x, altura(NAVE_CAIDA.x, NAVE_CAIDA.z) - 0.25, NAVE_CAIDA.z); nave.rotation.set(0.1, 2.4, 0.32); g.add(nave);
  G.naveCaida = nave;
}

// Evolução: casa (2), vila (3), fortaleza (4).
export function construirBase() {
  apagar(grupoBase); grupoBase = novoGrupo();
  const g = grupoBase, V = VILA, n = G.s?.base || 1;
  if (n >= 2) {
    casa(g, V.x - 17, V.z + 13, 'l', { w: 6.5, d: 5.5, parede: 0xc9b18c, barro: 0xa67c52, cortina: 0xffb02e, telhadoPano: true });
    const filtro = new THREE.Group();
    filtro.add(new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.4, 14).translate(0, 0.9, 0), new THREE.MeshStandardMaterial({ color: 0x3e9bd6, transparent: true, opacity: 0.6, emissive: 0x103a58 })));
    for (const x of [-0.75, 0.75]) filtro.add(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.9, 8).translate(x, 0.95, 0), new THREE.MeshStandardMaterial({ color: 0x8a8a90, metalness: 0.7, roughness: 0.4 })));
    filtro.add(new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.08, 0.08).translate(0, 1.85, 0), new THREE.MeshStandardMaterial({ color: 0x55565a })));
    por(g, filtro, V.x - 13, V.z + 18, { cols: [{ r: 0.6, h: 1.6 }] });
  }
  const novas = n >= 4 ? [[-34, -24], [34, -24], [34, 2], [-36, 30], [30, 36], [-18, 40]] : n >= 3 ? [[-34, -24], [34, -24], [34, 2]] : [];
  novas.forEach(([dx, dz], i) => casa(g, V.x + dx, V.z + dz, dz < 0 ? 's' : dz > 30 ? 'n' : 'o', { w: 5.5, d: 4.5, cortina: [0x3e7a3a, 0x2e5a88, 0xb03a2e][i % 3], telhadoPano: i % 2 === 0 }));
  if (n >= 3) {
    const res = O.criarPoco(); res.scale.set(2, 1.4, 2); por(g, res, V.x - 14, V.z + 34, { cols: [{ r: 2.8, h: 1.3 }] });
    por(g, O.criarForja(), V.x + 33, V.z + 15);
    for (let i = 0; i < 6; i++) lanternas.push(por(g, O.criarLanterna(), V.x - 20 + i * 8, V.z + 45));
    por(g, O.criarCercado(3.5, 12), V.x + 32, V.z - 12);
  }
  if (n >= 4) {
    const pedra = new THREE.MeshStandardMaterial({ color: 0x9a7c60, roughness: 1, flatShading: true });
    const muro = (x0, x1, z0, z1) => {
      const h = 5, w = x1 - x0, d = z1 - z0, m = new THREE.Mesh(new THREE.BoxGeometry(w, h + 2, d), pedra); m.castShadow = m.receiveShadow = true;
      por(g, m, (x0 + x1) / 2, (z0 + z1) / 2, { y: 3 + (h - 2) / 2, cols: [] });
      g.userData.cols.push(addColisor({ x0, x1, z0, z1, base: 0, topo: 3 + h }));
    };
    muro(V.x - 46, V.x - 4, V.z - 34, V.z - 32); muro(V.x + 4, V.x + 46, V.z - 34, V.z - 32); muro(V.x - 46, V.x + 46, V.z + 50, V.z + 52);
    muro(V.x + 44, V.x + 46, V.z - 32, V.z + 50); muro(V.x - 46, V.x - 44, V.z + 12, V.z + 50);
    for (const x of [-5.5, 5.5]) { por(g, O.criarTorre(10), V.x + x * 1.25, V.z - 33, {}); bandeiras.push(por(g, O.criarBandeira(), V.x + x * 2.4, V.z - 33, { y: 8 })); }
    const portao = new THREE.Mesh(new THREE.BoxGeometry(3.8, 5, 0.3), new THREE.MeshStandardMaterial({ color: 0x5e3d22, metalness: 0.2 })); por(g, portao, V.x - 4, V.z - 36.5, { y: 5.5, yaw: Math.PI / 2 });
    for (const x of [30, 40]) { const t = O.criarTenda(0x8a6a45); t.scale.set(2.4, 1.6, 2.4); por(g, t, V.x + x, V.z + 40); }
  }
  // moradores novos chegam conforme a base evolui
  const quer = [0, 0, 3, 10, 18][n];
  G.moradoresBase = G.moradoresBase || [];
  while (G.moradoresBase.length < quer) {
    const i = G.moradoresBase.length, ang = i * 0.9;
    const a = criarPessoa({ nome: 'Recém-chegado', funcao: 'morador', h: criarMorador(i + 9), x: V.x + Math.cos(ang) * 10, z: V.z + Math.sin(ang) * 10, morador: true, posto: { x: V.x, z: V.z }, i: i + 2 });
    moradores.push(a); G.moradoresBase.push(a);
  }
  while (G.moradoresBase.length > quer) { const a = G.moradoresBase.pop(); moradores.splice(moradores.indexOf(a), 1); removerPessoa(a); }
}
export function evoluirBase() {
  const s = G.s, n = s.base + 1;
  if (n > 4) return;
  if (G.obra) return G.avisar('A obra já está em andamento', '🔨');
  if (s.guardado < CUSTO_BASE[n]) return G.avisar(`Faltam ${CUSTO_BASE[n] - s.guardado} Âmbar guardado para ${NOME_BASE[n]}`, '🔨');
  s.guardado -= CUSTO_BASE[n]; G.hudSujo = true;
  const andaimes = novoGrupo();
  for (const [x, z] of [[-17, 13], [-14, 30], [30, -10]]) {
    const t = O.criarTorre(5); t.children[0] && por(andaimes, t, VILA.x + x, VILA.z + z);
  }
  G.obra = { t: 20, nivel: n, andaimes };
  G.avisar('Os moradores começaram a obra (20 s)', '🔨'); som('clique');
}

/* ---------- acampamentos ---------- */
const BANNER = { ally: 0xffb02e, enemy: 0x4a6a8a };
function construirCampo(c, inimigo) {
  const g = novoGrupo(); g.userData.campo = c;
  const r = rng(Math.round(c.x * 7 + c.z));
  if (inimigo) {
    const n = c.tipo === 'grande' ? 6 : c.tipo === 'medio' ? 4 : 3;
    for (let i = 0; i < n; i++) por(g, O.criarTenda(0xd8d2c4, 0x4a6a8a), c.x - 12 + (i % 3) * 7, c.z - 10 - Math.floor(i / 3) * 6, { cols: [{ r: 1.3, h: 1.8 }] });
    for (let i = 0; i < 5; i++) por(g, O.criarCaixa(0xd8c4a0), c.x + 12 + (i % 2), c.z - 6 + i * 1.1, { cols: [{ r: 0.5, h: 0.6 }] });
    g.userData.jaula = por(g, O.criarJaula(), c.x - 12, c.z + 9, { cols: [{ x0: -1.5, x1: 1.5, z0: -1.5, z1: 1.5, h: 2.4 }] });
    g.userData.holofote = por(g, O.criarHolofote(), c.x + 2, c.z - 16, { cols: [{ r: 0.25, h: 6 }] });
    g.userData.bandeira = por(g, O.criarBandeira(BANNER.enemy, true), c.x - 2, c.z + 2, { cols: [{ r: 0.15, h: 6 }] });
    g.userData.presos = [];
    for (let i = 0; i < c.presos; i++) {
      if (G.s?.presosSoltos[c.id]) break;
      const h = criarMorador(i + Math.round(c.x), {});
      const a = criarPessoa({ nome: 'Prisioneiro', h, x: c.x - 12 - 0.7 + i * 0.7, z: c.z + 9, preso: true, campo: c.id });
      acao(h, 'sentar', 0); g.userData.presos.push(a);
    }
  } else {
    const n = c.tendas || 4;
    for (let i = 0; i < n; i++) { const a = (i / n) * 6.283; por(g, O.criarTenda(0xc4a878), c.x + Math.cos(a) * 11, c.z + Math.sin(a) * 11, { yaw: -a - Math.PI / 2, cols: [{ r: 1.3, h: 1.8 }] }); }
    por(g, O.criarFogueira(), c.x, c.z);
    g.userData.caixa = por(g, O.criarCaixa(0x8a5a3c), c.x + 5, c.z + 3, { cols: [{ r: 0.55, h: 0.6 }] });
    for (const x of [-1.6, 1.6]) { const v = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.8, 6).translate(0, 0.9, 0), new THREE.MeshStandardMaterial({ color: 0x4a3524 })); por(g, v, c.x - 6 + x, c.z + 4); }
    for (let i = 0; i < 4; i++) { const pano = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.8), new THREE.MeshStandardMaterial({ color: [0xa63d2e, 0x2e6e6a, 0xc9862b, 0x5b4a7a][i], side: THREE.DoubleSide })); por(g, pano, c.x - 7.2 + i * 0.8, c.z + 4, { y: altura(c.x, c.z) + 1.3 }); }
    bandeiras.push(por(g, O.criarBandeira(), c.x - 3, c.z - 3, { cols: [{ r: 0.15, h: 6 }] }));
    const pessoas = Math.min(5, c.pessoas || 4);
    for (let i = 0; i < pessoas; i++) {
      const h = criarMorador(i + Math.round(c.z), {}); const ang = i * 1.3 + r();
      const a = criarPessoa({ nome: i ? 'Povo de ' + c.nome : 'Chefe de ' + c.nome, h, x: c.x + Math.cos(ang) * 3, z: c.z + Math.sin(ang) * 3, doCampo: c.id, chefe: i === 0 });
      a.yaw = Math.atan2(c.x - a.pos.x, c.z - a.pos.z); if (i % 2) acao(h, 'sentar', 0); g.userData.cols.length; (g.userData.gente ||= []).push(a);
    }
    for (let i = 0; i < 2; i++) animais.push(criarAnimal(c.x + 14 + i, c.z - 8, { x: c.x + 15, z: c.z - 8, r: 6 }, g));
  }
  campos[c.id] = { g, c, inimigo };
}
function apagarCampo(id) {
  const k = campos[id]; if (!k) return;
  for (const a of [...(k.g.userData.presos || []), ...(k.g.userData.gente || [])]) removerPessoa(a);
  for (let i = animais.length - 1; i >= 0; i--) if (animais[i].dono === k.g) animais.splice(i, 1);
  apagar(k.g); delete campos[id];
}
export function montarCampos() {
  for (const id of Object.keys(campos)) apagarCampo(id);
  for (const c of CAMPOS_ALIADOS) construirCampo(c, false);
  for (const c of CAMPOS_INIMIGOS) {
    if (conquistado(c.id)) construirCampo({ ...c, tendas: 4, pessoas: 5 }, false); else construirCampo(c, true);
  }
}
export function conquistar(c) {
  G.s.conquistados.push(c.id);
  G.s.reputacao = Math.min(100, G.s.reputacao + 12); G.s.medo = Math.min(100, G.s.medo + 8);
  const g = campos[c.id].g, velha = g.userData.bandeira;
  G.avisar(`${c.nome} libertado! Reputação +12 · Medo do Consórcio +8`, '🚩'); som('sino');
  const nova = O.criarBandeira(); nova.position.copy(velha.position); nova.userData.pano.position.y = 0.5; g.add(nova);
  G.subindo = { velha, nova, t: 0, c };
  darAmbar(20); largar('ambar', 25, c.x + 8, c.z - 2); largar('pecas', 2, c.x + 9, c.z - 1);
  gravarSave();
}

export function acampamento() {
  const s = G.s, J = G.jogador;
  if (J.ocupado > 0 || J.montado || J.morto) return;
  if (G.obraAcamp) return;
  if (s.acamp) {
    if (Math.hypot(s.acamp.x - J.pos.x, s.acamp.z - J.pos.z) > 8) return G.avisar('Chegue perto do acampamento para desmontar', '⛺');
    J.ocupado = 2; acao(J.h, 'fincar', 2); G.obraAcamp = { t: 2, desmonta: true };
  } else {
    const x = J.pos.x + Math.sin(J.yaw) * 3, z = J.pos.z + Math.cos(J.yaw) * 3;
    if (!areiaPlana(x, z) && !G.imortal) return G.avisar('Precisa de areia plana', '⛺');
    J.ocupado = 3; acao(J.h, 'fincar', 3); G.obraAcamp = { t: 3, x, z };
  }
}
function construirAcamp() {
  apagar(grupoAcamp); grupoAcamp = null;
  const a = G.s?.acamp; if (!a) return;
  grupoAcamp = novoGrupo();
  por(grupoAcamp, O.criarTenda(0xc4a878, 0xffb02e), a.x, a.z, { cols: [{ r: 1.2, h: 1.8 }] });
  grupoAcamp.userData.fogo = por(grupoAcamp, O.criarFogueira(), a.x + 2.8, a.z + 1.4);
  por(grupoAcamp, O.criarCaixa(), a.x - 2.4, a.z + 1.2, { cols: [{ r: 0.5, h: 0.6 }] });
}

export function dormir() {
  const s = G.s;
  G.escurecer?.(() => {
    const antes = s.hora;
    s.hora = 6.1 / 24; if (antes > s.hora) s.dia++;
    s.vida = 100; s.agua = Math.max(5, s.agua - 15); G.aoAmanhecer?.();
    G.avisar('Você dormiu até o amanhecer', '🌅'); gravarSave();
    if (s.acamp && Math.hypot(s.acamp.x - G.jogador.pos.x, s.acamp.z - G.jogador.pos.z) < 8 && Math.random() < 0.15) G.atacarAcamp?.();
  });
}

/* ---------- loja e comércio ---------- */
export const desconto = () => (G.s.reputacao >= 60 ? 0.8 : 1) * (G.s.flags.descontoAte > G.s.dia ? 0.7 : 1);
export const precoDe = (id) => Math.ceil(ITENS[id].preco * desconto());
export function comprar(id, fabricar) {
  const s = G.s, it = ITENS[id], preco = precoDe(id);
  if (it.passivo && tem(id)) return 'Você já tem.';
  if (fabricar && (s.itens.pecas || 0) < (it.pecas || 0)) return `Faltam peças (${it.pecas}).`;
  if (!pagar(preco)) return 'Âmbar insuficiente.';
  if (fabricar && it.pecas) tirar('pecas', it.pecas);
  dar(id); som('pegar');
  if (id === 'arraia' || id === 'cargueiro') { G.entregarNave?.(id); }
  G.aoComprar?.(id);
  return '';
}
export function vender(id) {
  if (!ITENS[id].preco && id !== 'suja') return false;
  if (!tirar(id)) return false;
  G.s.guardado += Math.floor(ITENS[id].preco / 2); G.s.hotbar = G.s.hotbar.map((x) => (x === id && !tem(id) ? null : x)); G.hudSujo = true; G.vestir?.(); som('cristal'); return true;
}

/* ---------- filtro ---------- */
function usarFiltro() {
  if (!G.s.itens.suja) return G.avisar('Você não tem água não tratada', '💧');
  if (G.filtrando) return G.avisar('O filtro está trabalhando', '💧');
  tirar('suja'); G.filtrando = 10; G.avisar('Filtrando… 10 s', '💧');
}

/* ---------- animais ---------- */
function criarAnimal(x, z, cerca, dono) {
  const m = O.criarCabra(); m.position.set(x, altura(x, z), z); (dono || cenaRaiz).add(m);
  return { m, cerca, x, z, t: Math.random() * 9, alvo: null, dono, tipo: 'cabra' };
}
function atualizarAnimais(dt) {
  const J = G.jogador;
  for (const a of animais) {
    if (a.m.position.distanceToSquared(G.camera.position) > 130 ** 2) continue;
    a.t -= dt;
    const fx = a.m.position.x - J.pos.x, fz = a.m.position.z - J.pos.z, dj = Math.hypot(fx, fz);
    const foge = dj < 6 && J.velocidade > 4.5;
    if (foge) { a.alvo = { x: a.m.position.x + (fx / dj) * 4, z: a.m.position.z + (fz / dj) * 4 }; if (a.tipo === 'cabra' && Math.random() < dt * 2) som('bale'); }
    else if (a.t <= 0) { a.t = 3 + Math.random() * 7; const g = Math.random() * 6.28; a.alvo = Math.random() < 0.6 ? { x: a.cerca.x + Math.cos(g) * a.cerca.r * Math.random(), z: a.cerca.z + Math.sin(g) * a.cerca.r * Math.random() } : null; if (a.tipo === 'cabra' && dj < 20 && Math.random() < 0.15) som('bale'); }
    let anda = 0;
    if (a.alvo) {
      let dx = a.alvo.x - a.m.position.x, dz = a.alvo.z - a.m.position.z; const d = Math.hypot(dx, dz);
      if (d > 0.3) { anda = foge ? 3.5 : 0.7; a.m.position.x += (dx / d) * anda * dt; a.m.position.z += (dz / d) * anda * dt; a.m.rotation.y += difAng(a.m.rotation.y, Math.atan2(dx, dz)) * Math.min(1, dt * 5); }
      const cx = a.m.position.x - a.cerca.x, cz = a.m.position.z - a.cerca.z, dc = Math.hypot(cx, cz);
      if (dc > a.cerca.r) { a.m.position.x = a.cerca.x + (cx / dc) * a.cerca.r; a.m.position.z = a.cerca.z + (cz / dc) * a.cerca.r; }
    }
    a.m.position.y = altura(a.m.position.x, a.m.position.z);
    a.fase = (a.fase || 0) + anda * dt * 7;
    a.m.userData.pernas?.forEach((q, i) => { q.rotation.x = Math.sin(a.fase + (i % 3 ? Math.PI : 0)) * 0.5 * Math.min(1, anda); });
  }
  for (const p of passaros) { p.a += dt * p.v; p.m.position.set(p.x + Math.cos(p.a) * p.r, p.y + Math.sin(p.a * 3) * 2, p.z + Math.sin(p.a) * p.r); p.m.rotation.y = -p.a; p.asas.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * Math.sin(p.a * 40) * 0.5; }); }
}
function criarVidaSelvagem() {
  const r = rng(9);
  for (let i = 0; i < 26; i++) {
    const x = VILA.x + (r() - 0.5) * 420, z = VILA.z - r() * 320 + 100; const m = O.criarLagarto(); m.position.set(x, altura(x, z), z); cenaRaiz.add(m);
    animais.push({ m, cerca: { x, z, r: 8 }, t: r() * 5, tipo: 'lagarto' });
  }
  const mat = new THREE.MeshBasicMaterial({ color: 0x2a1c14, side: THREE.DoubleSide });
  for (let i = 0; i < 10; i++) {
    const m = new THREE.Group(), asas = [-1, 1].map((s) => { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.25).translate(s * 0.55, 0, 0).rotateX(-Math.PI / 2), mat); m.add(w); return w; });
    cenaRaiz.add(m); passaros.push({ m, asas, a: r() * 6, v: 0.12 + r() * 0.1, r: 30 + r() * 50, x: (r() - 0.5) * 700, y: 38 + r() * 30, z: (r() - 0.5) * 700 });
  }
}

export function criarBase(scene) {
  cenaRaiz = scene;
  montarVila(); povoarVila(); criarVidaSelvagem();
}
export function aplicarBase() {
  construirBase(); montarCampos(); construirAcamp();
  if (G.naveCaida) G.naveCaida.visible = !!G.s.naveAvariada;
}

export function atualizarBase(dt) {
  const s = G.s, t = G.t, noite = G.mundo.noite;
  for (const a of moradores) rotinaMorador(a, dt);
  for (const f of fogueiras) {
    f.userData.chamas.forEach((m, i) => { m.scale.set(1 + Math.sin(t * 9 + i * 2) * 0.1, 1 + Math.sin(t * 13 + i) * 0.22 + Math.sin(t * 31) * 0.06, 1); m.rotation.y += dt * (2 + i); });
    if (f.position.distanceToSquared(G.camera.position) < 60 ** 2 && Math.random() < dt * 3) poeira(f.position.clone().setY(f.position.y + 0.9), { n: 1, cor: 0x6a625a, tam: 0.35, sobe: 0.8, grav: 0.1, vida: 2.5, alfa: 0.35 });
  }
  for (const l of lanternas) if (l.parent) l.children.forEach((m) => { if (m.material.toneMapped === false) m.visible = noite > 0.25; });
  for (const b of bandeiras) if (b.parent) { b.userData.pano.rotation.y = Math.sin(t * 2.4 + b.position.x) * 0.22 + 0.2; b.userData.pano.scale.x = 0.95 + Math.sin(t * 5) * 0.05; }
  for (const k of Object.values(campos)) {
    const h = k.g.userData.holofote; if (h) { h.userData.cab.rotation.y = Math.sin(t * 0.5 + k.c.x) * 1.6; h.userData.feixe.visible = noite > 0.4; }
  }
  atualizarAnimais(dt);
  G.alarme = (G.alarme || 0) - dt;
  if (!s) return;
  if (G.subindo) {
    const u = G.subindo; u.t += dt; u.velha.userData.pano.position.y = Math.max(0.5, 6.4 - u.t * 2.5); u.nova.userData.pano.position.y = Math.min(6.4, 0.5 + Math.max(0, u.t - 2.4) * 2.5); u.nova.visible = u.t > 2.4; u.velha.visible = u.t < 2.4;
    if (u.t > 5.5) { const c = u.c; G.subindo = null; apagarCampo(c.id); construirCampo({ ...c, tendas: 4, pessoas: 5 }, false); G.aoConquistar?.(c); }
  }
  if (G.obra) {
    G.obra.t -= dt;
    if (Math.random() < dt * 8) poeira(new THREE.Vector3(VILA.x - 17 + Math.random() * 6, altura(VILA.x, VILA.z) + 0.5, VILA.z + 13 + Math.random() * 6), { n: 2, tam: 0.6 });
    if (Math.random() < dt * 2) som('rocha', 0.6);
    if (G.obra.t <= 0) { s.base = G.obra.nivel; apagar(G.obra.andaimes); G.obra = null; construirBase(); som('sino'); G.avisar('Base evoluiu: ' + NOME_BASE[s.base], '🏠'); G.aoEvoluir?.(); gravarSave(); }
  }
  if (G.obraAcamp) {
    const o = G.obraAcamp; o.t -= dt;
    if (o.t <= 0) {
      G.obraAcamp = null;
      if (o.desmonta) { if (s.acamp.ambar) darAmbar(s.acamp.ambar); s.guardado += 0; s.acamp = null; } else s.acamp = { x: o.x, z: o.z, ambar: 0 };
      construirAcamp(); som('rocha');
    }
  }
  if (G.filtrando > 0) { G.filtrando -= dt; if (G.filtrando <= 0) { s.cantil = Math.min(cargasMax(), s.cantil + 1); G.hudSujo = true; som('gole'); G.avisar('Água tratada: +1 carga no cantil', '💧'); } }
  if (apertou('acampar')) acampamento();
}

/* ---------- interações ---------- */
export function provedoresBase() {
  const perto = (p, x, z, r) => { const d = Math.hypot(x - p.x, z - p.z); return d < r ? d : null; };
  G.provedores.push(
    (p) => {
      let m = null;
      for (const a of G.actores) {
        if (a.preso || a.inimigo || a.oculto) continue;
        const d = perto(p, a.pos.x, a.pos.z, 2.2); if (d == null || (m && d > m.d)) continue;
        if (a.morador && a.nome !== 'Recém-chegado') m = { d, prio: 1, texto: 'E — Falar com ' + a.nome, agir: () => G.conversar(a) };
        else if (a.chefe) m = { d, prio: 1, texto: 'E — Falar com ' + a.nome, agir: () => G.conversarCampo(G.campoPorId(a.doCampo), a) };
      }
      return m;
    },
    (p) => { const d = perto(p, caixaEntrega.x, caixaEntrega.z, 2); return d == null ? null : { d, prio: 2, texto: 'E — Entregar Âmbar / base', agir: menuBase }; },
    (p) => { const d = perto(p, G.cama.x - 1.4, G.cama.z - 0.2, 2); return d == null ? null : { d, texto: 'E — Dormir até o amanhecer', agir: dormir }; },
    (p) => { const d = perto(p, VILA.x - 7, VILA.z + 2, 2.8); return d == null ? null : { d, texto: 'E — Encher o cantil (5 Âmbar)', agir: () => { if (G.s.cantil >= cargasMax()) return G.avisar('O cantil já está cheio', '💧'); if (!pagar(5 * (cargasMax() - G.s.cantil))) return G.ui.dialogo('Rui', 'Sem Âmbar? Então ajude a puxar o balde.', [{ t: 'Trabalhar (1 carga)', f: () => { G.s.cantil++; G.jogador.ocupado = 3; acao(G.jogador.h, 'fincar', 3); G.hudSujo = true; } }, { t: 'Depois' }]); encherCantil(); } }; },
    (p) => { if (G.s.base < 2) return null; const d = perto(p, VILA.x - 13, VILA.z + 18, 2.4); return d == null ? null : { d, texto: G.s.itens.suja ? 'E — Filtrar água não tratada' : 'E — Encher o cantil no filtro (grátis)', agir: () => (G.s.itens.suja ? usarFiltro() : encherCantil()) }; },
    (p) => { const d = perto(p, VILA.x + 16, VILA.z - 1.5, 2.6); return d == null ? null : { d, prio: -0.5, texto: 'E — Loja e oficina', agir: () => G.ui.loja(G.s.base >= 3 || G.s.cap >= 3) }; },
    (p) => { if (!G.s.naveAvariada) return null; const d = perto(p, NAVE_CAIDA.x, NAVE_CAIDA.z, 4.5); return d == null ? null : { d, texto: G.s.cap >= 6 ? 'E — Consertar a Arraia (de graça)' : 'E — Examinar a nave quebrada', agir: () => { if (G.s.cap >= 6) { G.s.naveAvariada = false; nave.visible = false; dar('arraia'); G.entregarNave('arraia', { x: NAVE_CAIDA.x, z: NAVE_CAIDA.z }); G.avisar('Arraia consertada! E para pilotar', '✈'); } else if (!G.s.flags.pecasNave) { G.s.flags.pecasNave = 1; dar('pecas', 3); G.avisar('Você tirou 3 peças da nave', '⚙'); } else G.avisar('Só dá para consertar mais tarde (capítulo 6)', '✈'); } }; },
    (p) => {
      const a = G.s.acamp; if (!a) return null; const d = perto(p, a.x, a.z, 3.6); if (d == null) return null;
      return { d, texto: 'E — Acampamento (dormir, guardar)', agir: () => G.ui.dialogo('Acampamento', `Âmbar na caixa: ${a.ambar}. Aperte B para desmontar.`, [
        { t: 'Dormir', f: dormir }, { t: 'Guardar Âmbar na caixa', f: () => { a.ambar += G.s.ambar; G.s.ambar = 0; G.hudSujo = true; } }, { t: 'Retirar Âmbar', f: () => { a.ambar -= darAmbar(a.ambar, true); } }, { t: 'Fechar' }]) };
    },
    (p) => {
      for (const k of Object.values(campos)) {
        if (k.inimigo) {
          const j = k.g.userData.jaula, d = perto(p, j.position.x, j.position.z, 3);
          if (d != null && k.g.userData.presos.some((a) => a.preso)) return { d, dur: 3, prio: 1, texto: 'Segure E para libertar os prisioneiros', agir: () => soltarPresos(k) };
        } else if (k.g.userData.caixa) {
          const b = k.g.userData.caixa, d = perto(p, b.position.x, b.position.z, 2);
          if (d != null) return { d, texto: 'E — Abrir baú do acampamento', agir: () => bau(k.c.id) };
        }
      }
      return null;
    },
  );
}
function soltarPresos(k) {
  for (const a of k.g.userData.presos) {
    a.preso = false; a.h.anim.acao = null; acao(a.h, 'falar', 3); a.pos.x += 2.6; a.liberto = true;
    G.recrutar?.({ gratis: true, de: a });
  }
  G.s.presosSoltos[k.c.id] = 1; G.avisar('Prisioneiros libertos! Eles seguem com você.', '🔓'); som('sino');
  G.aoLibertar?.(k.c);
}
function bau(id) {
  const s = G.s, chave = 'bau_' + id + '_' + s.dia;
  if (s.flags[chave]) return G.avisar('O baú está vazio hoje', '📦');
  s.flags[chave] = 1;
  G.ui.dialogo('Baú do acampamento', 'Água e comida para quem precisa.', [{ t: 'Pegar tudo', f: () => { dar('tamaras', 2); dar('racao', 1); s.cantil = cargasMax(); G.hudSujo = true; som('pegar'); } }, { t: 'Fechar', f: () => { delete s.flags[chave]; } }]);
}
export function menuBase() {
  const s = G.s, prox = s.base + 1;
  entregar();
  G.ui.dialogo('Sua base — ' + NOME_BASE[s.base], `Âmbar guardado: ${s.guardado}.` + (prox <= 4 ? ` Próximo nível: ${NOME_BASE[prox]} (${CUSTO_BASE[prox]} Âmbar).` : ' A base está completa.'), [
    ...(prox <= 4 ? [{ t: `Evoluir para ${NOME_BASE[prox]}`, f: evoluirBase }] : []), { t: 'Fechar' },
  ]);
}
export { criarCargueiro, naSombra, teleportar, NOMES_ALIADOS, LOJA, criarAliado };
