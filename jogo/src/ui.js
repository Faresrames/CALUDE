// HUD, avisos, diálogos, inventário, mapa, loja, tributo, derrota e vitória.
import { G, tecla } from './estado.js';
import { ITENS, LOJA, VILA, FORTE, CAMPOS_ALIADOS, CAMPOS_INIMIGOS, DICAS, NOME_BASE } from './dados.js';
import { altura, naRocha, areaAberta, faltaArea } from './mundo.js';
import { depositos, unidades, coletorasInimigas, largar } from './ambar.js';
import { tem, capacidade, cargasMax, selecionado, tirar } from './inventario.js';
import { beber, comer } from './sobrevivencia.js';
import { comprar, vender, precoDe } from './base.js';
import { objetivoAtual, secundarios } from './historia.js';
import { capturar, soltar, apertou } from './entrada.js';
import { vestir } from './personagem.js';
import { som } from './som.js';
import * as THREE from 'three';

const $ = (id) => document.getElementById(id);
export const el = (tag, attrs = {}, ...filhos) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) { if (k.startsWith('on')) e[k] = v; else if (k === 'html') e.innerHTML = v; else if (v != null && v !== false) e.setAttribute(k, v); }
  for (const f of filhos.flat()) if (f != null && f !== false) e.append(f);
  return e;
};
export const botao = (texto, f, extra = {}) => el('button', { ...extra, onclick: (ev) => { som('clique'); f?.(ev); }, onmouseenter: () => som('botao') }, texto);

/* ---------- ícones desenhados ---------- */
const cacheIcone = {};
export function icone(id) {
  if (cacheIcone[id]) return cacheIcone[id];
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  x.lineCap = x.lineJoin = 'round';
  const poli = (pts, cor, fecha = true) => { x.fillStyle = cor; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); if (fecha) x.closePath(); x.fill(); };
  const linha = (pts, cor, w = 5) => { x.strokeStyle = cor; x.lineWidth = w; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); };
  const circ = (a, b, r, cor) => { x.fillStyle = cor; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); };
  const desenhos = {
    lamina: () => { poli([[44, 8], [54, 12], [30, 44], [22, 38]], '#d8dde4'); linha([[16, 36], [32, 48]], '#ffb02e', 6); linha([[22, 46], [12, 58]], '#6b4f35', 8); },
    lamina2: () => { desenhos.lamina(); linha([[46, 14], [28, 40]], '#3e9bd6', 3); },
    lanca: () => { linha([[10, 56], [48, 16]], '#8a6a45'); poli([[46, 10], [58, 6], [54, 20]], '#d8dde4'); },
    cantil: () => { circ(32, 38, 18, '#8a6a45'); x.fillStyle = '#c9ced6'; x.fillRect(26, 10, 12, 12); circ(32, 38, 7, '#3e9bd6'); },
    cantilG: () => { desenhos.cantil(); linha([[12, 24], [12, 52]], '#ffb02e', 4); },
    tambor: () => { x.fillStyle = '#8a5a3c'; x.fillRect(18, 22, 28, 34); circ(32, 22, 14, '#e8d2a6'); linha([[40, 10], [56, 28]], '#55565a', 5); },
    cabo: () => { linha([[10, 50], [40, 22]], '#55565a', 10); poli([[40, 8], [58, 6], [52, 24]], '#c9ced6'); linha([[20, 40], [28, 56], [44, 52]], '#ffb02e', 3); },
    cabo2: () => { desenhos.cabo(); linha([[18, 58], [48, 30]], '#55565a', 6); },
    botas: () => { poli([[18, 10], [34, 10], [34, 38], [52, 46], [52, 56], [18, 56]], '#6b4f35'); [26, 36, 46].forEach((a) => linha([[a, 56], [a + 6, 62]], '#c9ced6', 3)); },
    escudo: () => { poli([[32, 6], [54, 16], [50, 42], [32, 58], [14, 42], [10, 16]], '#ffb02e'); poli([[32, 16], [44, 22], [42, 38], [32, 46], [22, 38], [20, 22]], '#7a5008'); },
    traje1: () => { poli([[20, 10], [44, 10], [56, 24], [46, 30], [46, 56], [18, 56], [18, 30], [8, 24]], '#55565a'); linha([[32, 16], [32, 50]], '#3e9bd6', 3); },
    traje2: () => { desenhos.traje1(); circ(32, 28, 7, '#ffb02e'); },
    mochilaG: () => { x.fillStyle = '#7a5c3e'; x.fillRect(16, 18, 32, 38); x.fillStyle = '#8a6a45'; x.fillRect(12, 10, 40, 12); x.fillStyle = '#ffb02e'; x.fillRect(27, 34, 10, 8); },
    coletora: () => { x.fillStyle = '#c98a2e'; x.fillRect(10, 26, 40, 24); circ(18, 52, 7, '#3a3a3c'); circ(42, 52, 7, '#3a3a3c'); x.fillStyle = '#ffb02e'; x.fillRect(38, 12, 10, 14); linha([[50, 40], [60, 52]], '#c9ced6'); },
    arraia: () => { poli([[32, 10], [60, 42], [40, 38], [32, 54], [24, 38], [4, 42]], '#b8956a'); circ(32, 30, 6, '#3e9bd6'); },
    cargueiro: () => { x.fillStyle = '#8a6a45'; x.fillRect(16, 22, 32, 24); [[10, 16], [54, 16], [10, 52], [54, 52]].forEach(([a, b]) => circ(a, b, 9, '#55565a')); },
    tamaras: () => { [[24, 36], [40, 32], [34, 48]].forEach(([a, b]) => { circ(a, b, 11, '#7a3e22'); circ(a - 3, b - 4, 3, '#c9862b'); }); linha([[30, 26], [36, 8]], '#3e7a3a', 4); },
    racao: () => { x.fillStyle = '#c9a870'; x.fillRect(14, 20, 36, 30); linha([[14, 32], [50, 32]], '#7a5c3e', 3); linha([[14, 42], [50, 42]], '#7a5c3e', 3); },
    suja: () => { poli([[32, 8], [48, 36], [46, 50], [32, 58], [18, 50], [16, 36]], '#7a8a5a'); circ(28, 42, 4, '#4a5a30'); circ(38, 48, 3, '#4a5a30'); },
    pecas: () => { circ(32, 32, 18, '#9aa0a8'); for (let i = 0; i < 8; i++) { const a = i * 0.785; linha([[32 + Math.cos(a) * 16, 32 + Math.sin(a) * 16], [32 + Math.cos(a) * 24, 32 + Math.sin(a) * 24]], '#9aa0a8', 7); } circ(32, 32, 7, '#3a3a3c'); },
    ambar: () => { poli([[32, 6], [50, 24], [44, 52], [20, 52], [14, 24]], '#ffb02e'); poli([[32, 6], [38, 26], [20, 52], [14, 24]], '#ffd27a'); },
  };
  (desenhos[id] || desenhos.pecas)();
  return (cacheIcone[id] = c.toDataURL());
}

/* ---------- montagem do HUD ---------- */
let R; // referências
export function criarUI() {
  const hud = $('hud');
  hud.innerHTML = `
  <div id="vinheta"></div><div id="embaca"></div><div id="dano"></div>
  <div id="barras">
    <div class="lin"><span id="termo">🌡</span><div class="barra agua"><i id="bAgua"></i><b id="tAgua"></b></div></div>
    <div class="lin"><span>✚</span><div class="barra vida"><u id="bFantasma"></u><i id="bVida"></i><b id="tVida"></b></div></div>
    <div id="gotas"></div>
  </div>
  <div id="bolsa"><div>🎒 <b id="tBolsa"></b></div><div>⌂ <b id="tGuardado"></b></div><div id="tItem"></div></div>
  <div id="baixo">
    <div id="nomeItem"></div>
    <div id="escudoB"><i></i></div><div id="folego"><i></i></div>
    <div id="hotbar"></div>
    <div id="barulho"><span id="orelha">👂</span><div class="med"><i></i></div><span id="pedra">🪨</span></div>
    <div id="vindo">ELE ESTÁ VINDO</div>
  </div>
  <div id="topo"><div id="bussola"></div><div id="objetivo"></div><div id="alvoVida"><span></span><div><i></i></div></div></div>
  <div id="relogio"><div id="tHora"></div><div id="tFps"></div></div>
  <div id="seta"><b>➤</b><span></span></div>
  <div id="mira"></div>
  <div id="prompt"><span></span><div><i></i></div></div>
  <div id="avisos"></div><div id="flutua"></div><div id="dica"></div><div id="legenda"></div>
  <div id="anel"><i></i><b></b></div>
  <div id="equilibrio"><span>Equilíbrio — A / D</span><div class="trilho"><i></i></div><div class="sobe"><i></i></div></div>
  <div id="barrasInimigos"></div>
  <div id="fala"></div>`;
  for (let i = 0; i < 8; i++) $('hotbar').append(el('div', { class: 'slot' }, el('small', {}, String(i + 1)), el('img'), el('em')));
  R = { avisos: $('avisos'), fila: [], fantasma: 100, fantasmaT: 0, v: new THREE.Vector3() };
  Object.assign(G.ui, {
    livre: () => G.modo === 'jogo' && !G.ui.aberta && !G.cena && !G.pausado,
    dialogo, loja, tributo, derrota, vitoria, fecharTudo, anel, equilibrio, legendaCena, titulo,
  });
  G.avisar = avisar; G.legenda = legenda; G.dica = dica; G.flashDano = flashDano; G.flutuar = flutuar; G.escurecer = escurecer;
  G.mostrarNome = () => { R.nomeT = 1.5; };
}
export function avisar(texto, ic = '◆') {
  if (!R || G.modo !== 'jogo') return;
  if ([...R.avisos.children].some((c) => c.dataset.t === texto)) return;
  const d = el('div', { 'data-t': texto }, el('span', {}, ic), texto);
  R.avisos.append(d); while (R.avisos.children.length > 4) R.avisos.firstChild.remove();
  setTimeout(() => d.remove(), 4000);
}
function legenda(t) {
  if (!G.cfg.legendas || G.modo !== 'jogo') return;
  const l = $('legenda'); l.textContent = t; l.className = 'on ' + G.cfg.tamLegenda;
  clearTimeout(R.tLeg); R.tLeg = setTimeout(() => { l.className = ''; }, 3000);
}
function dica(k) {
  if (!G.cfg.dicas || !G.s || G.s.dicas[k] || !DICAS[k]) return;
  if ($('dica').className === 'on') return;
  G.s.dicas[k] = 1;
  const [t, txt] = DICAS[k];
  $('dica').innerHTML = `<kbd>${t}</kbd> ${txt}`; $('dica').className = 'on';
  setTimeout(() => { $('dica').className = ''; }, 6000);
}
function flashDano(ang) {
  if (!G.cfg.clarao) return;
  const d = $('dano'); d.style.background = `linear-gradient(${180 - (ang * 180) / Math.PI}deg, transparent 55%, rgba(198,40,30,.75))`;
  d.style.opacity = 1; setTimeout(() => { d.style.opacity = 0; }, 180);
}
function flutuar(txt) { const d = el('div', {}, txt); $('flutua').append(d); setTimeout(() => d.remove(), 1200); }
function escurecer(fn) {
  const f = $('preto'); f.classList.add('on'); const antes = G.pausado; G.pausado = true;
  setTimeout(() => { fn?.(); G.pausado = antes; setTimeout(() => f.classList.remove('on'), 400); }, 700);
}
function titulo(on) { $('tituloCena').classList.toggle('on', !!on); }
function legendaCena(t, pulo = 0) {
  const c = $('cena');
  if (t === null) { c.classList.remove('on'); titulo(false); return; }
  c.classList.add('on'); c.querySelector('p').textContent = t; c.querySelector('i').style.width = Math.min(100, pulo * 100) + '%';
}
function anel(pos, frac, verde) {
  const a = $('anel');
  if (!pos) { a.style.display = 'none'; return; }
  R.v.copy(pos).project(G.camera);
  const x = Math.max(8, Math.min(92, (R.v.x * 0.5 + 0.5) * 100)), y = Math.max(10, Math.min(80, (-R.v.y * 0.5 + 0.5) * 100));
  a.style.display = 'block'; a.style.left = x + '%'; a.style.top = y + '%';
  const tam = 40 + frac * 150; const i = a.firstChild; i.style.width = i.style.height = tam + 'px';
  a.classList.toggle('verde', verde);
  a.lastChild.textContent = verde ? `${tecla('interagir')} AGORA!` : tecla('interagir');
}
function equilibrio(v, prog) {
  const e = $('equilibrio'); if (v === null) { e.style.display = 'none'; return; }
  e.style.display = 'block'; e.querySelector('.trilho i').style.left = 50 + v * 48 + '%'; e.querySelector('.sobe i').style.width = prog * 100 + '%';
}

/* ---------- janelas ---------- */
export function abrir(nome, conteudo, { fechavel = true, classe = '' } = {}) {
  const j = $('janela'); j.innerHTML = ''; j.className = 'on ' + classe; j.append(conteudo);
  G.ui.aberta = nome; G.ui.fechavel = fechavel; soltar();
}
export function fecharTudo() {
  if (!R) return;
  const j = $('janela'); j.className = ''; j.innerHTML = '';
  G.ui.aberta = null; G.ui.conversa = null; $('fala').className = '';
  if (G.modo === 'jogo' && !G.pausado) capturar();
}
const caixaJ = (titulo_, ...filhos) => el('div', { class: 'caixa' }, el('h2', {}, titulo_), ...filhos);

function retrato(nome) {
  const c = el('canvas', { width: 96, height: 96, class: 'retrato' }), x = c.getContext('2d');
  const h = [...nome].reduce((a, b) => a + b.charCodeAt(0), 0);
  const peles = { 'Aldor Vane': '#e3cdbd', Varek: '#b88a6a' };
  x.fillStyle = '#3a2a1c'; x.fillRect(0, 0, 96, 96);
  x.fillStyle = { 'Tomás': '#6b4a2f', Mira: '#2e7d74', Lia: '#7a4a28', 'Aldor Vane': '#1e2e4a', Varek: '#4a6a8a' }[nome] || ['#a63d2e', '#2e5a88', '#c9862b', '#5b4a7a'][h % 4]; x.fillRect(16, 66, 64, 30);
  x.fillStyle = peles[nome] || ['#8a5a3c', '#a9744f', '#c08a5e', '#6e4530'][h % 4]; x.beginPath(); x.arc(48, 46, 24, 0, 7); x.fill();
  x.fillStyle = ['Tomás', 'Aldor Vane'].includes(nome) ? '#eceae4' : '#2a1c14'; x.beginPath(); x.arc(48, 40, 26, Math.PI, 0); x.fill();
  if (['Tomás', 'Aldor Vane'].includes(nome)) { x.beginPath(); x.arc(48, 58, 16, 0, Math.PI); x.fill(); }
  x.fillStyle = '#14100c'; x.fillRect(38, 44, 5, 4); x.fillRect(54, 44, 5, 4);
  return c;
}
// Com opções, a conversa pausa o jogo; sem opções é uma fala na tela que some sozinha.
function dialogo(nome, texto, ops, pessoa, obrigatorio) {
  if (!ops) {
    const f = $('fala'); f.innerHTML = ''; f.append(retrato(nome), el('div', {}, el('b', {}, nome), el('p', {}, texto))); f.className = 'on';
    clearTimeout(R.tFala); R.tFala = setTimeout(() => { f.className = ''; }, Math.min(12000, 3500 + texto.length * 45));
    return;
  }
  G.ui.conversa = pessoa || null;
  abrir('dialogo', el('div', { class: 'dialogo' }, retrato(nome), el('div', {}, el('h3', {}, nome), el('p', {}, texto), el('div', { class: 'ops' }, ops.map((o) => botao(o.t, () => { fecharTudo(); o.f?.(); }))))), { fechavel: !obrigatorio, classe: 'baixo' });
}

function loja(oficina) {
  let aba = 'comprar', sel = null;
  const s = G.s;
  const disponivel = (id) => {
    const it = ITENS[id];
    if (it.passivo && tem(id) && id !== 'arraia' && id !== 'cargueiro') return false;
    if ((id === 'tambor' || id === 'cabo') && s.cap < 4) return false;
    if (id === 'cabo2' && s.cap < 5) return false;
    if (id === 'coletora' && (s.cap < 2 || s.coletora || tem('coletora'))) return false;
    if ((id === 'arraia' || id === 'cargueiro') && (s.cap < 6 || tem(id))) return false;
    if (id === 'traje2' && !tem('traje1')) return false;
    return true;
  };
  const desenhar = () => {
    const ids = aba === 'comprar' ? LOJA.filter(disponivel) : Object.keys(s.itens).filter((id) => ITENS[id].preco > 0 && ITENS[id].cat !== 'nave');
    if (!ids.includes(sel)) sel = ids[0];
    const lista = el('div', { class: 'lista' }, ids.map((id) => {
      const caro = aba === 'comprar' && s.ambar + s.guardado < precoDe(id);
      return botao([el('img', { src: icone(id) }), el('span', {}, ITENS[id].nome), el('b', { class: caro ? 'caro' : '' }, String(aba === 'comprar' ? precoDe(id) : Math.floor(ITENS[id].preco / 2)))], () => { sel = id; desenhar(); }, { class: 'item' + (id === sel ? ' sel' : '') + (caro ? ' cinza' : '') });
    }));
    const it = ITENS[sel], det = el('div', { class: 'detalhe' });
    if (it) {
      const fabrica = !!it.pecas, msg = el('p', { class: 'msg' });
      const barra = el('div', { class: 'progresso' }, el('i'));
      let acaoB;
      if (aba === 'vender') acaoB = botao('Vender por ' + Math.floor(it.preco / 2), () => { vender(sel); desenhar(); });
      else if (fabrica && !oficina) acaoB = el('p', { class: 'msg' }, 'Precisa da oficina (capítulo 3 ou Vila).');
      else acaoB = botao(fabrica ? `Fabricar (${precoDe(sel)} + ${it.pecas} peças)` : 'Comprar', (ev) => {
        const id = sel;
        if (!fabrica) { msg.textContent = comprar(id); if (!msg.textContent) desenhar(); return; }
        if ((s.itens.pecas || 0) < it.pecas || s.ambar + s.guardado < precoDe(id)) { msg.textContent = (s.itens.pecas || 0) < it.pecas ? `Faltam peças (${s.itens.pecas || 0}/${it.pecas}).` : 'Âmbar insuficiente.'; return; }
        ev.currentTarget.disabled = true; barra.classList.add('on'); [0, 500, 1000, 1500].forEach((t) => setTimeout(() => som('bloqueio'), t));
        setTimeout(() => { comprar(id, true); if (G.ui.aberta === 'loja') desenhar(); }, 2000);
      });
      det.append(el('img', { src: icone(sel), class: 'grande' }), el('h3', {}, it.nome), el('p', {}, it.desc), el('p', {}, `Você tem: ${s.itens[sel] || 0}`), acaoB, barra, msg);
    } else det.append(el('p', {}, 'Nada por aqui.'));
    abrir('loja', caixaJ(oficina ? 'Loja e oficina' : 'Comércio',
      el('div', { class: 'topoLoja' }, el('span', {}, `◆ Mochila ${s.ambar} · Guardado ${s.guardado} · Peças ${s.itens.pecas || 0}`), botao('Comprar', () => { aba = 'comprar'; desenhar(); }, { class: aba === 'comprar' ? 'sel' : '' }), botao('Vender', () => { aba = 'vender'; desenhar(); }, { class: aba === 'vender' ? 'sel' : '' }), botao('Fechar', fecharTudo)),
      el('div', { class: 'duas' }, lista, det)));
  };
  desenhar();
}

/* ---------- inventário ---------- */
const PESO = { lamina: 2, lamina2: 2, lanca: 4, cantil: 1, cantilG: 2, tambor: 5, cabo: 6, cabo2: 9, botas: 2, escudo: 2, traje1: 4, traje2: 4, mochilaG: 1, coletora: 20, tamaras: 0.2, racao: 0.3, suja: 1, pecas: 0.5, arraia: 0, cargueiro: 0 };
const ABAS = [['tudo', 'Tudo'], ['arma', 'Armas'], ['equip', 'Equipamentos'], ['recurso', 'Recursos'], ['agua', 'Água e comida']];
let abaInv = 'tudo', escolhido = null, sobre = null;
export function inventario() {
  const s = G.s;
  const porNaBarra = (i, id) => { const j = s.hotbar.indexOf(id); if (j >= 0) s.hotbar[j] = s.hotbar[i]; s.hotbar[i] = id; escolhido = null; G.hudSujo = true; inventario(); };
  const usar = (id) => {
    if (id === 'cantil') { fecharTudo(); beber(); } else if (id === 'tamaras' || id === 'racao') { fecharTudo(); comer(id); }
    else if (ITENS[id].passivo) avisar(ITENS[id].nome + ' já está em uso', '🎒');
    else { const i = s.hotbar.indexOf(id); if (i >= 0) s.sel = i; else porNaBarra(s.sel, id); fecharTudo(); }
  };
  const ids = Object.keys(s.itens).filter((id) => abaInv === 'tudo' || ITENS[id].cat === abaInv || (abaInv === 'equip' && ITENS[id].cat === 'nave'));
  if (s.ambar && (abaInv === 'tudo' || abaInv === 'recurso')) ids.push('ambar');
  const dicaBox = el('div', { class: 'tooltip' }, 'Clique num item e depois num espaço da barra. Botão direito usa. G joga fora.');
  const info = (id) => {
    if (id === 'ambar') { dicaBox.innerHTML = `<b>Âmbar ${s.ambar}/${capacidade()}</b><br>Entregue na caixa da base.`; return; }
    const it = ITENS[id];
    dicaBox.innerHTML = `<b>${it.nome}</b><br>${it.desc}<br>Quantidade: ${s.itens[id]} · Peso: ${PESO[id]} kg · Preço: ${it.preco} Âmbar` + (id === 'cantil' ? `<br>Cargas: ${s.cantil}/${cargasMax()}` : '');
  };
  const celula = (i) => {
    const id = ids[i];
    if (!id) return el('div', { class: 'cel' });
    return el('div', { class: 'cel cheia' + (escolhido === id ? ' sel' : ''), draggable: true, onmouseenter: () => { sobre = id; info(id); }, onclick: () => { escolhido = id === 'ambar' ? null : id; som('botao'); inventario(); }, oncontextmenu: (e) => { e.preventDefault(); if (id !== 'ambar') usar(id); }, ondragstart: (e) => e.dataTransfer.setData('text', id) },
      el('img', { src: icone(id), draggable: false }), el('em', {}, String(id === 'ambar' ? s.ambar : s.itens[id])));
  };
  const barra = el('div', { class: 'barraInv' }, s.hotbar.map((id, i) => el('div', { class: 'cel' + (i === s.sel ? ' sel' : ''), onclick: () => { if (escolhido) porNaBarra(i, escolhido); else { s.hotbar[i] = null; G.hudSujo = true; inventario(); } }, ondragover: (e) => e.preventDefault(), ondrop: (e) => { e.preventDefault(); const d = e.dataTransfer.getData('text'); if (ITENS[d]) porNaBarra(i, d); } }, el('small', {}, String(i + 1)), id && tem(id) ? el('img', { src: icone(id) }) : null)));
  const vestidos = ['lamina2', 'lamina', 'traje2', 'traje1', 'botas', 'escudo', 'mochilaG'].filter((k) => tem(k) && !(k === 'lamina' && tem('lamina2')) && !(k === 'traje1' && tem('traje2')));
  const figura = el('div', { class: 'figura' }, el('div', { html: '<svg viewBox="0 0 80 140" width="80"><g fill="#b8956a"><circle cx="40" cy="18" r="13"/><path d="M22 34h36l8 46h-10l-3-28v38l2 46h-11l-4-40-4 40H25l2-46V52l-3 28H14z"/></g><path d="M28 32h24v9H28z" fill="#2e7d74"/></svg>' }), el('div', {}, vestidos.map((k) => el('div', { class: 'eq' }, el('img', { src: icone(k) }), ITENS[k].nome))));
  abrir('inventario', caixaJ('Inventário',
    el('div', { class: 'abas' }, ABAS.map(([k, n]) => botao(n, () => { abaInv = k; inventario(); }, { class: abaInv === k ? 'sel' : '' })), botao('Fechar (Tab)', fecharTudo)),
    el('div', { class: 'duas inv' }, el('div', {}, el('div', { class: 'grade' }, Array.from({ length: 30 }, (_, i) => celula(i))), barra, dicaBox),
      el('div', { class: 'detalhe' }, el('b', {}, `Âmbar ${s.ambar}/${capacidade()} · Guardado ${s.guardado}`), figura, el('h4', {}, 'Objetivos secundários'), el('ul', {}, secundarios().map((t) => el('li', {}, t)))))));
}
function jogarFora(id) {
  if (!id || ['lamina', 'cantil'].includes(id)) return avisar('Isso você não joga fora', '🎒');
  const J = G.jogador, x = J.pos.x + Math.sin(J.yaw) * 1.4, z = J.pos.z + Math.cos(J.yaw) * 1.4;
  if (id === 'ambar') { if (!G.s.ambar) return; largar('ambar', G.s.ambar, x, z); G.s.ambar = 0; }
  else if (tirar(id)) largar(id, 1, x, z);
  G.hudSujo = true; vestir();
}

/* ---------- mapa ---------- */
export function mapa() {
  const T = 620, c = el('canvas', { width: T, height: T, id: 'mapaC' }), x = c.getContext('2d');
  const P = (wx, wz) => [((wx + 600) / 1200) * T, ((wz + 600) / 1200) * T];
  const s = G.s, pontos = [];
  x.fillStyle = '#c9a870'; x.fillRect(0, 0, T, T);
  x.strokeStyle = 'rgba(110,74,44,.35)'; x.lineWidth = 2;
  for (let i = 0; i < 40; i++) { x.beginPath(); for (let k = 0; k <= T; k += 20) x.lineTo(k, i * 17 + Math.sin(k * 0.02 + i) * 8); x.stroke(); }
  const marca = (wx, wz, forma, cor, nome) => {
    const [a, b] = P(wx, wz); x.fillStyle = cor; x.strokeStyle = '#14100c'; x.lineWidth = 1.5; x.beginPath();
    if (forma === 'casa') { x.moveTo(a - 8, b); x.lineTo(a, b - 9); x.lineTo(a + 8, b); x.lineTo(a + 8, b + 8); x.lineTo(a - 8, b + 8); }
    else if (forma === 'tenda') { x.moveTo(a - 8, b + 7); x.lineTo(a, b - 8); x.lineTo(a + 8, b + 7); }
    else if (forma === 'losango') { x.moveTo(a, b - 8); x.lineTo(a + 7, b); x.lineTo(a, b + 8); x.lineTo(a - 7, b); }
    else if (forma === 'quadrado') x.rect(a - 5, b - 5, 10, 10);
    else x.arc(a, b, 4, 0, 7);
    x.closePath(); x.fill(); x.stroke();
    pontos.push({ a, b, wx, wz, nome });
  };
  for (const d of depositos) if (unidades(d) > 0 && (s.flags.segredos || Math.hypot(d.x - VILA.x, d.z - VILA.z) < 420 || d.visto)) marca(d.x, d.z, 'ponto', d.rico ? '#ff7a00' : '#ffb02e', d.rico ? 'Depósito rico' : 'Depósito de Âmbar');
  marca(VILA.x, VILA.z, 'casa', '#ffb02e', 'Vila das Fendas (sua base: ' + NOME_BASE[s.base] + ')');
  for (const k of CAMPOS_ALIADOS) marca(k.x, k.z, 'tenda', '#5fa84a', k.nome);
  for (const k of CAMPOS_INIMIGOS) marca(k.x, k.z, 'tenda', s.conquistados.includes(k.id) ? '#5fa84a' : '#d63a2e', k.nome + (s.conquistados.includes(k.id) ? ' (livre)' : ` (${k.tipo})`));
  for (const k of coletorasInimigas) if (!k.morta && !k.campo) marca(k.x, k.z, 'quadrado', '#4a6a8a', 'Coletora do Consórcio');
  if (s.cap >= 7) marca(FORTE.x, FORTE.z, 'quadrado', '#3a3a42', 'Fortaleza do imperador');
  if (s.coletora) marca(s.coletora.x, s.coletora.z, 'quadrado', '#c98a2e', 'Sua coletora');
  if (s.acamp) marca(s.acamp.x, s.acamp.z, 'tenda', '#3e9bd6', 'Seu acampamento');
  if (s.saco) marca(s.saco.x, s.saco.z, 'ponto', '#ffffff', 'Seu Âmbar caído');
  if (s.nave) for (const [t, n] of Object.entries(s.nave)) marca(n.x, n.z, 'quadrado', '#b8956a', ITENS[t].nome);
  const obj = objetivoAtual().marca; if (obj) marca(obj.x, obj.z, 'losango', '#ffffff', 'Objetivo');
  // área bloqueada coberta pela tempestade
  const R_ = areaAberta();
  if (R_ < 900) {
    const [a0, b0] = P(VILA.x - R_, VILA.z - R_), [a1, b1] = P(VILA.x + R_, VILA.z + R_);
    x.fillStyle = 'rgba(150,100,55,.86)'; x.beginPath(); x.rect(0, 0, T, T); x.rect(a0, b0, a1 - a0, b1 - b0); x.fill('evenodd');
    x.fillStyle = '#f2c6a0'; x.font = 'bold 18px sans-serif'; x.textAlign = 'center'; x.fillText('🔒 falta ' + faltaArea(), T / 2, Math.max(24, b0 - 14));
  }
  const J = G.jogador, [ja, jb] = P(J.pos.x, J.pos.z);
  x.save(); x.translate(ja, jb); x.rotate(-J.yaw + Math.PI); x.fillStyle = '#fff'; x.strokeStyle = '#000'; x.beginPath(); x.moveTo(0, -11); x.lineTo(7, 8); x.lineTo(0, 4); x.lineTo(-7, 8); x.closePath(); x.fill(); x.stroke(); x.restore();
  x.fillStyle = '#3a2412'; x.font = 'bold 20px serif'; x.fillText('N', T / 2, 20);
  const dist = el('div', { class: 'tooltip' }, 'Passe o mouse num ícone para ver a distância.');
  c.onmousemove = (e) => {
    const r = c.getBoundingClientRect(), mx = ((e.clientX - r.left) / r.width) * T, my = ((e.clientY - r.top) / r.height) * T;
    const p = pontos.find((q) => Math.hypot(q.a - mx, q.b - my) < 10);
    dist.textContent = p ? `${p.nome} — ${Math.round(Math.hypot(p.wx - J.pos.x, p.wz - J.pos.z))} m` : 'Passe o mouse num ícone para ver a distância.';
  };
  const barraR = (n, v, cor) => el('div', { class: 'rep' }, `${n} ${Math.round(v)}`, el('div', {}, el('i', { style: `width:${v}%;background:${cor}` })));
  abrir('mapa', caixaJ('Mapa', el('div', { class: 'duas mapa' }, c, el('div', { class: 'detalhe' }, dist,
    el('div', { html: '<p><span style="color:#ffb02e">⌂</span> base · <span style="color:#5fa84a">▲</span> aliado · <span style="color:#d63a2e">▲</span> inimigo<br><span style="color:#ffb02e">●</span> Âmbar · ◇ objetivo · ■ máquinas</p>' }),
    barraR('Reputação', s.reputacao, '#5fa84a'), barraR('Medo do Consórcio', s.medo, '#d63a2e'), botao('Fechar (M)', fecharTudo)))));
}

/* ---------- tributo, derrota e vitória ---------- */
function tributo(valor, escolher) {
  const s = G.s, tem_ = s.ambar + s.guardado;
  const carta = (t, txt, k, off) => botao([el('b', {}, t), el('span', {}, txt)], () => { if (escolher(k) !== false) fecharTudo(); }, { class: 'carta' + (off ? ' cinza' : ''), ...(off ? { disabled: true } : {}) });
  abrir('tributo', caixaJ(`Tributo: ${valor} Âmbar`, el('p', {}, `Você tem ${tem_} (mochila + guardado).`), el('div', { class: 'cartas' },
    carta('Pagar', tem_ >= valor ? 'Uma semana de paz.' : `Faltam ${valor - tem_} Âmbar.`, 'pagar', tem_ < valor),
    carta('Ajudar a vila', 'Novos moradores, depósitos escondidos no mapa. A vila fica 2 dias com menos água.', 'vila'),
    carta('Gastar com você', 'Desconto na loja por 1 dia. Soldados chegam amanhã. A dívida acumula.', 'gastar'))), { fechavel: false });
}
const resumo = () => { const s = G.s, m = Math.floor(s.tempoJogo / 60); return el('ul', { class: 'stats' }, [`Dias: ${s.dia}`, `Âmbar coletado: ${s.stats.ambarColetado}`, `Montarias: ${s.stats.montarias}`, `Aliados: ${s.aliados.length}`, `Postos libertados: ${s.conquistados.length}`, `Tempo de jogo: ${Math.floor(m / 60)}h ${m % 60}min`].map((t) => el('li', {}, t))); };
function derrota(motivo) {
  setTimeout(() => {
    if (!G.jogador.morto || G.modo !== 'jogo') return;
    abrir('derrota', el('div', { class: 'caixa fim' }, el('h1', {}, motivo), resumo(), botao('Recomeçar na base', () => { fecharTudo(); G.escurecer(() => { G.renascer(); capturar(); }); }), botao('Voltar ao menu', () => { fecharTudo(); G.renascer(); G.voltarMenu(); })), { fechavel: false, classe: 'derrota' });
  }, 1800);
}
function vitoria() {
  abrir('vitoria', el('div', { class: 'caixa fim' }, el('h1', {}, 'O deserto é seu — por enquanto'), el('p', {}, G.s.escolha === 'A' ? 'Você devolveu a água.' : 'Você escolheu governar.'), resumo(), botao('Continuar jogando', fecharTudo), botao('Voltar ao menu', () => { fecharTudo(); G.voltarMenu(); })), { fechavel: false, classe: 'vitoria' });
}

/* ---------- atualização por quadro ---------- */
const poe = (id, t) => { const e = $(id); if (e.textContent !== t) e.textContent = t; };
export function teclasJanelas() {
  const a = G.ui.aberta;
  if (a === 'inventario') { if (apertou('inventario')) fecharTudo(); else if (apertou('largar')) { jogarFora(sobre); inventario(); } return; }
  if (a === 'mapa') { if (apertou('mapa')) fecharTudo(); return; }
  if (!G.ui.livre() || G.jogador.morto) return;
  if (apertou('inventario')) inventario(); else if (apertou('mapa')) mapa();
  else if (apertou('largar')) jogarFora(selecionado());
}
export function atualizarUI(dt, fps) {
  const s = G.s, J = G.jogador;
  const some = G.modo !== 'jogo' || !!G.cena;
  $('hud').style.display = some ? 'none' : '';
  if (some || !s) return;
  $('bAgua').style.width = s.agua + '%'; poe('tAgua', Math.round(s.agua) + '%');
  if (s.vida < R.ultimaVida - 0.5) R.fantasmaT = 0.8;
  R.ultimaVida = s.vida; R.fantasmaT -= dt;
  if (R.fantasmaT <= 0) R.fantasma = s.vida;
  R.fantasma = Math.max(R.fantasma, s.vida);
  $('bVida').style.width = s.vida + '%'; $('bFantasma').style.width = R.fantasma + '%'; poe('tVida', String(Math.ceil(s.vida)));
  poe('gotas', '💧'.repeat(s.cantil) + '○'.repeat(Math.max(0, cargasMax() - s.cantil)));
  poe('termo', J.sombra || J.noite ? '❄' : '🔥'); $('termo').title = J.sombra ? 'na sombra' : 'no sol';
  $('barras').classList.toggle('pulsa', s.agua < 30);
  $('vinheta').style.opacity = s.agua < 30 ? (30 - s.agua) / 30 + 0.25 : 0;
  $('embaca').style.display = s.agua < 15 ? '' : 'none';
  poe('tBolsa', `${s.ambar}/${capacidade()}`); poe('tGuardado', String(s.guardado));
  const sel = selecionado();
  poe('tItem', sel ? `${ITENS[sel].nome}` : '—');
  // barra de atalhos
  const chave = s.hotbar.map((id) => (id ? id + (s.itens[id] || 0) : '')).join() + s.sel + s.cantil;
  if (chave !== R.chaveBarra) {
    R.chaveBarra = chave;
    [...$('hotbar').children].forEach((d, i) => {
      const id = s.hotbar[i], ok = id && tem(id);
      d.classList.toggle('sel', i === s.sel); d.querySelector('img').src = ok ? icone(id) : ''; d.querySelector('img').style.visibility = ok ? '' : 'hidden';
      d.querySelector('em').textContent = ok ? (id === 'cantil' ? s.cantil : s.itens[id] > 1 ? s.itens[id] : '') : '';
    });
  }
  R.nomeT -= dt; poe('nomeItem', R.nomeT > 0 && sel ? ITENS[sel].nome : '');
  $('folego').style.opacity = s.folego < 11.9 ? 1 : 0; $('folego').firstChild.style.width = (s.folego / 12) * 100 + '%';
  const temE = tem('escudo'); $('escudoB').style.opacity = temE && (J.escudoT > 0 || J.escudoCD > 0) ? 1 : 0;
  $('escudoB').firstChild.style.width = (J.escudoT > 0 ? J.escudoT / 8 : 1 - Math.max(0, J.escudoCD) / 12) * 100 + '%';
  const b = G.barulho.valor, m = $('barulho');
  m.querySelector('i').style.width = b + '%'; m.querySelector('i').style.background = b <= 40 ? '#5fa84a' : b <= 75 ? '#e8b93e' : '#d63a2e';
  m.classList.toggle('pisca', b > 90); $('pedra').style.opacity = naRocha(J.pos) ? 1 : 0.15;
  const v = G.verme, vindo = v && ['aviso', 'aproximar', 'funil', 'antecipa', 'salto'].includes(v.estado) && !v.controlado;
  $('vindo').style.display = vindo ? '' : 'none';
  // bússola e objetivo
  const o = objetivoAtual(); poe('objetivo', `${o.nome}: ${o.texto}`);
  const marcas = [['N', Math.PI, 'card'], ['L', Math.PI / 2, 'card'], ['S', 0, 'card'], ['O', -Math.PI / 2, 'card']];
  const para = (x, z) => Math.atan2(x - J.pos.x, z - J.pos.z);
  marcas.push(['⌂', para(VILA.x, VILA.z), 'base']);
  for (const k of CAMPOS_ALIADOS) if (Math.hypot(k.x - J.pos.x, k.z - J.pos.z) < 320) marcas.push(['▲', para(k.x, k.z), 'aliado']);
  for (const k of CAMPOS_INIMIGOS) if (!s.conquistados.includes(k.id) && Math.hypot(k.x - J.pos.x, k.z - J.pos.z) < 320) marcas.push(['▲', para(k.x, k.z), 'inimigo']);
  const dep = depositos.filter((d) => unidades(d) > 0).sort((a, c) => (a.x - J.pos.x) ** 2 + (a.z - J.pos.z) ** 2 - ((c.x - J.pos.x) ** 2 + (c.z - J.pos.z) ** 2))[0];
  if (dep) marcas.push(['●', para(dep.x, dep.z), 'ambar']);
  if (o.marca) marcas.push(['◆', para(o.marca.x, o.marca.z), 'obj']);
  const bus = $('bussola');
  while (bus.children.length < marcas.length) bus.append(el('b'));
  [...bus.children].forEach((e, i) => {
    const q = marcas[i]; if (!q) { e.style.display = 'none'; return; }
    const d = Math.atan2(Math.sin(J.camYaw - q[1]), Math.cos(J.camYaw - q[1]));
    e.style.display = Math.abs(d) < 1.6 ? '' : 'none'; e.style.left = 50 + (d / 1.6) * 50 + '%'; e.className = q[2]; if (e.textContent !== q[0]) e.textContent = q[0];
  });
  const hh = Math.floor(s.hora * 24), mm = Math.floor((s.hora * 24 - hh) * 60);
  poe('tHora', `Dia ${s.dia} — ${hh}:${String(mm).padStart(2, '0')}`); poe('tFps', G.cfg.verFps ? fps + ' FPS' : '');
  // seta para a base
  const db = Math.hypot(VILA.x - J.pos.x, VILA.z - J.pos.z), seta = $('seta');
  const dang = Math.atan2(Math.sin(J.camYaw - para(VILA.x, VILA.z)), Math.cos(J.camYaw - para(VILA.x, VILA.z)));
  seta.style.display = db > 80 ? '' : 'none';
  if (db > 80) { seta.style.left = 50 + Math.sin(dang) * 45 + '%'; seta.style.top = 50 - Math.cos(dang) * 36 + '%'; seta.firstChild.style.transform = `rotate(${dang - Math.PI / 2}rad)`; seta.lastChild.textContent = Math.round(db) + ' m'; }
  $('mira').style.display = sel && /lamina|lanca|cabo/.test(sel) ? '' : 'none';
  const p = $('prompt'), alvo = G.ui.livre() && !J.morto ? J.alvo : null;
  p.style.display = alvo ? '' : 'none';
  if (alvo) { poe2(p.firstChild, alvo.texto.replace(/^E —/, tecla('interagir') + ' —').replace('Segure E', 'Segure ' + tecla('interagir'))); p.lastChild.style.display = alvo.dur ? '' : 'none'; p.lastChild.firstChild.style.width = J.segura * 100 + '%'; }
  const av = $('alvoVida'), a = G.alvoVida;
  if (a && (a.t -= dt) > 0) { av.style.display = ''; av.firstChild.textContent = a.nome; av.querySelector('i').style.width = Math.max(0, (a.v / a.max) * 100) + '%'; } else av.style.display = 'none';
  // barras pequenas sobre os inimigos atingidos
  const caixaB = $('barrasInimigos'); let n = 0;
  for (const e of G.actores) {
    if (!((e.inimigo && e.barra > 0 && !e.morto) || (e.aliado && e.vida < 100))) continue;
    R.v.copy(e.pos).setY(e.pos.y + 2.15).project(G.camera); if (R.v.z > 1) continue;
    let d = caixaB.children[n]; if (!d) caixaB.append((d = el('div', {}, el('i'))));
    d.style.display = ''; d.style.left = (R.v.x * 0.5 + 0.5) * 100 + '%'; d.style.top = (-R.v.y * 0.5 + 0.5) * 100 + '%';
    d.firstChild.style.width = Math.max(0, (e.vida / (e.max || 100)) * 100) + '%'; d.firstChild.style.background = e.aliado ? '#5fa84a' : '#d63a2e'; n++;
  }
  for (let i = n; i < caixaB.children.length; i++) caixaB.children[i].style.display = 'none';
}
function poe2(e, t) { if (e.textContent !== t) e.textContent = t; }
export { altura };
